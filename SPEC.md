# English Typing Test · Product and acceptance specification

[Live app](https://peterkuo.github.io/typing-test-en/) · [Source](https://github.com/peterkuo/typing-test-en) · [Design rationale](PRODUCT_DESIGN.md) · [Operator notes](docs/HANDOFF.md)

This specification records the behavior carried into v010 from v009. The earlier 2.0 roadmap described feature phases. Published versions use the vNNN sequence. This release adds documentation and verification only.

## Product contract

1. **Two equally supported offline entry points.** Extract the complete project and double-click `index.html`, or open the downloaded HTML alone. Both must support practice without a server, account, build step or network. Node.js, Playwright and image tooling are for maintainers only.
2. **Keep the typing path local.** Classic deferred scripts share `window.TypingTest`. The portable HTML inlines them. Use system fonts, Canvas and synthesized Web Audio. Keep the per-key handling target below 1 ms. Measure engine and browser handler separately and report device, workload, median and tail latency. Do not infer display latency from a synchronous timer.
3. **Protect attention.** Prioritize desktop and laptop physical keyboards. Keep the text, caret, progress and optional finger guide readable without layout shifts. After typing starts, secondary controls dim to 22% and the practice footer to 80%. Hover or keyboard focus restores brightness. Keep explanation and FAQ content below practice in a collapsed section or in Help. No ads or login wall.
4. **Protect progress and privacy.** Keep the existing `keyflow_profile_v1` storage key and JSON import/export. HTML downloads never contain personal results or custom text. Local file storage can differ by browser and path. The online app and installed window may share the same profile. Historical snapshots use separate storage keys.
5. **Protect deployment and discovery.** The public project is `peterkuo/typing-test-en` on main. Preserve the Google verification tag, canonical URL, robots.txt, sitemap.xml, WebApplication and FAQPage JSON-LD, SVG artwork and PNG social preview. Only a visible top-level online visit to the production root or index.html may count once at `https://taione.goatcounter.com/count`. Send only fixed path, fixed title and cache buster. No challenge parameters, text or personal profile. A network response does not verify analytics reporting or search indexing.

Product-specific interaction decisions take precedence over generic layout defaults. Discuss conflicts before implementing them. Preserve the product name and current public path, including in share links and PNG cards.

## Behavior to preserve

| Area | Contract |
| --- | --- |
| Languages | 18 localized interfaces and installation names including Hindi and both Chinese variants. A valid URL language applies to the current visit, then manual choice, first browser preference and English fallback. Automatic clears the manual override. Built-in practice stays in English. See [names](tools/directory-names.json). |
| Keyboard | Only the focused input scores characters. Ignore IME composition. Tab moves from the typing area to New Test, Shift+Tab moves back and Enter activates the focused button without a timeout. Esc restarts the same text in practice or results, or closes an open dialog first. Moving focus does not pause time. |
| Flow | Preserve 250, 1,500, 5,000 and 9,300 frequency tiers, punctuation and numbers. Sampling allows repeats. Prioritize useful vocabulary and variety over minimum download size. Blind Zen hides red errors during Flow and Smart practice, then reveals the review. |
| Smart Coach | Track per-key and bigram delays and errors. With no history use the standard tier. With weaknesses score the 5,000-word pool and mix targeted real words with general practice. Preserve post-run diagnosis and one-click drills. |
| Stories | 30 original stories including eight set in Taiwan. Keep takeaway cards, unread-first selection, progress counted against current story IDs and the original profile history. |
| Exam and professional practice | 20 original mock passages, 14 code samples in eight languages and 10 randomized business templates. Timed exam runs draw 3, 8, 14 or 20 distinct passages for 1, 5, 10 or 15 minutes. A run can also end when the text is exhausted. Keep optional strict Backspace blocking, net WPM, KDPH, word review and Hindi UI. Custom practice accepts pasted text and local TXT files. |
| Ghost and challenges | Preserve PB and fixed pacers, personal-best fallback at 45 WPM, and seeded offline competition. Timed ghost progress follows elapsed time. Player progress follows correct characters divided by expected ghost characters. Victory requires strictly higher net WPM and at least 90% keystroke accuracy. |
| Retention and sharing | Preserve combo feedback, synthesized sounds, 12 achievements, daily quests, 30-day activity, trends, keyboard heatmap, local backup and the 1200 × 630 PNG results card. |

## Data and reproducibility

The filtered Google Books Ngram list retains CC BY 3.0 attribution. See [third-party notices](THIRD_PARTY.txt) and [rights](docs/RIGHTS.md). The 74 original exercises are separate from the word list. Do not reintroduce retired material.

A challenge such as `?list=books-1&wordSeed=48291&words=0&t=30&tier=standard&punct=0&num=0&target=78` must reproduce the same text with the same settings. Positive word counts select word mode. Treat the ordered word list and generator as a compatibility contract. Review the list ID and fingerprint before changing either. A legacy seed alone shows a mismatch notice. Never silently compare different texts.

## Scoring and known discrepancies

Use an explicit time source in tests. Current elapsed time has a 250 ms floor after starting. Raw WPM counts printable keystrokes divided by five per minute. Net WPM uses currently correct characters divided by five per minute. Accuracy uses correct printable keystrokes divided by all printable keystrokes. KDPH scales all printable keystrokes to one hour. Backspace edits the current text without erasing previous keystroke history.

The app's SSC/CPCT **practice** goal is net WPM ≥35 and weighted error ≤5%. It is independent of the keystroke accuracy display. No single official scoring standard is asserted here.

| Question | Intended model from the original roadmap | Current implementation to characterize |
| --- | --- | --- |
| Denominator | Divide full errors plus half the half-errors by the actual number of words typed and multiply by 100. | Uses the expected prefix word count, minimum one. Rounds to two decimals before the threshold comparison. |
| Alignment | Recognize skipped and extra words as separate errors. | Pairs words by position up to the expected prefix length. A space error can shift later comparisons or leave an extra word uncounted. |
| Half errors | Case alone or trailing punctuation alone. | Also treats matches after lowercasing and stripping non-alphanumerics as half errors, including some internal punctuation changes. |

Keep known-behavior fixtures explicitly labeled. They expose disagreements for review, not evidence of exam compliance. Verify each exam authority and agree on examples before changing the scoring model.

## Delivery and acceptance

- Browser tabs check for a later embedded release on launch. Installed apps use the separate manual cache and Help to request updates for the next launch. Keep the service worker off local files. Check the scope-specific caches and `files` list whenever local assets change. Keep prior complete assets on failed updates.
- Ctrl+S, ⌘S and Help on the hosted app deliver the same clean versioned HTML. A downloaded file stays fixed. History is loaded on demand, lists the three latest eligible versions first, and supports opening and downloading isolated snapshots. Exclude v001–v007. Do not restore withdrawn files for testing.
- Before committing, run the [verification steps](README.md#local-development). Check syntax, DOM bindings, data and manifest integrity, cache coverage, deterministic text, scoring boundaries, backup round trips, offline behavior, keyboard navigation and measured latency. Record what was simulated separately from real-device checks.
- Align the spec before changing behavior. Verify each small change, review its diff and commit it separately. Release only with approval. Check the deployed commit, actual UI, archive and both directories. Keep the runtime independent of test tooling.

## Separate future decisions

Exam rules, BPO percentage and telephone fields, focus presets, migration-related search traffic and metadata cleanup remain open. The generated offline and historical files currently include both noindex and index directives. Record this discrepancy without editing deployed snapshots.
