# Changelog

## 1.1.5 - 2026-12-28

- Fixed a problem that could move a preview back to the top while scrolling with linked panes enabled.

## 1.1.4 - 2026-12-28

- From the editor, press Shift+Tab to reach Go to preview, then Enter to move to the preview without changing the draft. Both comparison panes now have distinct names and support keyboard scrolling. Tab alone still inserts two spaces.

## 1.1.3 - 2026-12-28

- The main and expanded editors now render a multiline edit once when the browser sends repeated notifications for the same text. Changes to text or style still update the preview immediately. Autosave works as before.

## 1.1.2 - 2026-12-27

- Closing an idle tab no longer overwrites a newer draft. Pending edits still save on exit. Use the keyboard to scroll the preview. Task checkboxes are named after the corresponding task.

## 1.1.1 - 2026-12-26

- Increase contrast for code language labels in the preview.

## 1.1.0 - 2026-11-21

- Correct the Japanese and English README download links to the actual `dist/index.html` release file, and keep supported Markdown headings independent of old release numbers.

- Refine Find & Replace UI: flat text actions for Replace / Replace all and borderless chevrons beside the match count for Previous / Next, with unchanged keyboard and Undo behavior.

- Add a compact heading outline and literal Find & Replace panel with keyboard support, case matching, source navigation, wraparound, safe all-replace, and undoable edits.
- Preserve browser-only handling; search terms are not persisted. Update Japanese and English labels, README, tests and standalone HTML.

- Reorganize the smartphone toolbar into one balanced row from 375px, and deliberate file/edit action rows on narrower screens; prevent isolated Copy / Redo buttons from wrapping apart.

- Retain the useful introductory description on phones while removing the redundant heading and badge; align its horizontal inset and 16px spacing before the workspace.

- Align the app shell's spacing to 8px increments and reduce nested cards, outlines and shadows while preserving preview-theme typography.

- On phones, let the header scroll with the page, hide the redundant privacy badge and hero heading, keep Sync scroll horizontal, and center Copy / Undo / Redo controls with improved curved-arrow icons.
- Keep compatibility scores visible while collapsing the detailed findings by default; allow expanding and closing without losing the scan results.
- Publish a versioned tag and GitHub Release automatically on validated main updates after a manual PR merge, with duplicate-release protection.

- Protect unreadable and corrupt local drafts from silent startup overwrites, and show recoverable autosave errors on mobile and desktop.
- Prevent asynchronous imports from replacing newly edited text; preserve immediate typing for Undo and keep filename edits made during import.
- Confirm Custom CSS reset, retain unapplied draft text, and restore applied CSS if persistence fails.
- Report clipboard and download handoff failures accurately; translate import errors.
- Fix narrow-screen compare preview geometry, enlarge formatting controls and name icon-only buttons for assistive technology.
- Improve nested lists, escaped Markdown characters, parenthesized links and table code spans while keeping service preview styles approximate.
- Localize the untouched first-run sample in English without translating user documents.
- Add source-level recovery and renderer regressions to the canonical repository check.


## 1.0.4 - 2026-10-27

- Restore the round bottom dot in the Help question-mark icon without changing layout or controls.

## Unreleased

- Place the version and app license in the desktop footer. Make version details, source and the license available offline in Help on phones and desktops.
- Add a version-only copy action with a manual fallback when clipboard access is denied.

- Hide only the informational footer at the existing smartphone layout query `(max-width: 720px)`; preserve desktop visibility and functional controls. Both equivalent Japanese local-processing labels use Fully local processing in English.


## 1.0.3 - 2026-10-10

- Keep the sample New document action, formatting controls and editor statistics separated when the editor header wraps.

- Keep the page behind Help and editor/settings dialogs stationary while their own content remains scrollable.
- Reopen saved Custom CSS from its existing style control without changing automatic draft restoration.
- Restore expanded-editor focus to a visible control after a desktop/mobile layout change, without interrupting a newer dialog.
- Add actual-handler regressions and modal layout contracts to the canonical check; preserve the existing local-processing shield.

## 1.0.2 - 2026-10-09

- Add a real English catalog screenshot and use it in the English README, preserving app behavior and the supplied icon.

## 1.0.1 — 2026-10-06
- Ignore fenced and inline code in compatibility warnings while preserving real HTML warnings, scores, and source-line navigation. Share code boundaries with the preview renderer.
- Translate all compatibility messages and Help accessibility labels when switching between Japanese and English.
- Use 完全ローカル処理 / Completely local processing on desktop and mobile, and keep the target-language label and accessible name aligned.
- Normalize the previous 1.0 release to a three-part version and increment the patch to 1.0.1 in configuration, header, and help.
- Add dependency-free scanner, localization, and release regressions to the canonical repository check.

## Formatting shortcuts and undo — 2026-10-05
- Add Ctrl/Cmd+B and Ctrl/Cmd+I in the main and expanded editors, reusing existing wrappers, placeholders, selection, and focus behavior.
- Preserve the exact pre-format text for all six formatting helpers so immediate typing is not lost on Undo.
- Synchronize expanded-editor formatting before history and autosave; ignore composition and Alt/Shift combinations, and prevent repeated keydown events from nesting markup.
- Add Japanese/English shortcut hints and help, plus dependency-free editor regression coverage in the canonical check.

## 1.0
- Added local Markdown editing and realtime preview.
- Added GitHub, Qiita, Zenn, Standard, Minimal, Print, and Custom CSS styles.
- Added compare mode and compatibility checks.
- Fixed compare-mode scroll synchronization so editor, preview A, and preview B move together.
- Improved first-run sample UX with a contextual **New document** action that only appears while the sample remains untouched.
- Aligned repository layout, build scripts, validation, and GitHub Pages workflow with `htmlapps-template`.
- Replaced the link formatting glyph with a conventional chain-link icon.
- Added a large modal editor for focused Markdown input.
- Added a persistent output filename field with automatic `.md` extension handling.

## Audit follow-up — 2026-10-04
- Fix Tab handling to target the textarea rather than the KeyboardEvent. Preserve the pre-Tab text for undo, including immediately preceding edits and expanded-editor changes.
- Keep Shift+Tab and browser-modified Tab shortcuts available for keyboard navigation.
- Add generated-artifact browser regression coverage for ranges, caret, history, autosave and download.

## Link rendering follow-up — 2026-10-05
- Preserve link query ampersands, underscore paths, and supported label formatting without rewriting generated attributes.
- Keep remote image placeholders and autolink destinations outside the text-formatting pass.
- Add dependency-free renderer regressions to the canonical check and rebuild the root downloadable HTML alongside both distributions, retaining the existing Tab editing/history fix.
