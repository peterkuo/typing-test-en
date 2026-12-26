/* TypingTest Offline Storage, Telemetry, Streaks, Daily Quests & JSON Backup */
(function (global) {
  'use strict';
  global.TypingTest = global.TypingTest || {};

  // Keep the original storage key so upgrades retain settings, progress and achievements.
  const STORAGE_KEY = 'keyflow_profile_v1';

  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  const SCHEMA_VERSION = 1;

  function isPlainObject(v) {
    return !!v && typeof v === 'object' && !Array.isArray(v);
  }

  function createDefaultProfile() {
    return {
      version: 1,
      schemaVersion: SCHEMA_VERSION,
      settings: {
        theme: 'obsidian',
        lang: 'auto',
        sound: 'thocky',
        ghost: 'pb',
        showKeyboard: null,
        caretStyle: 'line',
        fontSize: 'md'
      },
      stats: {
        bestWpm: 0,
        totalRuns: 0,
        totalWords: 0,
        totalChars: 0,
        totalTimeSec: 0,
        bestCombo: 0,
        ghostWins: 0,
        smartDrills: 0,
        codeRuns: 0,
        sscPassed: false
      },
      achievements: [],
      // { 'a': { hits, errors, totalMs } }
      keyStats: {},
      // { 'th': { hits, errors, totalMs } }
      bigramStats: {},
      // Last 60 runs: { ts, mode, wpm, rawWpm, acc, consistency, kdph, words, duration }
      history: [],
      // Daily activity counts: { '2026-12-16': { runs: 3, words: 180 } }
      dailyActivity: {},
      // Daily quests state keyed by date
      quests: {
        date: todayStr(),
        runs95Acc: 0,
        wordsToday: 0,
        weaknessDrills: 0,
        storiesDone: 0
      },
      completedStories: []
    };
  }

  function normalizeProfile(parsed) {
    const base = createDefaultProfile();
    if (!isPlainObject(parsed)) return base;
    const merged = Object.assign({}, base, parsed);
    merged.version = 1;
    merged.schemaVersion = SCHEMA_VERSION;
    merged.settings = Object.assign({}, base.settings, isPlainObject(parsed.settings) ? parsed.settings : {});
    merged.stats = Object.assign({}, base.stats, isPlainObject(parsed.stats) ? parsed.stats : {});
    merged.achievements = Array.isArray(parsed.achievements) ? parsed.achievements.filter((id) => typeof id === 'string') : [];
    merged.keyStats = isPlainObject(parsed.keyStats) ? parsed.keyStats : {};
    merged.bigramStats = isPlainObject(parsed.bigramStats) ? parsed.bigramStats : {};
    merged.history = Array.isArray(parsed.history) ? parsed.history.filter(isPlainObject) : [];
    merged.dailyActivity = isPlainObject(parsed.dailyActivity) ? parsed.dailyActivity : {};
    merged.completedStories = Array.isArray(parsed.completedStories) ? parsed.completedStories.filter((id) => typeof id === 'string') : [];
    // Reset daily quests if new day or malformed
    const today = todayStr();
    if (!isPlainObject(parsed.quests) || parsed.quests.date !== today) {
      merged.quests = {
        date: today,
        runs95Acc: 0,
        wordsToday: 0,
        weaknessDrills: 0,
        storiesDone: 0
      };
    } else {
      merged.quests = {
        date: today,
        runs95Acc: Number(parsed.quests.runs95Acc) || 0,
        wordsToday: Number(parsed.quests.wordsToday) || 0,
        weaknessDrills: Number(parsed.quests.weaknessDrills) || 0,
        storiesDone: Number(parsed.quests.storiesDone) || 0
      };
    }
    return merged;
  }

  function loadProfile() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultProfile();
      return normalizeProfile(JSON.parse(raw));
    } catch (e) {
      return createDefaultProfile();
    }
  }

  let profile = loadProfile();

  function saveProfile() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch (e) {
      // Storage quota fallback: trim history
      if (profile.history.length > 30) {
        profile.history = profile.history.slice(-30);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
        } catch (_) {}
      }
    }
  }

  function recordRun(run) {
    const today = todayStr();
    if (!profile.quests || profile.quests.date !== today) {
      profile.quests = { date: today, runs95Acc: 0, wordsToday: 0, weaknessDrills: 0, storiesDone: 0 };
    }

    const isNewPB = run.wpm > profile.stats.bestWpm && run.acc >= 85;
    if (isNewPB) profile.stats.bestWpm = run.wpm;
    profile.stats.totalRuns += 1;
    profile.stats.totalWords += run.words;
    profile.stats.totalChars += run.chars;
    profile.stats.totalTimeSec += Math.round(run.durationSec);
    if (run.maxCombo > profile.stats.bestCombo) {
      profile.stats.bestCombo = run.maxCombo;
    }
    if (run.beatGhost) profile.stats.ghostWins = (profile.stats.ghostWins || 0) + 1;
    if (run.mode === 'smart') profile.stats.smartDrills = (profile.stats.smartDrills || 0) + 1;
    if (run.isCode) profile.stats.codeRuns = (profile.stats.codeRuns || 0) + 1;
    if (run.sscPassed) profile.stats.sscPassed = true;

    // Merge per-key stats
    Object.keys(run.keyStats || {}).forEach((k) => {
      if (!profile.keyStats[k]) profile.keyStats[k] = { hits: 0, errors: 0, totalMs: 0 };
      profile.keyStats[k].hits += run.keyStats[k].hits;
      profile.keyStats[k].errors += run.keyStats[k].errors;
      profile.keyStats[k].totalMs += run.keyStats[k].totalMs;
    });

    // Merge per-bigram stats
    Object.keys(run.bigramStats || {}).forEach((bg) => {
      if (!profile.bigramStats[bg]) profile.bigramStats[bg] = { hits: 0, errors: 0, totalMs: 0 };
      profile.bigramStats[bg].hits += run.bigramStats[bg].hits;
      profile.bigramStats[bg].errors += run.bigramStats[bg].errors;
      profile.bigramStats[bg].totalMs += run.bigramStats[bg].totalMs;
    });

    // History
    profile.history.push({
      ts: Date.now(),
      mode: run.mode,
      wpm: run.wpm,
      rawWpm: run.rawWpm,
      acc: run.acc,
      consistency: run.consistency,
      kdph: run.kdph,
      words: run.words,
      duration: Math.round(run.durationSec)
    });
    if (profile.history.length > 60) {
      profile.history = profile.history.slice(-60);
    }

    // Daily activity
    if (!profile.dailyActivity[today]) {
      profile.dailyActivity[today] = { runs: 0, words: 0 };
    }
    profile.dailyActivity[today].runs += 1;
    profile.dailyActivity[today].words += run.words;

    // Daily quests progress
    profile.quests.wordsToday += run.words;
    if (run.acc >= 95) profile.quests.runs95Acc += 1;
    if (run.mode === 'smart') profile.quests.weaknessDrills += 1;
    if (run.mode === 'story') {
      profile.quests.storiesDone += 1;
      if (run.storyId && !profile.completedStories.includes(run.storyId)) {
        profile.completedStories.push(run.storyId);
      }
    }

    // Evaluate 12 offline achievements
    if (!Array.isArray(profile.achievements)) profile.achievements = [];
    const streakNow = getStreakDays();
    const newlyUnlocked = [];
    ACHIEVEMENTS.forEach((a) => {
      if (!profile.achievements.includes(a.id) && a.check(profile, run, streakNow)) {
        profile.achievements.push(a.id);
        newlyUnlocked.push(a);
      }
    });

    saveProfile();
    return { isNewPB, newlyUnlocked };
  }

  const ACHIEVEMENTS = [
    { id: 'first-run', icon: '🌱', title: 'First Keystrokes', desc: 'Complete your first run', check: (p) => p.stats.totalRuns >= 1 },
    { id: 'perfect-acc', icon: '🎯', title: 'Perfectionist', desc: 'Finish a run with 100% accuracy', check: (p, r) => r && r.acc === 100 && r.words >= 8 },
    { id: 'flow-50', icon: '⚡', title: 'Flow Master', desc: 'Reach a 50+ keystroke combo', check: (p) => p.stats.bestCombo >= 50 },
    { id: 'speed-60', icon: '🔥', title: 'Swift Fingers', desc: 'Hit 60+ WPM (≥90% acc)', check: (p, r) => p.stats.bestWpm >= 60 || (r && r.wpm >= 60 && r.acc >= 90) },
    { id: 'speed-80', icon: '💎', title: 'Speedster', desc: 'Hit 80+ WPM (≥90% acc)', check: (p, r) => p.stats.bestWpm >= 80 || (r && r.wpm >= 80 && r.acc >= 90) },
    { id: 'speed-100', icon: '👑', title: 'Centurion', desc: 'Break 100+ WPM (≥90% acc)', check: (p, r) => p.stats.bestWpm >= 100 || (r && r.wpm >= 100 && r.acc >= 90) },
    { id: 'ghost-slayer', icon: '👻', title: 'Ghost Slayer', desc: 'Beat a Ghost Pacer with ≥90% acc', check: (p) => (p.stats.ghostWins || 0) >= 1 },
    { id: 'ssc-ready', icon: '🏛️', title: 'Exam Ready', desc: 'Pass an SSC/CPCT Govt Exam run', check: (p) => !!p.stats.sscPassed },
    { id: 'story-5', icon: '📖', title: 'Story Scholar', desc: 'Complete 5 Story & Knowledge passages', check: (p) => (p.completedStories || []).length >= 5 },
    { id: 'smart-3', icon: '🧠', title: 'Weakness Crusher', desc: 'Finish 3 Smart Coach drills', check: (p) => (p.stats.smartDrills || 0) >= 3 },
    { id: 'code-ninja', icon: '💻', title: 'Code Ninja', desc: 'Complete 3 Code (Dev) snippets', check: (p) => (p.stats.codeRuns || 0) >= 3 },
    { id: 'streak-7', icon: '🗓️', title: '7-Day Unstoppable', desc: 'Maintain a 7-day typing streak', check: (p, r, s) => s >= 7 }
  ];

  function getAchievements() {
    const unlocked = profile.achievements || [];
    return ACHIEVEMENTS.map((a) => ({
      id: a.id,
      icon: a.icon,
      title: a.title,
      desc: a.desc,
      unlocked: unlocked.includes(a.id)
    }));
  }

  function getStreakDays() {
    let streak = 0;
    const d = new Date();
    for (let i = 0; i < 365; i++) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const key = `${y}-${m}-${day}`;
      if (profile.dailyActivity[key] && profile.dailyActivity[key].runs > 0) {
        streak += 1;
      } else if (i > 0) {
        break;
      }
      d.setDate(d.getDate() - 1);
    }
    return streak;
  }

  function getRecentAvgWpm() {
    if (!profile.history.length) return 0;
    const recent = profile.history.slice(-10);
    const sum = recent.reduce((acc, r) => acc + r.wpm, 0);
    return Math.round(sum / recent.length);
  }

  // Compute weakest keys & bigrams from lifetime or single-run telemetry
  function getWeaknesses(keyStatsObj, bigramStatsObj) {
    const ks = keyStatsObj || profile.keyStats;
    const bs = bigramStatsObj || profile.bigramStats;

    const scoredKeys = [];
    Object.keys(ks).forEach((k) => {
      if (!/^[a-z]$/.test(k)) return;
      const st = ks[k];
      if (st.hits < 2) return;
      const avgMs = st.totalMs / st.hits;
      const errRate = st.errors / st.hits;
      // Composite weakness score: error rate weighted heavily + slowness
      const score = errRate * 400 + Math.max(0, avgMs - 110);
      scoredKeys.push({
        key: k,
        avgMs: Math.round(avgMs),
        acc: Math.round((1 - errRate) * 100),
        hits: st.hits,
        errors: st.errors,
        score
      });
    });
    scoredKeys.sort((a, b) => b.score - a.score);

    const scoredBigrams = [];
    Object.keys(bs).forEach((bg) => {
      if (!/^[a-z]{2}$/.test(bg)) return;
      const st = bs[bg];
      if (st.hits < 2) return;
      const avgMs = st.totalMs / st.hits;
      const errRate = st.errors / st.hits;
      const score = errRate * 450 + Math.max(0, avgMs - 130);
      scoredBigrams.push({
        bigram: bg,
        avgMs: Math.round(avgMs),
        acc: Math.round((1 - errRate) * 100),
        score
      });
    });
    scoredBigrams.sort((a, b) => b.score - a.score);

    return {
      weakKeys: scoredKeys.filter((x) => x.score > 35).slice(0, 5),
      weakBigrams: scoredBigrams.filter((x) => x.score > 45).slice(0, 4)
    };
  }

  function getQuestsList() {
    const q = profile.quests;
    const t = (k, fallback) => (global.TypingTest.i18n ? global.TypingTest.i18n.t(k) : fallback);
    return [
      {
        id: 'q-acc',
        title: t('questAcc', 'Precision Flow: Complete 3 runs with ≥95% accuracy'),
        current: Math.min(q.runs95Acc, 3),
        target: 3,
        done: q.runs95Acc >= 3
      },
      {
        id: 'q-words',
        title: t('questWords', 'Daily Endurance: Type 200 words today'),
        current: Math.min(q.wordsToday, 200),
        target: 200,
        done: q.wordsToday >= 200
      },
      {
        id: 'q-smart',
        title: t('questSmart', 'Smart Coach: Complete 1 Weakness Drill'),
        current: Math.min(q.weaknessDrills, 1),
        target: 1,
        done: q.weaknessDrills >= 1
      },
      {
        id: 'q-story',
        title: t('questStory', 'Learn & Type: Finish 1 Story & Knowledge passage'),
        current: Math.min(q.storiesDone, 1),
        target: 1,
        done: q.storiesDone >= 1
      }
    ];
  }

  function exportJSON() {
    return JSON.stringify(profile, null, 2);
  }

  function importJSON(str) {
    let parsed;
    try {
      parsed = JSON.parse(str);
    } catch (_) {
      throw new Error('Invalid typing backup file');
    }
    if (!parsed || typeof parsed !== 'object' || !parsed.stats) {
      throw new Error('Invalid typing backup file');
    }
    profile = normalizeProfile(parsed);
    saveProfile();
    return profile;
  }

  function resetSettings() {
    profile.settings = createDefaultProfile().settings;
    saveProfile();
    return profile;
  }

  function resetAll() {
    profile = createDefaultProfile();
    saveProfile();
    return profile;
  }

  global.TypingTest.storage = {
    getProfile: () => profile,
    updateSettings(patch) {
      if (isPlainObject(patch)) Object.assign(profile.settings, patch);
      saveProfile();
    },
    recordRun,
    getStreakDays,
    getRecentAvgWpm,
    getWeaknesses,
    getQuestsList,
    getAchievements,
    exportJSON,
    importJSON,
    resetSettings,
    resetAll,
    todayStr
  };
})(window);
