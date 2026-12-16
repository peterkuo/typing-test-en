/* KeyFlow Main UI Controller */
(function (global) {
  'use strict';

  const KF = global.KeyFlow;
  const $ = (id) => document.getElementById(id);

  // App state
  const state = {
    mode: 'flow', // 'flow' | 'smart' | 'story' | 'exam' | 'custom'
    flowSub: 'time', // 'time' | 'words'
    flowTime: 30, // 15 | 30 | 60 | 120
    flowWords: 25, // 10 | 25 | 50 | 100
    wordTier: 'standard', // 'core' (250) | 'standard' (1.5k) | 'extended' (5k) | 'master' (9.3k)
    punctuation: false,
    numbers: false,
    blindMode: false,
    smartWords: 30,
    storyIndex: 0,
    examSub: 'govt', // 'govt' | 'code' | 'biz'
    examTime: 300, // 60 | 300 | 600 | 900 (0 = full passage)
    examIndex: 0,
    strictNoBackspace: false,
    customText: 'Practice makes permanent. Focus on clean rhythm and accuracy first, and effortless speed will follow naturally.',
    session: null,
    charNodes: [],
    timerHandle: null,
    sampleTick: 0,
    lastGhostIdx: -1,
    tabPressedAt: 0,
    lastRunMetrics: null,
    currentSeed: null,
    challengeActive: false,
    challengeTargetWpm: 0,
    currentStory: null,
    currentPassageTitle: '',
    currentPassageTag: '',
    smartTargets: [],
    smartColdStart: false
  };

  function parseChallengeFromURL() {
    try {
      const params = new URLSearchParams(window.location.search);
      const seed = parseInt(params.get('seed'), 10);
      if (!isNaN(seed) && seed > 0) {
        state.mode = 'flow';
        state.flowSub = 'time';
        const t = parseInt(params.get('t'), 10);
        if ([15, 30, 60, 120].includes(t)) state.flowTime = t;
        const tier = params.get('tier');
        if (['core', 'standard', 'extended', 'master'].includes(tier)) state.wordTier = tier;
        state.punctuation = params.get('punct') === '1';
        state.numbers = params.get('num') === '1';
        state.currentSeed = seed;
        state.challengeActive = true;
        state.challengeTargetWpm = Math.max(15, parseInt(params.get('target'), 10) || 50);
      }
    } catch (_) {}
  }

  function init() {
    const profile = KF.storage.getProfile();
    applySettings(profile.settings);
    parseChallengeFromURL();
    bindEvents();
    updateTopBarStats();
    renderSubControls();
    startNewRun(true);
  }

  function applySettings(s) {
    document.documentElement.setAttribute('data-theme', s.theme || 'obsidian');
    KF.i18n.setLang(s.lang || 'en');
    KF.i18n.applyToDOM();
    $('langSelect').value = s.lang || 'en';
    KF.audio.setProfile(s.sound || 'thocky');
    $('soundSelect').value = s.sound || 'thocky';
    $('ghostSelect').value = s.ghost || 'pb';
    $('btnToggleKb').classList.toggle('active', !!s.showKeyboard);
    $('keyboardSection').classList.toggle('hidden', !s.showKeyboard);

    const stream = $('typingStream');
    stream.classList.remove('caret-line', 'caret-block', 'caret-underline', 'font-sm', 'font-md', 'font-lg');
    stream.classList.add(`caret-${s.caretStyle || 'line'}`, `font-${s.fontSize || 'md'}`);

    document.querySelectorAll('.theme-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-theme-val') === (s.theme || 'obsidian'));
    });
    document.querySelectorAll('#caretOptions .chip').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-caret') === (s.caretStyle || 'line'));
    });
    document.querySelectorAll('#fontOptions .chip').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-font') === (s.fontSize || 'md'));
    });
  }

  function updateTopBarStats() {
    const profile = KF.storage.getProfile();
    const rank = KF.data.getRank(profile.stats.bestWpm);
    $('rankBadge').textContent = rank.badge;
    $('rankName').textContent = rank.name;
    $('rankBest').textContent = `${profile.stats.bestWpm} WPM`;

    const quests = KF.storage.getQuestsList();
    const doneCount = quests.filter((q) => q.done).length;
    $('questBadge').textContent = `${doneCount}/${quests.length}`;
  }

  function renderSubControls() {
    const wrap = $('subControls');
    const t = (k) => KF.i18n.t(k);

    if (state.mode === 'flow') {
      wrap.innerHTML = `
        <button class="chip ${state.flowSub === 'time' ? 'active' : ''}" data-act="flowSub" data-val="time">${t('timeLabel')}</button>
        <button class="chip ${state.flowSub === 'words' ? 'active' : ''}" data-act="flowSub" data-val="words">${t('wordsLabel')}</button>
        <span class="divider-v"></span>
        ${state.flowSub === 'time'
          ? [15, 30, 60, 120].map((v) => `<button class="chip ${state.flowTime === v ? 'active' : ''}" data-act="flowTime" data-val="${v}">${v}s</button>`).join('')
          : [10, 25, 50, 100].map((v) => `<button class="chip ${state.flowWords === v ? 'active' : ''}" data-act="flowWords" data-val="${v}">${v}</button>`).join('')
        }
        <span class="divider-v"></span>
        <select class="select-pill" id="tierPicker" title="Wordlist Size">
          <option value="core" ${state.wordTier === 'core' ? 'selected' : ''}>Top 250</option>
          <option value="standard" ${state.wordTier === 'standard' ? 'selected' : ''}>Top 1.5k</option>
          <option value="extended" ${state.wordTier === 'extended' ? 'selected' : ''}>Top 5k</option>
          <option value="master" ${state.wordTier === 'master' ? 'selected' : ''}>All 9.3k</option>
        </select>
        <button class="chip ${state.punctuation ? 'active' : ''}" data-act="togglePunct">${t('punctuation')}</button>
        <button class="chip ${state.numbers ? 'active' : ''}" data-act="toggleNum">${t('numbers')}</button>
        <button class="chip ${state.blindMode ? 'active' : ''}" data-act="toggleBlind" title="Hide errors while typing; reveal on results">Blind Zen</button>
      `;
    } else if (state.mode === 'smart') {
      wrap.innerHTML = [20, 30, 50].map((v) =>
        `<button class="chip ${state.smartWords === v ? 'active' : ''}" data-act="smartWords" data-val="${v}">${v} ${t('wordsLabel')}</button>`
      ).join('') + `<span class="divider-v"></span><button class="chip ${state.blindMode ? 'active' : ''}" data-act="toggleBlind">Blind Zen</button>`;
    } else if (state.mode === 'story') {
      const stories = KF.data.STORIES;
      const doneIds = KF.storage.getProfile().completedStories || [];
      const opts = stories.map((st, idx) => {
        const mark = doneIds.includes(st.id) ? '✓ ' : '';
        return `<option value="${idx}" ${idx === state.storyIndex ? 'selected' : ''}>${mark}${st.category}: ${st.title}</option>`;
      }).join('');
      wrap.innerHTML = `
        <select class="select-pill" id="storyPicker">${opts}</select>
        <span class="target-pill">${doneIds.length}/${stories.length}</span>
        <button class="chip" data-act="nextStory">Next →</button>
      `;
    } else if (state.mode === 'exam') {
      wrap.innerHTML = `
        <button class="chip ${state.examSub === 'govt' ? 'active' : ''}" data-act="examSub" data-val="govt">${t('examSubGovt')}</button>
        <button class="chip ${state.examSub === 'code' ? 'active' : ''}" data-act="examSub" data-val="code">${t('examSubCode')}</button>
        <button class="chip ${state.examSub === 'biz' ? 'active' : ''}" data-act="examSub" data-val="biz">${t('examSubBiz')}</button>
        <span class="divider-v"></span>
        ${state.examSub === 'govt'
          ? [60, 300, 600, 900].map((v) => `<button class="chip ${state.examTime === v ? 'active' : ''}" data-act="examTime" data-val="${v}">${v / 60}m</button>`).join('')
          : ''
        }
        <button class="chip ${state.strictNoBackspace ? 'active' : ''}" data-act="toggleStrict">${t('strictNoBackspace')}</button>
      `;
    } else if (state.mode === 'custom') {
      wrap.innerHTML = `<button class="chip active" data-act="openCustom">Edit / Load .txt</button>`;
    }
  }

  function renderContextBar() {
    const bar = $('contextBar');
    const t = (k) => KF.i18n.t(k);

    if (state.challengeActive && state.mode === 'flow') {
      bar.classList.remove('hidden');
      bar.innerHTML = `
        <span>⚔️ <strong>Friend Challenge (Seed #${state.currentSeed})</strong> — Beat your friend's <strong>${state.challengeTargetWpm} WPM</strong> Ghost on the exact same words!</span>
        <button class="chip" id="btnExitChallenge">Exit Challenge</button>
      `;
      const exitBtn = $('btnExitChallenge');
      if (exitBtn) {
        exitBtn.addEventListener('click', () => {
          state.challengeActive = false;
          state.challengeTargetWpm = 0;
          state.currentSeed = null;
          startNewRun(true);
        });
      }
    } else if (state.mode === 'smart') {
      bar.classList.remove('hidden');
      if (state.smartColdStart) {
        bar.innerHTML = `<span>🧠 ${t('smartColdStart')}</span>`;
      } else {
        const pills = state.smartTargets.map((x) => `<span class="target-pill">${x}</span>`).join('');
        bar.innerHTML = `
          <span>🧠 ${t('smartInfo')}</span>
          <div class="target-pills">${pills}</div>
        `;
      }
    } else if (state.mode === 'exam' && state.examSub === 'govt') {
      bar.classList.remove('hidden');
      bar.innerHTML = `
        <span>🏛️ <strong>SSC / CPCT Exam Simulator</strong> — ${t('examTargetNote')}</span>
        <span>${state.strictNoBackspace ? '🔒 Backspace Disabled' : '🔓 Backspace Allowed'}</span>
      `;
    } else {
      bar.classList.add('hidden');
    }
  }

  function buildTextForCurrentMode() {
    state.currentStory = null;
    state.currentPassageTitle = '';
    state.currentPassageTag = '';
    state.smartTargets = [];
    state.smartColdStart = false;

    if (state.mode === 'flow') {
      const count = state.flowSub === 'time' ? Math.max(90, state.flowTime * 3) : state.flowWords;
      if (!state.challengeActive) {
        state.currentSeed = KF.engine.randomSeed();
      }
      return KF.engine.generateFlowText(count, {
        tier: state.wordTier,
        punctuation: state.punctuation,
        numbers: state.numbers,
        seed: state.currentSeed
      });
    }

    if (state.challengeActive && state.mode === 'flow') {
      bar.classList.remove('hidden');
      bar.innerHTML = `
        <span>⚔️ <strong>Friend Challenge (Seed #${state.currentSeed})</strong> — Beat your friend's <strong>${state.challengeTargetWpm} WPM</strong> Ghost on the exact same words!</span>
        <button class="chip" id="btnExitChallenge">Exit Challenge</button>
      `;
      const exitBtn = $('btnExitChallenge');
      if (exitBtn) {
        exitBtn.addEventListener('click', () => {
          state.challengeActive = false;
          state.challengeTargetWpm = 0;
          state.currentSeed = null;
          startNewRun(true);
        });
      }
    } else if (state.mode === 'smart') {
      const res = KF.engine.generateSmartCoachText(state.smartWords);
      state.smartTargets = res.targets;
      state.smartColdStart = res.coldStart;
      return res.text;
    }

    if (state.mode === 'story') {
      const st = KF.data.STORIES[state.storyIndex % KF.data.STORIES.length];
      state.currentStory = st;
      state.currentPassageTitle = st.title;
      state.currentPassageTag = st.category;
      return st.text;
    }

    if (state.mode === 'exam') {
      if (state.examSub === 'govt') {
        const passageCount = state.examTime >= 900 ? 20 : state.examTime >= 600 ? 14 : state.examTime >= 300 ? 8 : 3;
        const exam = KF.engine.buildShuffledGovtExam(passageCount);
        state.currentPassageTitle = exam.title;
        state.currentPassageTag = 'GOVT EXAM';
        return exam.text;
      }
      const list = KF.data.EXAM_PASSAGES[state.examSub] || [];
      const item = list[state.examIndex % list.length];
      if (state.examSub === 'biz' && KF.passages && KF.passages.materializeBizPassage) {
        const dyn = KF.passages.materializeBizPassage(item);
        state.currentPassageTitle = dyn.title;
        state.currentPassageTag = 'BPO / DYNAMIC';
        return dyn.text;
      }
      state.currentPassageTitle = item.title;
      state.currentPassageTag = state.examSub.toUpperCase();
      return item.text;
    }

    if (state.mode === 'custom') {
      state.currentPassageTitle = 'Custom Practice';
      state.currentPassageTag = 'CUSTOM';
      return state.customText;
    }

    return KF.engine.generateFlowText(30, {});
  }

  function isTimedMode() {
    return (state.mode === 'flow' && state.flowSub === 'time') ||
           (state.mode === 'exam' && state.examSub === 'govt' && state.examTime > 0);
  }

  function getTimeLimitSec() {
    if (state.mode === 'flow' && state.flowSub === 'time') return state.flowTime;
    if (state.mode === 'exam' && state.examSub === 'govt') return state.examTime;
    return 0;
  }

  function startNewRun(freshText) {
    stopTimer();
    document.body.classList.remove('typing-active');
    $('resultsPanel').classList.add('hidden');
    $('arenaCard').classList.remove('hidden', 'flow-glow');

    const text = freshText || !state.session ? buildTextForCurrentMode() : state.session.text;

    state.session = KF.engine.createSession({
      mode: state.mode,
      text,
      timeLimit: getTimeLimitSec(),
      strictNoBackspace: state.mode === 'exam' && state.strictNoBackspace,
      storyId: state.currentStory ? state.currentStory.id : null
    });

    state.lastGhostIdx = -1;
    state.sampleTick = 0;

    const stream = $('typingStream');
    stream.classList.toggle('blind-mode', !!state.blindMode && (state.mode === 'flow' || state.mode === 'smart'));
    renderContextBar();
    renderPassageHeader();
    renderStreamDOM();
    updateHUD(true);
    updateKeyboardGuide();
    focusTypingInput();
  }

  function renderPassageHeader() {
    const bar = $('passageTitleBar');
    if (state.currentPassageTitle) {
      bar.classList.remove('hidden');
      $('passageTitleText').textContent = state.currentPassageTitle;
      $('passageTag').textContent = state.currentPassageTag;
    } else {
      bar.classList.add('hidden');
    }
  }

  function renderStreamDOM() {
    const stream = $('typingStream');
    stream.style.transform = 'translateY(0px)';
    const frag = document.createDocumentFragment();
    state.charNodes = [];

    state.session.chars.forEach((ch, idx) => {
      const span = document.createElement('span');
      span.className = idx === 0 ? 'ch current' : 'ch';
      span.textContent = ch;
      frag.appendChild(span);
      state.charNodes.push(span);
    });

    stream.innerHTML = '';
    stream.appendChild(frag);
  }

  function scrollStreamToCursor() {
    const node = state.charNodes[state.session.cursor];
    if (!node) return;
    const stream = $('typingStream');
    const lineH = parseFloat(getComputedStyle(stream).lineHeight) || 46;
    const targetOffset = Math.max(0, node.offsetTop - lineH);
    stream.style.transform = `translateY(-${targetOffset}px)`;
  }

  function updateKeyboardGuide() {
    const profile = KF.storage.getProfile();
    if (!profile.settings.showKeyboard) return;
    const nextChar = state.session && !state.session.finished
      ? state.session.chars[state.session.cursor]
      : '';
    $('kbModeLabel').textContent = KF.i18n.t('keyboardLegendTitle');
    KF.charts.renderKeyboard($('keyboardContainer'), 'guide', null, nextChar);
  }

  function updateHUD(reset) {
    const s = state.session;
    const isExam = state.mode === 'exam';
    $('hudKdphWrap').style.display = isExam ? 'flex' : 'none';

    if (reset || !s || !s.started) {
      if (isTimedMode()) {
        const lim = getTimeLimitSec();
        $('hudPrimary').textContent = lim >= 60 ? `${Math.floor(lim / 60)}:${String(lim % 60).padStart(2, '0')}` : `${lim}s`;
        $('hudPrimaryLbl').textContent = KF.i18n.t('timeLabel');
      } else {
        $('hudPrimary').textContent = `0/${s ? s.chars.length : 0}`;
        $('hudPrimaryLbl').textContent = KF.i18n.t('wordsLabel');
      }
      $('hudWpm').textContent = '0';
      $('hudAcc').textContent = '100%';
      $('hudKdph').textContent = '0';
      $('comboVal').textContent = '0';
      $('comboBadge').classList.remove('hot', 'flow-state');
      $('raceFill').style.width = '0%';
      const ghostMode = KF.storage.getProfile().settings.ghost;
      $('raceGhost').classList.toggle('hidden', ghostMode === 'off');
      $('raceGhost').style.left = '0%';
      return;
    }

    const now = performance.now();
    const m = KF.engine.calcMetrics(s, now);

    if (isTimedMode()) {
      const rem = Math.max(0, Math.ceil(s.config.timeLimit - m.elapsedSec));
      $('hudPrimary').textContent = rem >= 60 ? `${Math.floor(rem / 60)}:${String(rem % 60).padStart(2, '0')}` : `${rem}s`;
    } else {
      const totalWords = s.text.split(' ').length;
      const doneWords = s.text.slice(0, s.cursor).trim().split(/\s+/).filter(Boolean).length;
      $('hudPrimary').textContent = `${doneWords}/${totalWords}`;
    }

    $('hudWpm').textContent = String(m.wpm);
    $('hudAcc').textContent = `${m.acc}%`;
    $('hudKdph').textContent = String(m.kdph);
    $('comboVal').textContent = String(m.combo);

    const badge = $('comboBadge');
    badge.classList.toggle('hot', m.combo >= 15 && m.combo < 40);
    badge.classList.toggle('flow-state', m.combo >= 40);
    $('arenaCard').classList.toggle('flow-glow', m.combo >= 40);

    // Progress track & Ghost update
    const profile = KF.storage.getProfile();
    const ghostWpm = (state.challengeActive && state.mode === 'flow')
      ? state.challengeTargetWpm
      : KF.engine.getGhostTargetWpm(profile.settings.ghost, profile);

    let pct = 0;
    let gPct = 0;
    if (isTimedMode()) {
      const timePct = Math.min(100, (m.elapsedSec / s.config.timeLimit) * 100);
      if (ghostWpm > 0) {
        const ghostFullChars = Math.max(1, ghostWpm * 5 * (s.config.timeLimit / 60));
        pct = Math.min(100, (m.correctChars / ghostFullChars) * 100);
        gPct = timePct;
      } else {
        pct = timePct;
      }
    } else {
      pct = Math.min(100, (s.cursor / s.chars.length) * 100);
    }
    $('raceFill').style.width = `${pct.toFixed(1)}%`;

    if (ghostWpm > 0) {
      $('raceGhost').classList.remove('hidden');
      const gIdx = KF.engine.getGhostIndex(s, ghostWpm, now);
      if (state.lastGhostIdx >= 0 && state.charNodes[state.lastGhostIdx]) {
        state.charNodes[state.lastGhostIdx].classList.remove('ghost-pos');
      }
      if (state.charNodes[gIdx]) {
        state.charNodes[gIdx].classList.add('ghost-pos');
        state.lastGhostIdx = gIdx;
      }
      if (!isTimedMode()) {
        gPct = Math.min(100, (gIdx / s.chars.length) * 100);
      }
      $('raceGhost').style.left = `${gPct.toFixed(1)}%`;
    } else {
      $('raceGhost').classList.add('hidden');
    }
  }

  function startTimer() {
    if (state.timerHandle) return;
    state.timerHandle = setInterval(() => {
      const s = state.session;
      if (!s || !s.started || s.finished) {
        stopTimer();
        return;
      }
      const now = performance.now();
      state.sampleTick += 1;
      if (state.sampleTick % 5 === 0) {
        KF.engine.sampleTimeline(s, now);
      }
      updateHUD(false);

      if (isTimedMode()) {
        const elapsed = (now - s.startTime) / 1000;
        if (elapsed >= s.config.timeLimit) {
          s.finished = true;
          s.endTime = now;
          finishRun();
        }
      }
    }, 200);
  }

  function stopTimer() {
    if (state.timerHandle) {
      clearInterval(state.timerHandle);
      state.timerHandle = null;
    }
  }

  function finishRun() {
    stopTimer();
    document.body.classList.remove('typing-active');
    const s = state.session;
    KF.engine.sampleTimeline(s, s.endTime || performance.now());
    const m = KF.engine.calcMetrics(s, s.endTime || performance.now());

    const mistakes = KF.engine.analyzeMistakes(s);
    const profile = KF.storage.getProfile();
    const ghostWpm = (state.challengeActive && state.mode === 'flow')
      ? state.challengeTargetWpm
      : KF.engine.getGhostTargetWpm(profile.settings.ghost, profile);
    const beatGhost = ghostWpm > 0 && m.wpm > ghostWpm && m.acc >= 90;
    const sscPassed = state.mode === 'exam' && state.examSub === 'govt' && m.wpm >= 35 && mistakes.officialErrorPct <= 5;
    state.lastRunMetrics = m;

    // Save to offline profile
    const { isNewPB, newlyUnlocked } = KF.storage.recordRun({
      mode: state.mode,
      wpm: m.wpm,
      rawWpm: m.rawWpm,
      acc: m.acc,
      consistency: m.consistency,
      kdph: m.kdph,
      words: m.words,
      chars: m.chars,
      durationSec: m.elapsedSec,
      maxCombo: m.maxCombo,
      keyStats: s.keyStats,
      bigramStats: s.bigramStats,
      storyId: s.config.storyId,
      beatGhost,
      sscPassed,
      isCode: state.mode === 'exam' && state.examSub === 'code'
    });

    if (isNewPB || beatGhost || m.acc >= 97 || (newlyUnlocked && newlyUnlocked.length > 0)) {
      KF.audio.playMilestone();
    }

    updateTopBarStats();
    renderResults(m, isNewPB, { beatGhost, ghostWpm, newlyUnlocked, mistakes });
  }

  function renderResults(m, isNewPB, extra) {
    const info = extra || {};
    $('arenaCard').classList.add('hidden');
    $('resultsPanel').classList.remove('hidden');

    $('resWpm').textContent = String(m.wpm);
    $('resAcc').textContent = `${m.acc}%`;
    $('resRaw').textContent = String(m.rawWpm);
    $('resCons').textContent = `${m.consistency}%`;
    $('resKdph').textContent = String(m.kdph);
    $('resCombo').textContent = String(m.maxCombo);

    $('resPbBadge').classList.toggle('hidden', !isNewPB);

    const ghostBadge = $('resGhostBadge');
    if (info.beatGhost) {
      ghostBadge.classList.remove('hidden');
      ghostBadge.textContent = state.challengeActive
        ? `⚔️ CHALLENGE WON! (Beat ${info.ghostWpm} WPM)`
        : `👻 BEAT ${info.ghostWpm} WPM GHOST!`;
    } else if (state.challengeActive) {
      ghostBadge.classList.remove('hidden');
      ghostBadge.textContent = `⚔️ Target: ${info.ghostWpm} WPM — Retry!`;
    } else {
      ghostBadge.classList.add('hidden');
    }

    $('btnChallengeFriend').classList.toggle('hidden', state.mode !== 'flow');

    const unlockBanner = $('resUnlockBanner');
    if (info.newlyUnlocked && info.newlyUnlocked.length > 0) {
      unlockBanner.classList.remove('hidden');
      unlockBanner.innerHTML = '🏆 Achievement Unlocked: ' + info.newlyUnlocked.map((a) => `<span>${a.icon} <strong>${a.title}</strong></span>`).join(' · ');
    } else {
      unlockBanner.classList.add('hidden');
    }

    const mistakes = info.mistakes || KF.engine.analyzeMistakes(state.session);
    const examBadge = $('resExamBadge');
    const examBar = $('examBreakdownBar');
    if (state.mode === 'exam' && state.examSub === 'govt') {
      const passed = m.wpm >= 35 && mistakes.officialErrorPct <= 5;
      examBadge.classList.remove('hidden', 'badge-pass', 'badge-fail');
      examBadge.classList.add(passed ? 'badge-pass' : 'badge-fail');
      examBadge.textContent = passed ? `✓ ${KF.i18n.t('examPass')}` : `✕ ${KF.i18n.t('examFail')}`;
      examBar.classList.remove('hidden');
      examBar.innerHTML = `
        <span><strong>SSC / CPCT Official Breakdown:</strong></span>
        <span>Full Mistakes: <strong style="color:var(--bad);">${mistakes.fullMistakes}</strong></span>
        <span>Half Mistakes: <strong style="color:var(--accent);">${mistakes.halfMistakes}</strong></span>
        <span>Official Error %: <strong style="color:${mistakes.officialErrorPct <= 5 ? 'var(--good)' : 'var(--bad)'};">${mistakes.officialErrorPct}%</strong> (Limit ≤5%)</span>
      `;
    } else {
      examBadge.classList.add('hidden');
      examBar.classList.add('hidden');
    }

    // Post-Run Word Diff Review
    const diffCard = $('wordDiffCard');
    if (mistakes.diffItems.length > 0) {
      diffCard.classList.remove('hidden');
      const esc = (str) => String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
      $('wordDiffStrip').innerHTML = mistakes.diffItems.map((d) =>
        `<span class="diff-pill ${d.kind}" title="${d.kind === 'half' ? 'Half Mistake (case/punct)' : 'Full Mistake'}"><span class="exp">${esc(d.expected)}</span><span>→</span><span class="typ">${esc(d.typed)}</span></span>`
      ).join('');
    } else {
      diffCard.classList.add('hidden');
    }

    // Speed & Error Sparkline
    KF.charts.renderRunChart($('resChartBox'), state.session.timeline);

    // Smart Coach Diagnosis
    const weak = KF.storage.getWeaknesses(state.session.keyStats, state.session.bigramStats);
    const coachBody = $('coachBody');
    if (weak.weakKeys.length === 0 && weak.weakBigrams.length === 0) {
      coachBody.innerHTML = `<p>${KF.i18n.t('coachGreatJob')}</p>`;
    } else {
      const kChips = weak.weakKeys.map((k) =>
        `<span class="weak-chip">${k.key.toUpperCase()} (${k.avgMs}ms · ${k.acc}%)</span>`
      ).join('');
      const bChips = weak.weakBigrams.map((b) =>
        `<span class="weak-chip">${b.bigram} (${b.avgMs}ms)</span>`
      ).join('');
      coachBody.innerHTML = `
        ${kChips ? `<div style="margin-bottom:8px;"><div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">${KF.i18n.t('weakKeysLabel')}</div><div class="weak-list">${kChips}</div></div>` : ''}
        ${bChips ? `<div><div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">${KF.i18n.t('weakBigramsLabel')}</div><div class="weak-list">${bChips}</div></div>` : ''}
      `;
    }

    // Story Knowledge Takeaway Card
    const takeawayCard = $('takeawayCard');
    if (state.currentStory && state.currentStory.takeaway) {
      takeawayCard.classList.remove('hidden');
      $('takeawayBody').textContent = state.currentStory.takeaway;
    } else {
      takeawayCard.classList.add('hidden');
    }

    // Switch on-screen keyboard to Post-Run Heatmap!
    const profile = KF.storage.getProfile();
    if (profile.settings.showKeyboard) {
      $('kbModeLabel').textContent = KF.i18n.t('heatmapTitle');
      KF.charts.renderKeyboard($('keyboardContainer'), 'heatmap', state.session.keyStats, '');
    }
  }

  function handleKeyDown(e) {
    // Ignore when any modal is open
    const openModal = document.querySelector('.modal-backdrop:not(.hidden)');
    if (openModal) {
      if (e.key === 'Escape') openModal.classList.add('hidden');
      return;
    }

    // Ignore when focused on select/button/textarea
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'TEXTAREA' || tag === 'SELECT') return;

    // Quick restart shortcuts: Esc or Tab + Enter
    if (e.key === 'Escape') {
      e.preventDefault();
      startNewRun(false);
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      state.tabPressedAt = Date.now();
      return;
    }
    if (e.key === 'Enter' && Date.now() - state.tabPressedAt < 900) {
      e.preventDefault();
      startNewRun(true);
      return;
    }

    if (!state.session || state.session.finished) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === ' ' || e.key === 'Backspace' || e.key.length === 1) {
      e.preventDefault();
    } else {
      return;
    }

    const now = performance.now();
    const res = KF.engine.handleKeyInput(state.session, e.key, now);

    if (res.type === 'ignored' || res.type === 'blocked') {
      if (res.type === 'blocked') KF.audio.playKey(false, true);
      return;
    }

    if (state.session.started && !state.timerHandle) {
      document.body.classList.add('typing-active');
      startTimer();
    }

    // Update character DOM nodes
    if (res.type === 'backspace') {
      if (state.charNodes[res.cursor + 1]) {
        state.charNodes[res.cursor + 1].classList.remove('current');
      }
      if (state.charNodes[res.cursor]) {
        state.charNodes[res.cursor].className = 'ch current';
      }
      KF.audio.playKey(false, false);
    } else {
      const prevNode = state.charNodes[res.index];
      if (prevNode) {
        prevNode.classList.remove('current');
        prevNode.classList.add(res.type === 'correct' ? 'correct' : 'wrong');
      }
      const nextNode = state.charNodes[res.cursor];
      if (nextNode) {
        nextNode.classList.add('current');
      }
      KF.audio.playKey(e.key === ' ', res.type === 'wrong');
    }

    scrollStreamToCursor();
    updateHUD(false);
    updateKeyboardGuide();

    if (res.completed) {
      finishRun();
    }
  }

  function focusTypingInput() {
    $('arenaCard').classList.add('focused');
    $('hiddenInput').focus({ preventScroll: true });
  }

  function openGrowthModal() {
    const profile = KF.storage.getProfile();
    $('gBestWpm').textContent = String(profile.stats.bestWpm);
    $('gAvgWpm').textContent = String(KF.storage.getRecentAvgWpm());
    $('gTotalWords').textContent = profile.stats.totalWords.toLocaleString();
    $('gStreak').textContent = `${KF.storage.getStreakDays()}d`;

    KF.charts.renderTrendChart($('growthTrendBox'), profile.history);
    KF.charts.renderKeyboard($('growthHeatmapBox'), 'heatmap', profile.keyStats, '');
    KF.charts.renderStreakCalendar($('growthStreakBox'), profile.dailyActivity);

    const achs = KF.storage.getAchievements();
    const unlockedCount = achs.filter((a) => a.unlocked).length;
    $('gAchCount').textContent = `${unlockedCount}/${achs.length}`;
    $('growthAchievementsBox').innerHTML = achs.map((a) => `
      <div class="ach-card ${a.unlocked ? 'unlocked' : ''}">
        <div class="ach-title">${a.icon} ${a.title}</div>
        <div class="ach-desc">${a.desc}</div>
      </div>
    `).join('');

    $('modalGrowth').classList.remove('hidden');
  }

  function openQuestsModal() {
    const quests = KF.storage.getQuestsList();
    $('questList').innerHTML = quests.map((q) => {
      const pct = Math.round((q.current / q.target) * 100);
      return `
        <div class="quest-item ${q.done ? 'done' : ''}">
          <div class="quest-top">
            <span>${q.done ? '✅' : '⏳'} ${q.title}</span>
            <span style="font-family:var(--font-mono); color:var(--accent);">${q.current}/${q.target}</span>
          </div>
          <div class="quest-bar"><div class="quest-fill" style="width:${pct}%;"></div></div>
        </div>
      `;
    }).join('');
    $('modalQuests').classList.remove('hidden');
  }

  function bindEvents() {
    document.addEventListener('keydown', handleKeyDown);

    $('arenaCard').addEventListener('click', focusTypingInput);
    $('brandHome').addEventListener('click', () => {
      state.mode = 'flow';
      document.querySelectorAll('.mode-tab').forEach((b) => b.classList.toggle('active', b.getAttribute('data-mode') === 'flow'));
      renderSubControls();
      startNewRun(true);
    });

    // Mode tabs
    $('modeTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('.mode-tab');
      if (!btn) return;
      const mode = btn.getAttribute('data-mode');
      state.mode = mode;
      document.querySelectorAll('.mode-tab').forEach((b) => b.classList.toggle('active', b === btn));
      renderSubControls();
      if (mode === 'custom') {
        $('customTextarea').value = state.customText;
        $('modalCustom').classList.remove('hidden');
      } else {
        startNewRun(true);
      }
    });

    // Sub-controls delegation
    $('subControls').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.getAttribute('data-act');
      const val = btn.getAttribute('data-val');

      if (act === 'flowSub') state.flowSub = val;
      else if (act === 'flowTime') state.flowTime = parseInt(val, 10);
      else if (act === 'flowWords') state.flowWords = parseInt(val, 10);
      else if (act === 'togglePunct') state.punctuation = !state.punctuation;
      else if (act === 'toggleNum') state.numbers = !state.numbers;
      else if (act === 'toggleBlind') state.blindMode = !state.blindMode;
      else if (act === 'smartWords') state.smartWords = parseInt(val, 10);
      else if (act === 'nextStory') {
        const stories = KF.data.STORIES;
        const doneIds = KF.storage.getProfile().completedStories || [];
        let nextIdx = (state.storyIndex + 1) % stories.length;
        for (let offset = 1; offset <= stories.length; offset++) {
          const cand = (state.storyIndex + offset) % stories.length;
          if (!doneIds.includes(stories[cand].id)) { nextIdx = cand; break; }
        }
        state.storyIndex = nextIdx;
      }
      else if (act === 'examSub') { state.examSub = val; state.examIndex = 0; }
      else if (act === 'examTime') state.examTime = parseInt(val, 10);
      else if (act === 'toggleStrict') state.strictNoBackspace = !state.strictNoBackspace;
      else if (act === 'openCustom') {
        $('customTextarea').value = state.customText;
        $('modalCustom').classList.remove('hidden');
        return;
      }

      renderSubControls();
      startNewRun(true);
    });

    $('subControls').addEventListener('change', (e) => {
      if (e.target && e.target.id === 'storyPicker') {
        state.storyIndex = parseInt(e.target.value, 10) || 0;
        startNewRun(true);
      } else if (e.target && e.target.id === 'tierPicker') {
        state.wordTier = e.target.value || 'standard';
        startNewRun(true);
      }
    });

    // Arena buttons
    $('btnRestart').addEventListener('click', () => startNewRun(false));
    $('btnNewText').addEventListener('click', () => {
      if (state.mode === 'story') state.storyIndex = (state.storyIndex + 1) % KF.data.STORIES.length;
      if (state.mode === 'exam') state.examIndex += 1;
      renderSubControls();
      startNewRun(true);
    });

    // Results buttons
    $('btnResRetry').addEventListener('click', () => startNewRun(false));
    $('btnResNext').addEventListener('click', () => {
      if (state.mode === 'story') state.storyIndex = (state.storyIndex + 1) % KF.data.STORIES.length;
      if (state.mode === 'exam') state.examIndex += 1;
      renderSubControls();
      startNewRun(true);
    });
    $('btnDrillWeak').addEventListener('click', () => {
      state.mode = 'smart';
      document.querySelectorAll('.mode-tab').forEach((b) => b.classList.toggle('active', b.getAttribute('data-mode') === 'smart'));
      renderSubControls();
      startNewRun(true);
    });

    $('btnChallengeFriend').addEventListener('click', () => {
      const m = state.lastRunMetrics;
      if (!m || !state.currentSeed) return;
      const base = (location.protocol === 'http:' || location.protocol === 'https:')
        ? `${location.origin}${location.pathname}`
        : 'https://peterkuo.github.io/typingTestEng/';
      const url = `${base}?seed=${state.currentSeed}&t=${state.flowTime}&tier=${state.wordTier}&punct=${state.punctuation ? 1 : 0}&num=${state.numbers ? 1 : 0}&target=${Math.max(15, m.wpm)}`;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(() => {
          $('btnChallengeFriend').textContent = '⚔️ Challenge Link Copied!';
          setTimeout(() => { $('btnChallengeFriend').textContent = '⚔️ Challenge Friend'; }, 1800);
        }).catch(() => {});
      }
    });

    $('btnDownloadCard').addEventListener('click', () => {
      const m = state.lastRunMetrics;
      if (!m) return;
      const profile = KF.storage.getProfile();
      const rank = KF.data.getRank(profile.stats.bestWpm);
      KF.charts.downloadResultCardPNG({
        wpm: m.wpm,
        rawWpm: m.rawWpm,
        acc: m.acc,
        consistency: m.consistency,
        kdph: m.kdph,
        mode: state.mode,
        rankBadge: rank.badge,
        rankName: rank.name
      });
    });

    $('btnCopyRes').addEventListener('click', () => {
      const txt = `KeyFlow (${state.mode.toUpperCase()}) | ${$('resWpm').textContent} WPM | Acc ${$('resAcc').textContent} | Raw ${$('resRaw').textContent} | Consistency ${$('resCons').textContent} | KDPH ${$('resKdph').textContent}`;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(txt).then(() => {
          $('btnCopyRes').textContent = KF.i18n.t('copied');
          setTimeout(() => { $('btnCopyRes').textContent = KF.i18n.t('copyResult'); }, 1500);
        }).catch(() => {});
      }
    });

    // Top bar & HUD controls
    $('langSelect').addEventListener('change', (e) => {
      KF.storage.updateSettings({ lang: e.target.value });
      KF.i18n.setLang(e.target.value);
      KF.i18n.applyToDOM();
      renderSubControls();
      const stream = $('typingStream');
    stream.classList.toggle('blind-mode', !!state.blindMode && (state.mode === 'flow' || state.mode === 'smart'));
    renderContextBar();
    });

    $('soundSelect').addEventListener('change', (e) => {
      KF.storage.updateSettings({ sound: e.target.value });
      KF.audio.setProfile(e.target.value);
      KF.audio.playKey(false, false);
    });

    $('ghostSelect').addEventListener('change', (e) => {
      KF.storage.updateSettings({ ghost: e.target.value });
      updateHUD(false);
    });

    $('btnToggleKb').addEventListener('click', () => {
      const cur = KF.storage.getProfile().settings.showKeyboard;
      KF.storage.updateSettings({ showKeyboard: !cur });
      $('btnToggleKb').classList.toggle('active', !cur);
      $('keyboardSection').classList.toggle('hidden', cur);
      if (!cur) updateKeyboardGuide();
    });

    // Modals
    $('btnGrowth').addEventListener('click', openGrowthModal);
    $('btnQuests').addEventListener('click', openQuestsModal);
    $('btnSettings').addEventListener('click', () => $('modalSettings').classList.remove('hidden'));

    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => $(btn.getAttribute('data-close')).classList.add('hidden'));
    });
    document.querySelectorAll('.modal-backdrop').forEach((bg) => {
      bg.addEventListener('click', (e) => {
        if (e.target === bg) bg.classList.add('hidden');
      });
    });

    // Settings choices
    $('themeGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-theme-val]');
      if (!btn) return;
      const theme = btn.getAttribute('data-theme-val');
      KF.storage.updateSettings({ theme });
      applySettings(KF.storage.getProfile().settings);
    });

    $('caretOptions').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-caret]');
      if (!btn) return;
      KF.storage.updateSettings({ caretStyle: btn.getAttribute('data-caret') });
      applySettings(KF.storage.getProfile().settings);
    });

    $('fontOptions').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-font]');
      if (!btn) return;
      KF.storage.updateSettings({ fontSize: btn.getAttribute('data-font') });
      applySettings(KF.storage.getProfile().settings);
    });

    // Custom text modal
    $('btnStartCustom').addEventListener('click', () => {
      const val = $('customTextarea').value.trim();
      if (val.length >= 5) {
        state.customText = val;
        $('modalCustom').classList.add('hidden');
        startNewRun(true);
      }
    });

    $('btnLoadTxt').addEventListener('click', () => $('txtFileInput').click());
    $('txtFileInput').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        $('customTextarea').value = String(reader.result || '').slice(0, 8000);
      };
      reader.readAsText(file);
    });

    // Backup Export / Import / Reset
    $('btnExportJson').addEventListener('click', () => {
      const blob = new Blob([KF.storage.exportJSON()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `keyflow-backup-${KF.storage.todayStr()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    $('btnImportJson').addEventListener('click', () => $('importFileInput').click());
    $('importFileInput').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = KF.storage.importJSON(String(reader.result || ''));
          applySettings(imported.settings);
          updateTopBarStats();
          openGrowthModal();
        } catch (err) {
          alert('Invalid KeyFlow backup file.');
        }
      };
      reader.readAsText(file);
    });

    $('btnResetData').addEventListener('click', () => {
      if (confirm('Reset all KeyFlow typing history and stats?')) {
        const fresh = KF.storage.resetAll();
        applySettings(fresh.settings);
        updateTopBarStats();
        openGrowthModal();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
