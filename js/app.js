/* TypingTest Main UI Controller */
(function (global) {
  'use strict';

  const app = global.TypingTest;
  const t = key => app.i18n.t(key);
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
    composing: false,
    lastRunMetrics: null,
    currentSeed: null,
    challengeActive: false,
    differentList: false,
    challengeTargetWpm: 0,
    currentStory: null,
    currentPassageTitle: '',
    currentPassageTag: '',
    smartTargets: [],
    smartColdStart: false,
    prevMode: 'flow'
  };

  function isKeyboardVisible(s) {
    if (typeof s.showKeyboard === 'boolean') return s.showKeyboard;
    const narrow = typeof window !== 'undefined' && window.innerWidth <= 700;
    const coarse = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    return !narrow && !coarse;
  }

  function parseChallengeFromURL() {
    try {
      const params = new URLSearchParams(window.location.search);
      // Earlier apps recognize only "seed". A new key prevents a false match in either direction.
      if (!params.has('wordSeed') && !params.has('seed')) return;
      if (params.get('list') !== app.words.corpus || !params.has('wordSeed')) {
        state.differentList = true;
        return;
      }
      const seed = Number(params.get('wordSeed'));
      if (Number.isSafeInteger(seed) && seed > 0) {
        state.mode = 'flow';
        const words = Number(params.get('words'));
        if ([10, 25, 50, 100].includes(words)) {
          state.flowSub = 'words';
          state.flowWords = words;
        }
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
    const profile = app.storage.getProfile();
    applySettings(profile.settings);
    parseChallengeFromURL();
    bindEvents();
    updateTopBarStats();
    renderSubControls();
    startNewRun(true);
    // A new line width can move the current character even without a keystroke.
    if ('ResizeObserver' in window) {
      new ResizeObserver(scrollStreamToCursor).observe($('typingStream'));
    } else {
      window.addEventListener('resize', scrollStreamToCursor);
    }
  }

  function applySettings(s) {
    document.documentElement.setAttribute('data-theme', s.theme || 'obsidian');
    app.i18n.setLang(app.i18n.resolve(s.lang));
    app.i18n.applyToDOM();
    $('langSelect').value = app.i18n.choice(s.lang);
    app.audio.setProfile(s.sound || 'thocky');
    $('soundSelect').value = s.sound || 'thocky';
    $('ghostSelect').value = s.ghost || 'pb';
    const kbVisible = isKeyboardVisible(s);
    $('btnToggleKb').classList.toggle('active', kbVisible);
    $('keyboardSection').classList.toggle('hidden', !kbVisible);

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
    const profile = app.storage.getProfile();
    const rank = app.data.getRank(profile.stats.bestWpm);
    $('rankName').textContent = rank.name;
    $('rankBest').textContent = `${profile.stats.bestWpm} WPM`;

    const quests = app.storage.getQuestsList();
    const doneCount = quests.filter((q) => q.done).length;
    $('questBadge').textContent = `${doneCount}/${quests.length}`;
  }

  function renderSubControls() {
    const wrap = $('subControls');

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
        <select class="select-pill" id="tierPicker" title="${t('wordsLabel')}">
          <option value="core" ${state.wordTier === 'core' ? 'selected' : ''}>${t('top')} 250</option>
          <option value="standard" ${state.wordTier === 'standard' ? 'selected' : ''}>${t('top')} 1.5k</option>
          <option value="extended" ${state.wordTier === 'extended' ? 'selected' : ''}>${t('top')} 5k</option>
          <option value="master" ${state.wordTier === 'master' ? 'selected' : ''}>${t('all')} 9.3k</option>
        </select>
        <button class="chip ${state.punctuation ? 'active' : ''}" data-act="togglePunct">${t('punctuation')}</button>
        <button class="chip ${state.numbers ? 'active' : ''}" data-act="toggleNum">${t('numbers')}</button>
        <button class="chip ${state.blindMode ? 'active' : ''}" data-act="toggleBlind" title="${t('blind')}">${t('blind')}</button>
      `;
    } else if (state.mode === 'smart') {
      wrap.innerHTML = [20, 30, 50].map((v) =>
        `<button class="chip ${state.smartWords === v ? 'active' : ''}" data-act="smartWords" data-val="${v}">${v} ${t('wordsLabel')}</button>`
      ).join('') + `<span class="divider-v"></span><button class="chip ${state.blindMode ? 'active' : ''}" data-act="toggleBlind">${t('blind')}</button>`;
    } else if (state.mode === 'story') {
      const stories = app.data.STORIES;
      const doneIds = app.storage.getProfile().completedStories || [];
      const opts = stories.map((st, idx) => {
        const mark = doneIds.includes(st.id) ? '✓ ' : '';
        return `<option value="${idx}" ${idx === state.storyIndex ? 'selected' : ''}>${mark}${st.category}: ${st.title}</option>`;
      }).join('');
      wrap.innerHTML = `
        <select class="select-pill" id="storyPicker">${opts}</select>
        <span class="target-pill">${stories.filter(st => doneIds.includes(st.id)).length}/${stories.length}</span>
        <button class="chip" data-act="nextStory">${t('nextChapterBtn')} →</button>
      `;
    } else if (state.mode === 'exam') {
      const list = state.examSub !== 'govt' ? (app.data.EXAM_PASSAGES[state.examSub] || []) : [];
      const curIdx = list.length ? (state.examIndex % list.length) : 0;
      const examPickerHtml = list.length
        ? `<select class="select-pill" id="examPicker">${list.map((it, idx) =>
            `<option value="${idx}" ${idx === curIdx ? 'selected' : ''}>${it.title}</option>`
          ).join('')}</select>`
        : '';
      wrap.innerHTML = `
        <button class="chip ${state.examSub === 'govt' ? 'active' : ''}" data-act="examSub" data-val="govt">${t('examSubGovt')}</button>
        <button class="chip ${state.examSub === 'code' ? 'active' : ''}" data-act="examSub" data-val="code">${t('examSubCode')}</button>
        <button class="chip ${state.examSub === 'biz' ? 'active' : ''}" data-act="examSub" data-val="biz">${t('examSubBiz')}</button>
        <span class="divider-v"></span>
        ${state.examSub === 'govt'
          ? [60, 300, 600, 900].map((v) => `<button class="chip ${state.examTime === v ? 'active' : ''}" data-act="examTime" data-val="${v}">${v / 60}m</button>`).join('')
          : examPickerHtml
        }
        <button class="chip ${state.strictNoBackspace ? 'active' : ''}" data-act="toggleStrict">${t('strictNoBackspace')}</button>
      `;
    } else if (state.mode === 'custom') {
      wrap.innerHTML = `<button class="chip active" data-act="openCustom">${t('customLoadFile')}</button>`;
    }
  }

  function renderContextBar() {
    const bar = $('contextBar');

    if (state.differentList && state.mode === 'flow') {
      bar.classList.remove('hidden');
      bar.textContent = t('differentList');
    } else if (state.challengeActive && state.mode === 'flow') {
      bar.classList.remove('hidden');
      bar.innerHTML = `
        <span><strong>${t('challenge')} (#${state.currentSeed})</strong> — ${t('ghostLabel')} <strong>${state.challengeTargetWpm} WPM</strong></span>
        <button class="chip" id="btnExitChallenge">${t('exit')}</button>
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
        bar.innerHTML = `<span>${t('smartColdStart')}</span>`;
      } else {
        const pills = state.smartTargets.map((x) => `<span class="target-pill">${x}</span>`).join('');
        bar.innerHTML = `
          <span>${t('smartInfo')}</span>
          <div class="target-pills">${pills}</div>
        `;
      }
    } else if (state.mode === 'exam' && state.examSub === 'govt') {
      bar.classList.remove('hidden');
      bar.innerHTML = `
        <span><strong>${t('examSubGovt')}</strong> — ${t('examTargetNote')}</span>
        <span>${state.strictNoBackspace ? t('strictNoBackspace') : 'Backspace ✓'}</span>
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
        state.currentSeed = app.engine.randomSeed();
      }
      return app.engine.generateFlowText(count, {
        tier: state.wordTier,
        punctuation: state.punctuation,
        numbers: state.numbers,
        seed: state.currentSeed
      });
    }

    if (state.mode === 'smart') {
      const res = app.engine.generateSmartCoachText(state.smartWords);
      state.smartTargets = res.targets;
      state.smartColdStart = res.coldStart;
      return res.text;
    }

    if (state.mode === 'story') {
      const st = app.data.STORIES[state.storyIndex % app.data.STORIES.length];
      state.currentStory = st;
      state.currentPassageTitle = st.title;
      state.currentPassageTag = st.category;
      return st.text;
    }

    if (state.mode === 'exam') {
      if (state.examSub === 'govt') {
        const passageCount = state.examTime >= 900 ? 20 : state.examTime >= 600 ? 14 : state.examTime >= 300 ? 8 : 3;
        const exam = app.engine.buildShuffledGovtExam(passageCount);
        state.currentPassageTitle = exam.title;
        state.currentPassageTag = t('examSubGovt');
        return exam.text;
      }
      const list = app.data.EXAM_PASSAGES[state.examSub] || [];
      const item = list[state.examIndex % list.length];
      if (state.examSub === 'biz' && app.passages && app.passages.materializeBizPassage) {
        const dyn = app.passages.materializeBizPassage(item);
        state.currentPassageTitle = dyn.title;
        state.currentPassageTag = t('examSubBiz');
        return dyn.text;
      }
      state.currentPassageTitle = item.title;
      state.currentPassageTag = state.examSub.toUpperCase();
      return item.text;
    }

    if (state.mode === 'custom') {
      state.currentPassageTitle = t('customTitle');
      state.currentPassageTag = t('navCustom');
      return state.customText;
    }

    return app.engine.generateFlowText(30, {});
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

    state.session = app.engine.createSession({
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
      $('passageTitleText').textContent = state.mode === 'custom' ? t('customTitle') : state.currentPassageTitle;
      $('passageTag').textContent = state.mode === 'custom' ? t('navCustom') :
        state.mode === 'exam' ? t({govt:'examSubGovt',biz:'examSubBiz',code:'examSubCode'}[state.examSub]) :
        state.currentPassageTag;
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
    const profile = app.storage.getProfile();
    if (!isKeyboardVisible(profile.settings)) return;
    const nextChar = state.session && !state.session.finished
      ? state.session.chars[state.session.cursor]
      : '';
    $('kbModeLabel').textContent = app.i18n.t('keyboardLegendTitle');
    app.charts.renderKeyboard($('keyboardContainer'), 'guide', null, nextChar);
  }

  function updateHUD(reset) {
    const s = state.session;
    const isExam = state.mode === 'exam';
    $('hudKdphWrap').style.display = isExam ? 'flex' : 'none';

    if (reset || !s || !s.started) {
      $('hudPrimary').classList.toggle('word-progress', !isTimedMode());
      if (isTimedMode()) {
        const lim = getTimeLimitSec();
        $('hudPrimary').textContent = lim >= 60 ? `${Math.floor(lim / 60)}:${String(lim % 60).padStart(2, '0')}` : `${lim}s`;
        $('hudPrimaryLbl').textContent = app.i18n.t('timeLabel');
      } else {
        $('hudPrimary').textContent = `0/${s ? s.chars.length : 0}`;
        $('hudPrimaryLbl').textContent = app.i18n.t('wordsLabel');
      }
      $('hudWpm').textContent = '0';
      $('hudAcc').textContent = '100%';
      $('hudKdph').textContent = '0';
      $('comboVal').textContent = '0';
      $('comboBadge').classList.add('hidden');
      $('comboBadge').classList.remove('hot', 'flow-state');
      $('raceFill').style.width = '0%';
      const ghostMode = app.storage.getProfile().settings.ghost;
      $('raceGhost').classList.toggle('hidden', ghostMode === 'off');
      $('raceGhost').style.left = '0%';
      return;
    }

    const now = performance.now();
    const m = app.engine.calcMetrics(s, now);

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
    badge.classList.toggle('hidden', m.combo < 15);
    badge.classList.toggle('hot', m.combo >= 15 && m.combo < 40);
    badge.classList.toggle('flow-state', m.combo >= 40);
    $('arenaCard').classList.toggle('flow-glow', m.combo >= 40);

    // Progress track & Ghost update
    const profile = app.storage.getProfile();
    const ghostWpm = (state.challengeActive && state.mode === 'flow')
      ? state.challengeTargetWpm
      : app.engine.getGhostTargetWpm(profile.settings.ghost, profile);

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
      const gIdx = app.engine.getGhostIndex(s, ghostWpm, now);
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
        app.engine.sampleTimeline(s, now);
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
    app.engine.sampleTimeline(s, s.endTime || performance.now());
    const m = app.engine.calcMetrics(s, s.endTime || performance.now());

    const mistakes = app.engine.analyzeMistakes(s);
    const profile = app.storage.getProfile();
    const ghostWpm = (state.challengeActive && state.mode === 'flow')
      ? state.challengeTargetWpm
      : app.engine.getGhostTargetWpm(profile.settings.ghost, profile);
    const beatGhost = ghostWpm > 0 && m.wpm > ghostWpm && m.acc >= 90;
    const sscPassed = state.mode === 'exam' && state.examSub === 'govt' && m.wpm >= 35 && mistakes.officialErrorPct <= 5;
    state.lastRunMetrics = m;

    // Save to offline profile
    const { isNewPB, newlyUnlocked } = app.storage.recordRun({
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
      app.audio.playMilestone();
    }

    updateTopBarStats();
    state.result = [m, isNewPB, { beatGhost, ghostWpm, newlyUnlocked, mistakes }];
    const wasTyping = document.activeElement === $('hiddenInput');
    renderResults(...state.result);
    if (wasTyping) $('resultsPanel').focus({ preventScroll: true });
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
    $('resKdphBox').classList.toggle('hidden', state.mode !== 'exam');
    $('resCombo').textContent = String(m.maxCombo);
    $('btnResNext').textContent = (state.mode === 'flow' || state.mode === 'smart')
      ? t('newTestBtn')
      : t('nextChapterBtn');

    $('resPbBadge').classList.toggle('hidden', !isNewPB);

    const ghostBadge = $('resGhostBadge');
    if (info.beatGhost) {
      ghostBadge.classList.remove('hidden');
      ghostBadge.textContent = `${t('won')} (${info.ghostWpm} WPM)`;
    } else if (state.challengeActive) {
      ghostBadge.classList.remove('hidden');
      ghostBadge.textContent = `${info.ghostWpm} WPM · ${t('restartBtn')}`;
    } else {
      ghostBadge.classList.add('hidden');
    }

    $('btnChallengeFriend').classList.toggle('hidden', state.mode !== 'flow');

    const unlockBanner = $('resUnlockBanner');
    if (info.newlyUnlocked && info.newlyUnlocked.length > 0) {
      unlockBanner.classList.remove('hidden');
      unlockBanner.innerHTML = t('achieve') + ' · ' + info.newlyUnlocked.map((a) => `<span><strong>${a.title}</strong></span>`).join(' · ');
    } else {
      unlockBanner.classList.add('hidden');
    }

    const mistakes = info.mistakes || app.engine.analyzeMistakes(state.session);
    const examBadge = $('resExamBadge');
    const examBar = $('examBreakdownBar');
    if (state.mode === 'exam' && state.examSub === 'govt') {
      const passed = m.wpm >= 35 && mistakes.officialErrorPct <= 5;
      examBadge.classList.remove('hidden', 'badge-pass', 'badge-fail');
      examBadge.classList.add(passed ? 'badge-pass' : 'badge-fail');
      examBadge.textContent = passed ? `✓ ${app.i18n.t('examPass')}` : `✕ ${app.i18n.t('examFail')}`;
      examBar.classList.remove('hidden');
      examBar.innerHTML = `
        <span><strong>SSC / CPCT</strong></span>
        <span>${t('full')} <strong style="color:var(--bad);">${mistakes.fullMistakes}</strong></span>
        <span>${t('half')} <strong style="color:var(--accent);">${mistakes.halfMistakes}</strong></span>
        <span>${t('errors')} <strong style="color:${mistakes.officialErrorPct <= 5 ? 'var(--good)' : 'var(--bad)'};">${mistakes.officialErrorPct}%</strong> (≤5%)</span>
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
        `<span class="diff-pill ${d.kind}" title="${d.kind === 'half' ? t('half') : t('full')}"><span class="exp">${esc(d.expected)}</span><span>→</span><span class="typ">${esc(d.typed)}</span></span>`
      ).join('');
    } else {
      diffCard.classList.add('hidden');
    }

    // Speed & Error Sparkline
    app.charts.renderRunChart($('resChartBox'), state.session.timeline);

    // Smart Coach Diagnosis
    const weak = app.storage.getWeaknesses(state.session.keyStats, state.session.bigramStats);
    const coachBody = $('coachBody');
    if (weak.weakKeys.length === 0 && weak.weakBigrams.length === 0) {
      coachBody.innerHTML = `<p>${app.i18n.t('coachGreatJob')}</p>`;
    } else {
      const kChips = weak.weakKeys.map((k) =>
        `<span class="weak-chip">${k.key.toUpperCase()} (${k.avgMs}ms · ${k.acc}%)</span>`
      ).join('');
      const bChips = weak.weakBigrams.map((b) =>
        `<span class="weak-chip">${b.bigram} (${b.avgMs}ms)</span>`
      ).join('');
      coachBody.innerHTML = `
        ${kChips ? `<div style="margin-bottom:8px;"><div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">${app.i18n.t('weakKeysLabel')}</div><div class="weak-list">${kChips}</div></div>` : ''}
        ${bChips ? `<div><div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">${app.i18n.t('weakBigramsLabel')}</div><div class="weak-list">${bChips}</div></div>` : ''}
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
    const profile = app.storage.getProfile();
    if (isKeyboardVisible(profile.settings)) {
      $('kbModeLabel').textContent = app.i18n.t('heatmapTitle');
      app.charts.renderKeyboard($('keyboardContainer'), 'heatmap', state.session.keyStats, '');
    }
  }

  function handleKeyDown(e) {
    // IMEs may report 229 on the keystroke before compositionstart or after compositionend.
    if (e.defaultPrevented || e.isComposing || state.composing || e.keyCode === 229 || $('appGuide').open) return;
    const modal = document.querySelector('.modal-backdrop:not(.hidden)');
    if (modal) {
      if (e.key === 'Escape') closePanel(modal);
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const typing = e.target === $('hiddenInput') && document.activeElement === e.target;
    const inEditable = !!(e.target && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/i.test(e.target.tagName)));
    if (e.key === '?' && !typing && !inEditable && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      $('appHelp').click();
      return;
    }
    if (e.key === 'Escape' && (typing || $('resultsPanel').contains(e.target))) {
      e.preventDefault();
      startNewRun(false);
      return;
    }
    // Tab and Enter use the native focus order and the same buttons as a pointer.
    if (!typing || !state.session || state.session.finished) return;

    if (e.key === ' ' || e.key === 'Backspace' || e.key.length === 1) {
      e.preventDefault();
    } else {
      return;
    }

    const now = performance.now();
    const res = app.engine.handleKeyInput(state.session, e.key, now);

    if (res.type === 'ignored' || res.type === 'blocked') {
      if (res.type === 'blocked') app.audio.playKey(false, true);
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
      app.audio.playKey(false, false);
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
      app.audio.playKey(e.key === ' ', res.type === 'wrong');
    }

    scrollStreamToCursor();
    updateHUD(false);
    updateKeyboardGuide();

    if (res.completed) {
      finishRun();
    }
  }

  function focusTypingInput() {
    $('hiddenInput').focus({ preventScroll: true });
  }

  function achievementHint(a) {
    if (app.i18n.getLang() === 'en') return a.desc;
    const labels = {
      'first-run': t('runs')+' ≥1', 'perfect-acc': t('accuracy')+' 100% · '+t('wordsLabel')+' ≥8',
      'flow-50': t('combo')+' ≥50', 'ghost-slayer': t('ghostLabel')+' · '+t('won')+' ≥90%',
      'ssc-ready': 'SSC/CPCT · '+t('examPass'), 'story-5': t('navStory')+' ×5',
      'smart-3': t('navSmart')+' ×3', 'code-ninja': t('examSubCode')+' ×3',
      'streak-7': t('streakLabel')+' ≥7'
    };
    if (a.id.startsWith('speed-')) return '≥'+a.id.slice(6)+' WPM · '+t('accuracy')+' ≥90%';
    return labels[a.id] || a.desc;
  }

  function openGrowthModal() {
    const profile = app.storage.getProfile();
    updateTopBarStats();
    $('gBestWpm').textContent = String(profile.stats.bestWpm);
    $('gAvgWpm').textContent = String(app.storage.getRecentAvgWpm());
    $('gTotalWords').textContent = profile.stats.totalWords.toLocaleString();
    $('gStreak').textContent = `${app.storage.getStreakDays()}d`;

    const quests = app.storage.getQuestsList();
    const checkSvg = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="var(--good)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
    const pendingSvg = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg>';
    $('questList').innerHTML = quests.map((q) => {
      const pct = Math.round((q.current / q.target) * 100);
      return `
        <div class="quest-item ${q.done ? 'done' : ''}">
          <div class="quest-top">
            <span style="display:inline-flex; align-items:center; gap:6px;">${q.done ? checkSvg : pendingSvg} ${q.title}</span>
            <span style="font-family:var(--font-mono); color:var(--accent-ink);">${q.current}/${q.target}</span>
          </div>
          <div class="quest-bar"><div class="quest-fill" style="width:${pct}%;"></div></div>
        </div>
      `;
    }).join('');

    app.charts.renderTrendChart($('growthTrendBox'), profile.history);
    app.charts.renderKeyboard($('growthHeatmapBox'), 'heatmap', profile.keyStats, '');
    app.charts.renderStreakCalendar($('growthStreakBox'), profile.dailyActivity);

    const achs = app.storage.getAchievements();
    const unlockedCount = achs.filter((a) => a.unlocked).length;
    $('gAchCount').textContent = `${unlockedCount}/${achs.length}`;
    $('growthAchievementsBox').innerHTML = achs.map((a) => `
      <div class="ach-card ${a.unlocked ? 'unlocked' : ''}">
        <div class="ach-title">${a.title}</div>
        <div class="ach-desc">${achievementHint(a)}</div>
      </div>
    `).join('');

    showPanel('modalGrowth');
  }

  let panelOpener;
  function showPanel(id) {
    const panel = $(id);
    panelOpener = document.activeElement;
    panel.classList.remove('hidden');
    document.querySelector('.app-shell').inert = true;
    (panel.querySelector('textarea') || panel.querySelector('[data-close]')).focus();
  }

  function closePanel(panel, committed) {
    panel.classList.add('hidden');
    document.querySelector('.app-shell').inert = false;
    if (panel.id === 'modalCustom' && !committed && state.mode === 'custom' && state.prevMode && state.prevMode !== 'custom') {
      state.mode = state.prevMode;
      document.querySelectorAll('.mode-tab').forEach((b) => b.classList.toggle('active', b.getAttribute('data-mode') === state.mode));
      renderSubControls();
    }
    panelOpener?.focus({ preventScroll: true });
    panelOpener = null;
  }

  function bindEvents() {
    document.addEventListener('keydown', handleKeyDown);

    const input = $('hiddenInput');
    input.addEventListener('compositionstart', () => { state.composing = true; });
    const clearComposition = () => {
      state.composing = false;
      input.value = '';
    };
    input.addEventListener('compositionend', clearComposition);
    input.addEventListener('blur', clearComposition);
    input.addEventListener('input', e => {
      if (!state.composing && !e.isComposing) input.value = '';
    });
    $('arenaCard').addEventListener('click', e => {
      if (!e.target.closest('button')) focusTypingInput();
    });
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
      if (mode === 'custom') {
        state.prevMode = state.mode;
      }
      state.mode = mode;
      document.querySelectorAll('.mode-tab').forEach((b) => b.classList.toggle('active', b === btn));
      renderSubControls();
      if (mode === 'custom') {
        $('customTextarea').value = state.customText;
        $('customError').classList.add('hidden');
        showPanel('modalCustom');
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
        const stories = app.data.STORIES;
        const doneIds = app.storage.getProfile().completedStories || [];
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
        showPanel('modalCustom');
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
      } else if (e.target && e.target.id === 'examPicker') {
        state.examIndex = parseInt(e.target.value, 10) || 0;
        startNewRun(true);
      }
    });

    // Arena buttons
    $('btnRestart').addEventListener('click', () => startNewRun(false));
    $('btnNewText').addEventListener('click', () => {
      if (state.mode === 'story') state.storyIndex = (state.storyIndex + 1) % app.data.STORIES.length;
      if (state.mode === 'exam') state.examIndex += 1;
      renderSubControls();
      startNewRun(true);
    });

    // Results buttons
    $('btnResRetry').addEventListener('click', () => startNewRun(false));
    $('btnResNext').addEventListener('click', () => {
      if (state.mode === 'story') state.storyIndex = (state.storyIndex + 1) % app.data.STORIES.length;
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

    let toastTimer;
    function showToast(msg, duration = 1800) {
      const el = $('appToast');
      if (!el) return;
      el.textContent = msg;
      try { if (typeof el.showPopover === 'function') el.showPopover(); } catch (_) {}
      el.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        el.classList.remove('show');
        try { if (typeof el.hidePopover === 'function') el.hidePopover(); } catch (_) {}
      }, duration);
    }

    function flashCopied(btn, duration = 1800) {
      if (!btn) return;
      btn.classList.add('is-copied');
      clearTimeout(btn._copyTimer);
      btn._copyTimer = setTimeout(() => btn.classList.remove('is-copied'), duration);
    }

    function getCleanShareUrl() {
      if (location.protocol === 'http:' || location.protocol === 'https:') {
        return location.hostname === 'peterkuo.github.io'
          ? 'https://peterkuo.github.io/typing-test-en/'
          : `${location.origin}${location.pathname}`;
      }
      return 'https://peterkuo.github.io/typing-test-en/';
    }

    function copyText(text, onDone) {
      const fallback = () => {
        try {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
          document.body.append(ta);
          ta.select();
          const ok = document.execCommand && document.execCommand('copy');
          ta.remove();
          if (ok) onDone();
        } catch (_) {}
      };
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(onDone, fallback);
      } else {
        fallback();
      }
    }

    $('btnShareApp').addEventListener('click', () => {
      const shareUrl = getCleanShareUrl();
      const copyFallback = () => {
        copyText(shareUrl, () => {
          showToast(t('shareCopied'));
          flashCopied($('btnShareApp'));
        });
      };
      if (navigator.share && typeof navigator.share === 'function') {
        Promise.resolve(navigator.share({
          title: document.title,
          text: t('tagline'),
          url: shareUrl
        })).catch((err) => {
          if (err && err.name === 'AbortError') return;
          copyFallback();
        });
      } else {
        copyFallback();
      }
    });

    $('btnChallengeFriend').addEventListener('click', () => {
      const m = state.lastRunMetrics;
      if (!m || !state.currentSeed || state.mode !== 'flow') return;
      const base = getCleanShareUrl();
      const url = `${base}?list=${app.words.corpus}&wordSeed=${state.currentSeed}&words=${state.flowSub === 'words' ? state.flowWords : 0}&t=${state.flowTime}&tier=${state.wordTier}&punct=${state.punctuation ? 1 : 0}&num=${state.numbers ? 1 : 0}&target=${Math.max(15, m.wpm)}`;
      copyText(url, () => {
        showToast(t('copied'));
        flashCopied($('btnChallengeFriend'));
      });
    });

    const resultMode = () => document.querySelector('#modeTabs [data-mode="' + state.mode + '"]').textContent.trim();
    $('btnDownloadCard').addEventListener('click', () => {
      const m = state.lastRunMetrics;
      if (!m) return;
      const profile = app.storage.getProfile();
      const rank = app.data.getRank(profile.stats.bestWpm);
      app.charts.downloadResultCardPNG({
        wpm: m.wpm,
        rawWpm: m.rawWpm,
        acc: m.acc,
        consistency: m.consistency,
        kdph: m.kdph,
        mode: resultMode(),
        rankBadge: rank.badge,
        rankName: rank.name
      });
    });

    $('btnCopyRes').addEventListener('click', () => {
      const txt = `${document.title} (${resultMode()}) | ${$('resWpm').textContent} WPM | ${t("accuracy")} ${$('resAcc').textContent} | ${t("rawWpm")} ${$('resRaw').textContent} | ${t("consistency")} ${$('resCons').textContent} | KDPH ${$('resKdph').textContent}`;
      copyText(txt, () => {
        showToast(t('copied'));
        flashCopied($('btnCopyRes'));
      });
    });

    // Top bar & HUD controls
    $('langSelect').addEventListener('change', (e) => {
      app.storage.updateSettings({ lang: e.target.value });
      const url = new URL(location.href);
      if (url.searchParams.has('lang')) {
        url.searchParams.delete('lang');
        try { history.replaceState(history.state, '', url); } catch { /* restricted file URL */ }
      }
      app.i18n.setLang(app.i18n.resolve(e.target.value, ''));
      app.i18n.applyToDOM();
      renderSubControls();
      renderContextBar();
      renderPassageHeader();
      $('hudPrimaryLbl').textContent = t(isTimedMode() ? 'timeLabel' : 'wordsLabel');
      if (state.result && !$('resultsPanel').classList.contains('hidden')) renderResults(...state.result);
    });

    $('soundSelect').addEventListener('change', (e) => {
      app.storage.updateSettings({ sound: e.target.value });
      app.audio.setProfile(e.target.value);
      app.audio.playKey(false, false);
    });

    $('ghostSelect').addEventListener('change', (e) => {
      app.storage.updateSettings({ ghost: e.target.value });
      updateHUD(false);
    });

    $('btnToggleKb').addEventListener('click', () => {
      const cur = isKeyboardVisible(app.storage.getProfile().settings);
      const next = !cur;
      app.storage.updateSettings({ showKeyboard: next });
      $('btnToggleKb').classList.toggle('active', next);
      $('keyboardSection').classList.toggle('hidden', !next);
      if (next) updateKeyboardGuide();
    });

    // Modals
    $('btnGrowth').addEventListener('click', openGrowthModal);
    $('btnSettings').addEventListener('click', () => showPanel('modalSettings'));

    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => closePanel($(btn.getAttribute('data-close'))));
    });
    document.querySelectorAll('.modal-backdrop').forEach((bg) => {
      bg.addEventListener('click', (e) => {
        if (e.target === bg) closePanel(bg);
      });
    });

    // Settings choices
    $('themeGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-theme-val]');
      if (!btn) return;
      const theme = btn.getAttribute('data-theme-val');
      app.storage.updateSettings({ theme });
      applySettings(app.storage.getProfile().settings);
    });

    $('caretOptions').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-caret]');
      if (!btn) return;
      app.storage.updateSettings({ caretStyle: btn.getAttribute('data-caret') });
      applySettings(app.storage.getProfile().settings);
    });

    $('fontOptions').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-font]');
      if (!btn) return;
      app.storage.updateSettings({ fontSize: btn.getAttribute('data-font') });
      applySettings(app.storage.getProfile().settings);
    });

    // Custom text modal
    $('customTextarea').addEventListener('input', () => {
      $('customError').classList.add('hidden');
    });

    $('btnStartCustom').addEventListener('click', () => {
      const val = $('customTextarea').value.trim();
      if (val.length >= 5) {
        $('customError').classList.add('hidden');
        state.customText = val;
        state.prevMode = 'custom';
        closePanel($('modalCustom'), true);
        startNewRun(true);
      } else {
        $('customError').textContent = t('customTooShort');
        $('customError').classList.remove('hidden');
        $('customTextarea').focus();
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
      const blob = new Blob([app.storage.exportJSON()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `english-typing-test-backup-${app.storage.todayStr()}.json`;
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
          const imported = app.storage.importJSON(String(reader.result || ''));
          applySettings(imported.settings);
          updateTopBarStats();
          openGrowthModal();
        } catch (err) {
          alert(app.i18n.t('badFile'));
        }
      };
      reader.readAsText(file);
    });

    $('btnResetData').addEventListener('click', () => {
      if (confirm(app.i18n.t('confirmReset'))) {
        const fresh = app.storage.resetAll();
        applySettings(fresh.settings);
        updateTopBarStats();
        openGrowthModal();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
