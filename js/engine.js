/* TypingTest Core Typing Engine, Smart Weakness Generator & Ghost Pacer */
(function (global) {
  'use strict';
  global.TypingTest = global.TypingTest || {};

  function createRng(seed) {
    if (typeof seed !== 'number' || !isFinite(seed)) return Math.random;
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function randomSeed() {
    return 100000 + Math.floor(Math.random() * 899999);
  }

  function randInt(max, rng) {
    return Math.floor((rng ? rng() : Math.random()) * max);
  }

  function generateFlowText(wordCount, opts) {
    const o = opts || {};
    const rng = createRng(o.seed);
    const words = global.TypingTest.data.getWordPool(o.tier || 'standard');
    const out = [];
    const punct = [',', '.', '.', '!', '?', ';', ':'];
    let capNext = !!o.punctuation;

    for (let i = 0; i < wordCount; i++) {
      if (o.numbers && i > 0 && rng() < 0.12) {
        const num = rng() < 0.5 ? String(10 + randInt(989, rng)) : String(1980 + randInt(48, rng));
        out.push(num);
        continue;
      }
      let w = words[randInt(words.length, rng)];
      if (out.length > 0 && w === out[out.length - 1]) {
        w = words[randInt(words.length, rng)];
      }
      if (o.punctuation) {
        if (capNext) {
          w = w.charAt(0).toUpperCase() + w.slice(1);
          capNext = false;
        }
        if (i < wordCount - 1 && rng() < 0.18) {
          const p = punct[randInt(punct.length, rng)];
          w += p;
          if (p === '.' || p === '!' || p === '?') capNext = true;
        } else if (i === wordCount - 1) {
          w += '.';
        }
      }
      out.push(w);
    }
    return out.join(' ');
  }

  function generateSmartCoachText(wordCount) {
    // Search across the rich 5,000-word pool so every weak key/bigram gets fresh, real words
    const words = global.TypingTest.data.getWordPool('extended');
    const weaknesses = global.TypingTest.storage.getWeaknesses();
    const weakKeys = weaknesses.weakKeys.map((x) => x.key);
    const weakBigrams = weaknesses.weakBigrams.map((x) => x.bigram);

    if (weakKeys.length === 0 && weakBigrams.length === 0) {
      return {
        text: generateFlowText(wordCount, { tier: 'standard', punctuation: false, numbers: false }),
        targets: [],
        coldStart: true
      };
    }

    const scored = words.map((w) => {
      let score = 0;
      weakBigrams.forEach((bg, idx) => {
        if (w.includes(bg)) score += (6 - idx) * 4;
      });
      weakKeys.forEach((k, idx) => {
        for (let i = 0; i < w.length; i++) {
          if (w[i] === k) score += (6 - idx) * 2;
        }
      });
      return { w, score };
    });

    const targetedPool = scored.filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
    const topPool = targetedPool.slice(0, Math.min(220, targetedPool.length));

    const out = [];
    for (let i = 0; i < wordCount; i++) {
      let pick;
      if (topPool.length > 0 && Math.random() < 0.8) {
        pick = topPool[randInt(topPool.length)].w;
      } else {
        pick = words[randInt(words.length)];
      }
      if (out.length > 0 && pick === out[out.length - 1] && topPool.length > 1) {
        pick = topPool[randInt(topPool.length)].w;
      }
      out.push(pick);
    }

    return {
      text: out.join(' '),
      targets: weakKeys.slice(0, 4).concat(weakBigrams.slice(0, 2)),
      coldStart: false
    };
  }

  function buildShuffledGovtExam(passageCount) {
    const list = (global.TypingTest.data.EXAM_PASSAGES.govt || []).slice();
    for (let i = list.length - 1; i > 0; i--) {
      const j = randInt(i + 1);
      const tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    const chosen = list.slice(0, Math.min(passageCount, list.length));
    return {
      title: chosen.length > 1 ? `${chosen[0].title} (+${chosen.length - 1} topics)` : (chosen[0] ? chosen[0].title : 'Govt Exam'),
      text: chosen.map((p) => p.text).join(' ')
    };
  }

  function createSession(config) {
    const text = (config.text || '').replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
    const chars = text.split('');

    return {
      config,
      text,
      chars,
      // State of each char: 0 = untyped, 1 = correct, 2 = wrong
      states: new Uint8Array(chars.length),
      typedChars: new Array(chars.length).fill(''),
      cursor: 0,
      started: false,
      finished: false,
      startTime: 0,
      endTime: 0,
      lastKeyTime: 0,
      totalKeystrokes: 0,
      correctKeystrokes: 0,
      errorKeystrokes: 0,
      combo: 0,
      maxCombo: 0,
      // Per-second samples: [{ sec, wpm, rawWpm, errors }]
      timeline: [],
      secErrors: 0,
      keyStats: {},
      bigramStats: {},
      lastExpectedChar: null
    };
  }

  function calcMetrics(session, nowMs) {
    const now = nowMs || (session.finished ? session.endTime : performance.now());
    const elapsedSec = session.started ? Math.max(0.25, (now - session.startTime) / 1000) : 0;
    const elapsedMin = elapsedSec / 60;

    // Count currently correct chars up to cursor
    let correctChars = 0;
    let uncorrectedErrors = 0;
    for (let i = 0; i < session.cursor; i++) {
      if (session.states[i] === 1) correctChars++;
      else if (session.states[i] === 2) uncorrectedErrors++;
    }

    // Standard typing test formulas:
    // Raw WPM = (totalKeystrokes / 5) / minutes
    // Net WPM = max(0, ((correctChars) / 5) / minutes)
    const rawWpm = elapsedMin > 0 ? Math.round((session.totalKeystrokes / 5) / elapsedMin) : 0;
    const wpm = elapsedMin > 0 ? Math.max(0, Math.round((correctChars / 5) / elapsedMin)) : 0;
    const acc = session.totalKeystrokes > 0
      ? Math.round((session.correctKeystrokes / session.totalKeystrokes) * 100)
      : 100;

    // KDPH = Key Depressions Per Hour (official Indian SSC / CPCT metric)
    const kdph = elapsedSec > 0 ? Math.round((session.totalKeystrokes / elapsedSec) * 3600) : 0;

    // Consistency: based on coefficient of variation of per-second WPM
    let consistency = 100;
    if (session.timeline.length >= 3) {
      const wpms = session.timeline.map((t) => t.wpm).filter((v) => v > 0);
      if (wpms.length >= 2) {
        const mean = wpms.reduce((a, b) => a + b, 0) / wpms.length;
        const variance = wpms.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / wpms.length;
        const std = Math.sqrt(variance);
        const cv = mean > 0 ? std / mean : 0;
        consistency = Math.max(0, Math.min(100, Math.round((1 - cv) * 100)));
      }
    }

    const wordsTyped = Math.max(1, Math.round(correctChars / 5));

    return {
      wpm,
      rawWpm,
      acc,
      consistency,
      kdph,
      elapsedSec,
      correctChars,
      uncorrectedErrors,
      totalErrors: session.errorKeystrokes,
      words: wordsTyped,
      chars: session.cursor,
      combo: session.combo,
      maxCombo: session.maxCombo
    };
  }

  function handleKeyInput(session, key, nowMs) {
    if (session.finished) return { type: 'ignored' };

    // Handle Backspace
    if (key === 'Backspace') {
      if (session.config.strictNoBackspace) {
        return { type: 'blocked' };
      }
      if (session.cursor > 0) {
        session.cursor -= 1;
        session.states[session.cursor] = 0;
        session.typedChars[session.cursor] = '';
        session.lastExpectedChar = session.cursor > 0 ? session.chars[session.cursor - 1].toLowerCase() : null;
        return { type: 'backspace', cursor: session.cursor };
      }
      return { type: 'ignored' };
    }

    // Only accept single printable characters
    if (key.length !== 1) return { type: 'ignored' };

    if (!session.started) {
      session.started = true;
      session.startTime = nowMs;
      session.lastKeyTime = nowMs;
    }

    const expected = session.chars[session.cursor];
    const isCorrect = key === expected;
    const deltaMs = Math.min(1200, Math.max(20, nowMs - session.lastKeyTime));
    session.lastKeyTime = nowMs;

    session.totalKeystrokes += 1;
    const normChar = expected.toLowerCase();

    if (/^[a-z]$/.test(normChar)) {
      if (!session.keyStats[normChar]) session.keyStats[normChar] = { hits: 0, errors: 0, totalMs: 0 };
      session.keyStats[normChar].hits += 1;
      session.keyStats[normChar].totalMs += deltaMs;
      if (!isCorrect) session.keyStats[normChar].errors += 1;

      if (session.lastExpectedChar && /^[a-z]$/.test(session.lastExpectedChar)) {
        const bg = session.lastExpectedChar + normChar;
        if (!session.bigramStats[bg]) session.bigramStats[bg] = { hits: 0, errors: 0, totalMs: 0 };
        session.bigramStats[bg].hits += 1;
        session.bigramStats[bg].totalMs += deltaMs;
        if (!isCorrect) session.bigramStats[bg].errors += 1;
      }
    }
    session.lastExpectedChar = normChar;

    session.typedChars[session.cursor] = key;
    if (isCorrect) {
      session.states[session.cursor] = 1;
      session.correctKeystrokes += 1;
      session.combo += 1;
      if (session.combo > session.maxCombo) session.maxCombo = session.combo;
    } else {
      session.states[session.cursor] = 2;
      session.errorKeystrokes += 1;
      session.secErrors += 1;
      session.combo = 0;
    }

    const prevIndex = session.cursor;
    session.cursor += 1;

    let completed = false;
    if (session.cursor >= session.chars.length) {
      session.finished = true;
      session.endTime = nowMs;
      completed = true;
    }

    return {
      type: isCorrect ? 'correct' : 'wrong',
      index: prevIndex,
      cursor: session.cursor,
      expected,
      typed: key,
      combo: session.combo,
      completed
    };
  }

  function sampleTimeline(session, nowMs) {
    if (!session.started || session.finished) return;
    const m = calcMetrics(session, nowMs);
    const sec = Math.max(1, Math.round(m.elapsedSec));
    session.timeline.push({
      sec,
      wpm: m.wpm,
      rawWpm: m.rawWpm,
      errors: session.secErrors
    });
    session.secErrors = 0;
  }

  function getGhostTargetWpm(ghostMode, profile) {
    if (ghostMode === 'off') return 0;
    if (ghostMode === 'pb') {
      return profile.stats.bestWpm > 0 ? profile.stats.bestWpm : 45;
    }
    const parsed = parseInt(ghostMode, 10);
    return isNaN(parsed) ? 0 : parsed;
  }

  function getGhostIndex(session, ghostWpm, nowMs) {
    if (!session.started || ghostWpm <= 0) return 0;
    const elapsedMin = Math.max(0, (nowMs - session.startTime) / 60000);
    const charsExpected = Math.floor(ghostWpm * 5 * elapsedMin);
    return Math.min(session.chars.length - 1, charsExpected);
  }

  function analyzeMistakes(session) {
    const expSlice = session.chars.slice(0, session.cursor).join('');
    const typSlice = session.typedChars.slice(0, session.cursor).join('');
    const expWords = expSlice.trim().split(/\s+/).filter(Boolean);
    const typWords = typSlice.trim().split(/\s+/).filter(Boolean);

    let fullMistakes = 0;
    let halfMistakes = 0;
    const diffItems = [];
    const totalWordsTyped = Math.max(1, expWords.length);

    for (let i = 0; i < expWords.length; i++) {
      const e = expWords[i] || '';
      const t = typWords[i] || '';
      if (e === t) continue;

      const eLow = e.toLowerCase();
      const tLow = t.toLowerCase();
      const eAlpha = eLow.replace(/[^a-z0-9]/g, '');
      const tAlpha = tLow.replace(/[^a-z0-9]/g, '');

      // Half mistake: case-only or punctuation-only difference (standard SSC/CPCT rule)
      if (eLow === tLow || (eAlpha.length > 0 && eAlpha === tAlpha)) {
        halfMistakes += 1;
        diffItems.push({ expected: e, typed: t || '∅', kind: 'half' });
      } else {
        fullMistakes += 1;
        diffItems.push({ expected: e, typed: t || '∅', kind: 'full' });
      }
    }

    const officialErrorPct = +(((fullMistakes + halfMistakes * 0.5) / totalWordsTyped) * 100).toFixed(2);
    return {
      fullMistakes,
      halfMistakes,
      totalWordsTyped,
      officialErrorPct,
      diffItems: diffItems.slice(0, 18)
    };
  }

  global.TypingTest.engine = {
    createRng,
    randomSeed,
    generateFlowText,
    generateSmartCoachText,
    buildShuffledGovtExam,
    createSession,
    handleKeyInput,
    calcMetrics,
    analyzeMistakes,
    sampleTimeline,
    getGhostTargetWpm,
    getGhostIndex
  };
})(window);
