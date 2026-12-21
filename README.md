# English Typing Test

[Browse all apps](https://peterkuo.github.io/webApps/)

Browser tabs check for a newer release each time you open or reload the page. Installed apps keep a separate cached version. Use **? → Check for updates and install** inside the installed app to upgrade it. The new version takes effect on the next launch. Clearing site data removes the installed copy.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Play_Now-f59e0b?style=for-the-badge)](https://peterkuo.github.io/typing-test-en/)
[![100% Offline](https://img.shields.io/badge/100%25_Offline-Zero_Dependencies-34d399?style=for-the-badge)](#quick-start-online-or-100-offline)
[![18 Languages](https://img.shields.io/badge/UI_Languages-18_Global-38bdf8?style=for-the-badge)](#18-interface-languages)
[![Zero Ads](https://img.shields.io/badge/Ads-Zero-a78bfa?style=for-the-badge)](#features)

> **Master English typing speed, rhythm, and real-world fluency — online or 100% offline.**
> Practice with English stories, timed tests, coding exercises and business texts.

### 🚀 **[Open English Typing Test](https://peterkuo.github.io/typing-test-en/)**

---

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/typing-test-en/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Quick Start (Online or 100% Offline)

- **Play Online**: Open **[https://peterkuo.github.io/typing-test-en/](https://peterkuo.github.io/typing-test-en/)** — instant start, no login, no ads.
- **Open the full project offline** by extracting the repository and double-clicking `index.html`. Keep the folders and their relative paths together. No server or build is required. For a single portable file use the next option.
- **Save a clean copy** with Ctrl+S, ⌘S or **? → Download offline HTML**. Open the downloaded file directly. Its version is fixed, even online. Download it again from a newer page to upgrade. This leaves the installed app unchanged. If your browser reserves the shortcut, use Help.
- **Keep progress separately** with JSON export and import. The HTML contains no personal progress or custom text. File storage varies across browsers. Keep a backup before moving a file or clearing data.
- **Install** from Safari on iPhone or iPad with Share → Add to Home Screen, or from the Chrome menu on Android phones or tablets with Install or Add to Home screen. Use a physical keyboard for typing tests. Desktop and laptop computers are the main targets.

---

## Features

| Feature | What It Does | Why You'll Love It |
| :--- | :--- | :--- |
| **🧠 Smart Weakness Coach** | Tracks per-key latency (ms) and bigram accuracy, then builds real-word drills from a **5,000-word frequency pool** targeting your exact weak keys. | Build speed and rhythm with real English words. |
| **📚 9,300 Tiered Words** | Filtered English frequency list (see [data notices](THIRD_PARTY.txt)) split into **250 / 1,500 / 5,000 / 9,300**. | Scales from beginner muscle memory to a larger variety of practice words. Random draws can repeat. |
| **📖 30 Story & Knowledge Passages** | 30 original English stories including eight set in Taiwan, from a Tainan breakfast shop to a ferry crossing in Kaohsiung — with a **Takeaway & Vocab Card** and unread-first tracking. | Never boring. Improve your English vocabulary and learn fascinating facts while typing. |
| **🏛️ Exam & Pro Simulator** | **20 original mock exam passages (over 1,200 distinct words)** for 1, 5, 10 or 15 minutes of SSC/CPCT practice with **KDPH** and optional **No Backspace**; **14 Code snippets** (JS/TS/Py/SQL/CSS/Go/Rust/Bash); **10 Dynamic BPO templates** with randomized IDs, dates, names & amounts every run. | These fictional exercises are for practice and are independent of official exams. |
| **👻 Offline Ghost Race & ⚔️ Friend Challenge** | Race your **Personal Best** or fixed-speed pacers (35–115 WPM), or click **Challenge Friend** to generate a deterministic **Seeded Challenge URL** (`?list=books-1&wordSeed=...&target=WPM`) so friends race your exact Ghost on the exact same words — zero backend! | Instant "one more run" motivation and viral head-to-head challenges. |
| **🧘 Hide errors and review results** | Hide mistakes while typing and compare the original text with your input afterward. For SSC/CPCT practice, each full mistake counts as one error and each half mistake counts as half. The current calculation divides by the expected word count up to the cursor. Missed or extra spaces can affect comparisons. See [scoring limitations](SPEC.md#scoring-and-known-discrepancies). | The practice goal is at least 35 net WPM and a weighted word error rate of 5% or less. The accuracy display measures individual keystrokes separately. |
| **🎹 Mechanical Keyboard Synth** | Real-time **Web Audio API** sound synthesis: *Thocky*, *Creamy*, *Clicky*, *Typewriter*, or *Mute*. | Synthesized locally without loading audio files. |
| **🏆 12 Achievements, PNG Card & Installable PWA** | Unlock 12 offline trophies, download a **1200×630 PNG Result Card** with 1 click, install as a desktop/mobile **PWA**, or carry your profile via **JSON export/import**. | Built for long-term growth and effortless sharing on Reddit, WhatsApp, X & Telegram. |

---

## 18 Interface Languages

A supported URL language such as `?lang=zh-TW` takes priority for this visit. Next comes your saved choice. Choose Automatic to follow only the browser’s first language, with English as the fallback. Practice texts remain in English. Earlier versions use their own language support.

English · 繁體中文 · 简体中文 · 日本語 · 한국어 · Español · Português · Français · Deutsch · Italiano · Русский · Türkçe · العربية · हिन्दी · বাংলা · Bahasa Indonesia · Tiếng Việt · ไทย

---

Old challenge links use another word list. Request a new link to race on the same words. Your prior achievements and reading history remain saved. The reading counter covers the new stories only.

## Keyboard Shortcuts

- `Esc` — Instant restart (same text)
- From the typing area, press `Tab` to focus New Test, then `Enter` whenever ready. Use `Shift+Tab` to move back.
- Only the focused typing area scores keystrokes. Switch to English input before typing. IME composition does not start a test or count as typing. Moving focus does not pause a running timer.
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

See [SPEC.md](SPEC.md) for current behavior, open decisions and acceptance criteria. Read [PRODUCT_DESIGN.md](PRODUCT_DESIGN.md) for the full design rationale, architectural trade-offs, SEO strategy, and detailed comparison against Monkeytype, Keybr, 10FastFingers, TypeRacer, and IndiaTyping/Sonma.

## Home Screen names

The original keyboard artwork lives in `favicon.svg`. Run `node tools/icons.mjs` with the development dependency `sharp` to rebuild the header icon, install icons and sharing artwork. Then rebuild the standalone file. The app itself uses no external graphics library.

The suggested Home Screen name follows the current interface language. After editing installation names or descriptions (homeNames or controls.*.about) in `js/i18n.js` or the base manifest, run `node tools/home.mjs` to refresh the 18 static manifests.

## Version history

Open Help (?) and expand **Version history** while online to open a previous release in a new tab or download its standalone HTML. The three latest older releases appear first. Saved settings stay separate. Older builds are fixed and do not get updates. Before publishing, verify the previous deployment and follow the [release checklist](docs/HANDOFF.md) for both directories. The publisher verifies the prepared version and download before archiving the previous release. Releases v001 through v007 are excluded because rights to the former practice data were unclear. The first eligible snapshot is v008.

## Local development

Use Node.js 24 from the project root. Verify the local tracking reference against the remote before preparing a changed preview. Repeat the preparation step after edits. It reuses the same preview number.

    git rev-parse origin/main
    git ls-remote origin refs/heads/main
    node tools/prepare-preview.mjs
    node --test

Run `node tools/words.mjs` to check the word order against two pinned upstream files online. Use `node tools/words.mjs --write` only to reproduce the approved list. Routine builds use local files.

To rebuild only the matching standalone file, run `node tools/offline.mjs`. Open `index.html` directly or use the shared preview server for web features. The optional `node tools/browser-check.mjs` uses Playwright and Microsoft Edge with isolated local profiles and a temporary loopback server. Make Playwright available to Node first. No browser testing dependencies are bundled.

For a release, run the following after rebuilding the portable copy.

    node --test
    node tools/browser-check.mjs
    node tools/offline-check.mjs
    node tools/benchmark.mjs

The first command runs deterministic engine, storage, data and delivery checks. The browser suites exercise the served app, isolated local files and cold offline starts. The benchmark reports synchronous engine and page key handling separately. Use the same device and browser for comparisons. The 1 ms target is a goal, not a guarantee of visual response time.

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. I hope you enjoy these little tools and come to like Taiwan a little more, too.

The [MIT license](LICENSE) covers original software, documentation and the 74 new exercises. The filtered and tiered word list is adapted from [david47k’s English word lists](https://github.com/david47k/top-english-wordlists/tree/b7585f32cee8e140001054ad5b0bbf373245c360), based on [Google Books Ngram, English 20120701](https://storage.googleapis.com/books/ngrams/books/datasetsv3.html). The word list remains under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). See [third-party notices](THIRD_PARTY.txt) and the [rights review](docs/RIGHTS.md) before redistribution.
