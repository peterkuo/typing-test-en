# English Typing Test Technical & Product Specification (`SPEC.md`)

> **Version**: 2.0 Roadmap Specification  
> **Live URL**: https://peterkuo.github.io/typing-test-en/
> **Repository**: https://github.com/peterkuo/typing-test-en
> **Architecture Constraint**: 100% Pure Static, Zero Build Step, Zero External Runtime Dependencies, `file://` Native Compatible.

---

## 1. Completed Foundation (v1.0 – v1.3)

| Layer | Implementation | Files |
| :--- | :--- | :--- |
| **Core Typing Engine** | Zero-latency character state machine, WPM / Raw WPM / Accuracy / Consistency / KDPH, per-key & per-bigram latency telemetry, Ghost cursor, Strict No-Backspace | `js/engine.js` |
| **Massive Offline Corpus** | 9,300 cleaned English frequency words (Google Books Ngram (CC BY 3.0), see THIRD_PARTY.txt) in 4 tiers (`Top 250`, `Top 1.5k`, `Top 5k`, `All 9.3k`); 30 original Story & Knowledge passages including eight set in Taiwan; 20 mock exam passages (1,200+ unique words, non-repeating shuffle); 14 Code snippets; 10 Dynamic Procedural BPO templates | `js/words.js`, `js/passages.js`, `js/data.js` |
| **Adaptive Coaching** | Real-word Smart Weakness Coach searching 5,000-word pool; Post-run diagnosis + 1-click drill | `js/engine.js`, `js/storage.js` |
| **Web Audio Synth** | Real-time synthesized Thocky / Creamy / Clicky / Typewriter sounds & milestone chime (0 audio files) | `js/audio.js` |
| **Visual Analytics & Persistence** | SVG WPM/Error sparkline, 30-run trend chart, 30-day streak calendar, QWERTY finger guide & heatmap, daily quests, rank ladder, JSON backup/restore | `js/charts.js`, `js/storage.js` |
| **Global i18n (10 Languages)** | EN, 繁體中文, 简体中文, हिन्दी, ES, PT, ID, JA, KO, FR + browser auto-detect | `js/i18n.js` |
| **SEO & Analytics** | Canonical, OG/Twitter cards, `og-image.svg`, `favicon.svg`, JSON-LD (`WebApplication` + `FAQPage`), `robots.txt`, `sitemap.xml`, HTTPS-only cookieless GoatCounter (`taione.goatcounter.com`) | `index.html`, `robots.txt`, `sitemap.xml` |

---

## 2. Ordered Implementation Roadmap (v2.0 — Zero-Rework Sequence)

Each phase builds cleanly on prior layers without refactoring earlier modules. Every phase must pass automated verification before being committed to Git.

### Phase 1: Installable Offline PWA (`manifest.webmanifest` + `sw.js`)
- **Goal**: Allow online visitors on GitHub Pages to install English Typing Test as a native desktop/mobile app that works 100% offline with zero manual ZIP download.
- **Spec**:
  - Add `manifest.webmanifest` referencing `favicon.svg` (`any`), `display: standalone`, theme/background `#0c0f17`.
  - Add `sw.js` pre-caching all local HTML, CSS, SVG, and JS assets with cache-first + background refresh and versioned cache cleanup.
  - Register `sw.js` in `index.html` **strictly** when `location.protocol === 'https:'` or `localhost` (never on `file://`).
- **Acceptance**: Manifest JSON valid; every local script/CSS/SVG in `index.html` is listed in `sw.js` `PRECACHE_ASSETS`; `sw.js` passes syntax check.

### Phase 2: Blind Zen Mode, Official SSC/CPCT Mistake Breakdown & Word Diff Review
- **Goal**: Deepen value for both high-speed enthusiasts (Blind Zen) and competitive exam candidates (official Full vs Half Mistakes + Error %).
- **Spec**:
  - **Blind Zen Toggle**: Available in Flow & Smart Coach. Adds `.blind-mode` to `#typingStream` so typed characters show uniform neutral color without red error distraction during typing; full accuracy & diff revealed on completion.
  - **Word-Level Diff & SSC/CPCT Error Breakdown** (`js/engine.js`):
    - Compare expected words vs typed words.
    - **Full Mistake**: Wrong spelling (>1 char or letter mismatch), skipped/extra word.
    - **Half Mistake**: Case-only difference (`Apple` vs `apple`) or trailing punctuation mismatch only.
    - **Official Error %**: `((fullMistakes + halfMistakes * 0.5) / totalTypedWords) * 100`.
    - Display Full Mistakes, Half Mistakes, and Official Error % in Exam Results; show a clean **Mistyped Words Review** strip (`expected → typed`) across all modes when mistakes occur.
- **Acceptance**: Unit tests confirm Full/Half mistake classification, Error % formula, Blind Zen toggle, and DOM ID integrity.

### Phase 3: Gamified Retention & Viral Sharing — Achievements, Ghost Victory & PNG Result Card
- **Goal**: Maximize long-term engagement and organic word-of-mouth sharing (Reddit, WhatsApp, Telegram exam groups, X/Discord).
- **Spec**:
  - **Ghost Slayer Detection**: Detect when user finishes ahead of active Ghost Pacer (`wpm > ghostWpm && acc >= 90`) and display a celebratory `👻 BEAT GHOST` badge on Results.
  - **12 Offline Achievements (`js/storage.js`)**: Automatically unlocked & persisted in `localStorage` (e.g., *First Steps*, *Perfectionist 100%*, *Flow Master 50+ Combo*, *Speedster 80+ WPM*, *Centurion 100+ WPM*, *Ghost Slayer*, *SSC Exam Ready*, *Story Scholar (5 Stories)*, *Weakness Crusher (3 Smart Drills)*, *Code Ninja*, *7-Day Streak*, *10,000 Words Club*), displayed cleanly inside the Growth modal.
  - **1-Click Shareable PNG Result Card (`js/charts.js`)**: Pure HTML5 `<canvas>` generator (1200×630) rendering themed gradient card with WPM, Accuracy, KDPH, Consistency, Rank badge, mode label, and `peterkuo.github.io/typing-test-en` URL, downloadable with 1 click (`Download PNG Card`).
- **Acceptance**: Unit tests verify Ghost Victory detection, achievement unlocking & persistence, and Canvas/DOM bindings.

### Phase 4: Serverless Seeded Friend Challenge (`?list=books-1&wordSeed=...&target=...`)
- **Goal**: Enable head-to-head racing with friends or classrooms on the **exact same word sequence** against the challenger's Ghost — 100% pure static with zero backend!
- **Spec**:
  - Deterministic PRNG (`mulberry32`) in `js/engine.js` so `generateFlowText(count, { tier, punctuation, numbers, seed })` produces the exact same text for any given integer seed.
  - Results screen includes a **"⚔️ Challenge Friend"** button that copies a URL like `?list=books-1&wordSeed=48291&mode=flow&t=30&tier=standard&target=78`.
  - On page load, if `?list=books-1&wordSeed=` is present, English Typing Test automatically configures the matching mode/time/tier, sets the Ghost Pacer to `target` WPM (Friend's Ghost), displays a live **"⚔️ Friend Challenge: Beat 78 WPM!"** banner, and reports **Victory / Defeat** at the end!
- **Acceptance**: Unit tests verify deterministic PRNG produces byte-identical word sequences for identical seeds and different sequences for different seeds; URL parser handles all query params cleanly; full regression suite passes.
