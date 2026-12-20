# KeyFlow — Free Offline-First English Typing Speed Test & Smart Coach

[Browse all apps](https://peterkuo.github.io/webApps/)

Browser tabs check for a newer release each time you open or reload the page. Installed apps keep a separate cached version. Use **? → Check for updates and install** inside the installed app to upgrade it. The new version takes effect on the next launch. Clearing site data removes the installed copy.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Play_Now-f59e0b?style=for-the-badge)](https://peterkuo.github.io/typingTestEng/)
[![100% Offline](https://img.shields.io/badge/100%25_Offline-Zero_Dependencies-34d399?style=for-the-badge)](#quick-start-online-or-100-offline)
[![10 Languages](https://img.shields.io/badge/UI_Languages-10_Global-38bdf8?style=for-the-badge)](#10-global-ui-languages)
[![Zero Ads](https://img.shields.io/badge/Ads-Zero-a78bfa?style=for-the-badge)](#why-keyflow)

> **Master English typing speed, rhythm, and real-world fluency — online or 100% offline.**
> Built to be the world's most enjoyable, growth-driven typing speed test for students, developers, BPO professionals, and competitive exam candidates (SSC CGL / CHSL / CPCT).

### 🚀 **[Launch KeyFlow Online (GitHub Pages)](https://peterkuo.github.io/typingTestEng/)**

---

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/typingTestEng/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Quick Start (Online or 100% Offline)

- **Play Online**: Open **[https://peterkuo.github.io/typingTestEng/](https://peterkuo.github.io/typingTestEng/)** — instant start, no login, no ads.
- **Use 100% Offline (Download & Double-Click)**:
  1. Click **Code → Download ZIP** (or `git clone https://github.com/peterkuo/typingTestEng.git`).
  2. Unzip and double-click **`index.html`** in Chrome, Edge, Firefox, or Safari.
  3. Zero Node.js, zero build step, zero internet, zero CORS issues (`file://` native).

---

## Why KeyFlow?

| Feature | What It Does | Why You'll Love It |
| :--- | :--- | :--- |
| **🧠 Smart Weakness Coach** | Tracks per-key latency (ms) and bigram accuracy, then builds real-word drills from a **5,000-word frequency pool** targeting your exact weak keys. | Real English words (not Keybr gibberish) so you build speed *and* natural rhythm. |
| **📚 9,300+ Tiered Word Corpus** | Authentic Google Trillion Word frequency wordlist (MIT-licensed, cleaned) split into **Top 250 / Top 1.5k / Top 5k / All 9.3k**. | Scales from beginner muscle memory to infinite non-repetitive mastery. |
| **📖 30 Story & Knowledge Passages** | 30 curated passages on science, history, psychology, economics, tech craft, and workplace idioms — with a **Takeaway & Vocab Card** and unread-first tracking. | Never boring. Improve your English vocabulary and learn fascinating facts while typing. |
| **🏛️ Exam & Pro Simulator** | **20 shuffled Govt Exam passages (1,146+ unique words)** for zero-repeat 15-min SSC/CPCT tests with **KDPH** & **No-Backspace**; **14 Code snippets** (JS/TS/Py/SQL/CSS/Go/Rust/Bash); **10 Dynamic BPO templates** with randomized IDs, dates, names & amounts every run. | Exam-grade accuracy and zero memorization without ad-cluttered legacy websites. |
| **👻 Offline Ghost Race & ⚔️ Friend Challenge** | Race your **Personal Best** or AI Pacers (35–115 WPM), or click **Challenge Friend** to generate a deterministic **Seeded Challenge URL** (`?seed=...&target=WPM`) so friends race your exact Ghost on the exact same words — zero backend! | Instant "one more run" motivation and viral head-to-head challenges. |
| **🧘 Blind Zen & Official SSC Breakdown** | Toggle **Blind Zen** to hide errors mid-run and reveal a **Word Diff Review** (`expected → typed`) at the end; Govt Exam computes **Full Mistakes, Half Mistakes, and Official Error %**. | Trains pure flow for pros and exact exam scoring for SSC/CPCT candidates. |
| **🎹 Mechanical Keyboard Synth** | Real-time **Web Audio API** sound synthesis: *Thocky*, *Creamy*, *Clicky*, *Typewriter*, or *Mute*. | Zero audio files, zero lag, deeply satisfying tactile feedback. |
| **🏆 12 Achievements, PNG Card & Installable PWA** | Unlock 12 offline trophies, download a **1200×630 PNG Result Card** with 1 click, install as a desktop/mobile **PWA**, or carry your profile via **JSON export/import**. | Built for long-term growth and effortless sharing on Reddit, WhatsApp, X & Telegram. |

---

## 10 Global UI Languages

KeyFlow auto-detects your browser language on first visit and lets you switch anytime while practicing English typing:

`English` · `繁體中文` · `简体中文` · `हिन्दी (Hindi)` · `Español` · `Português` · `Bahasa Indonesia` · `日本語` · `한국어` · `Français`

---

## Keyboard Shortcuts

- `Esc` — Instant restart (same text)
- `Tab` then `Enter` — Generate a fresh test immediately
- Click anywhere in the text box — Refocus instantly

---

## Themes

Switch between 6 eye-friendly themes in **Settings**:
- **Midnight Obsidian** (default sleek dark)
- **Paper Ivory** (warm daytime editorial)
- **Matcha Zen** (calm forest sage)
- **Cyber Neon** (synthwave contrast)
- **Solarized Dusk** (developer classic)
- **High Contrast** (accessibility-first)

---

## Product Design & Competitor Analysis

Read [PRODUCT_DESIGN.md](PRODUCT_DESIGN.md) for the full design rationale, architectural trade-offs, SEO strategy, and detailed comparison against Monkeytype, Keybr, 10FastFingers, TypeRacer, and IndiaTyping/Sonma.

## Home Screen names

The suggested Home Screen name follows the current interface language. After editing `homeNames` in `js/i18n.js` or the base manifest, run `node tools/home.mjs` to refresh the 18 static manifests.

## Version history

Open Help (?) and expand **Version history** while online to open a previous release in a new tab or download its standalone HTML. The three latest older releases appear first. Saved settings stay separate. Older builds are fixed and do not get updates. For a confirmed release, run `node tools/publish.mjs` on a clean main branch after verifying the previous deployment. The publisher archives that release before incrementing the version. See [handoff](docs/HANDOFF.md).
