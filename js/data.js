/* TypingTest Data Facade — Ranks, QWERTY Finger Map, Word Tiers & Passages */
(function (global) {
  'use strict';
  global.TypingTest = global.TypingTest || {};

  const RANKS = [
    { name: 'Novice', minWpm: 0, badge: '🌱', color: '#94a3b8' },
    { name: 'Apprentice', minWpm: 30, badge: '⚡', color: '#38bdf8' },
    { name: 'Swift', minWpm: 50, badge: '🔥', color: '#34d399' },
    { name: 'Virtuoso', minWpm: 70, badge: '💎', color: '#a78bfa' },
    { name: 'Grandmaster', minWpm: 90, badge: '👑', color: '#fbbf24' },
    { name: 'Luminary', minWpm: 110, badge: '🌟', color: '#f472b6' },
    { name: 'Legend', minWpm: 130, badge: '🚀', color: '#fb7185' }
  ];

  // QWERTY Layout with Touch-Typing Finger Zones
  const KEYBOARD_ROWS = [
    [
      { k: 'q', f: 'lp' }, { k: 'w', f: 'lr' }, { k: 'e', f: 'lm' }, { k: 'r', f: 'li' }, { k: 't', f: 'li' },
      { k: 'y', f: 'ri' }, { k: 'u', f: 'ri' }, { k: 'i', f: 'rm' }, { k: 'o', f: 'rr' }, { k: 'p', f: 'rp' }
    ],
    [
      { k: 'a', f: 'lp' }, { k: 's', f: 'lr' }, { k: 'd', f: 'lm' }, { k: 'f', f: 'li', home: true }, { k: 'g', f: 'li' },
      { k: 'h', f: 'ri' }, { k: 'j', f: 'ri', home: true }, { k: 'k', f: 'rm' }, { k: 'l', f: 'rr' }, { k: ';', f: 'rp' }
    ],
    [
      { k: 'z', f: 'lp' }, { k: 'x', f: 'lr' }, { k: 'c', f: 'lm' }, { k: 'v', f: 'li' }, { k: 'b', f: 'li' },
      { k: 'n', f: 'ri' }, { k: 'm', f: 'ri' }, { k: ',', f: 'rm' }, { k: '.', f: 'rr' }, { k: '/', f: 'rp' }
    ],
    [
      { k: ' ', label: 'SPACE', f: 'th', wide: true }
    ]
  ];

  const wordsMod = global.TypingTest.words || { ALL_WORDS: ['the', 'quick', 'brown', 'fox'], getPool: () => ['the', 'quick', 'brown', 'fox'] };
  const passMod = global.TypingTest.passages || { STORIES: [], GOVT_EXAMS: [], CODE_SNIPPETS: [], BIZ_TEMPLATES: [] };

  global.TypingTest.data = {
    COMMON_WORDS: wordsMod.getPool('standard'),
    ALL_WORDS: wordsMod.ALL_WORDS,
    getWordPool: (tier) => wordsMod.getPool(tier),
    STORIES: passMod.STORIES,
    EXAM_PASSAGES: {
      govt: passMod.GOVT_EXAMS,
      code: passMod.CODE_SNIPPETS,
      biz: passMod.BIZ_TEMPLATES
    },
    RANKS,
    KEYBOARD_ROWS,
    getRank(wpm) {
      let current = RANKS[0];
      for (const r of RANKS) {
        if (wpm >= r.minWpm) current = r;
      }
      return current;
    }
  };
})(window);
