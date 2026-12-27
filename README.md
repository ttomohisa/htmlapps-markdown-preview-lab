# Markdown Preview Lab

[![GitHub Pages](https://github.com/ttomohisa/htmlapps-markdown-preview-lab/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/ttomohisa/htmlapps-markdown-preview-lab/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Single HTML](https://img.shields.io/badge/distribution-single%20HTML-0ea5e9)](https://ttomohisa.github.io/htmlapps-markdown-preview-lab/)

[日本語版 README](README.ja.md)

A privacy-focused, single-HTML Markdown editor for writing locally, comparing GitHub / Qiita / Zenn-inspired previews, and spotting portability issues before publishing.

## 🚀 Live demo

### [Open Markdown Preview Lab on GitHub Pages](https://ttomohisa.github.io/htmlapps-markdown-preview-lab/)

GitHub Pages delivers only the initial HTML. After it loads, Markdown editing, rendering, compatibility checks, autosave, file import, and export are processed locally in your browser. Your Markdown is not uploaded by the app.

![Markdown Preview Lab comparing rendered Markdown styles side by side](assets/screenshot-en.png)

## Features

- Side-by-side Markdown editor and live preview
- GitHub / Qiita / Zenn-inspired preview styles
- Standard / Minimal / Print preview styles
- Custom CSS preview mode
- Compare two preview styles at the same time
- Three-way synchronized scrolling between the editor, Preview A, and Preview B
- Heuristic compatibility scores for GitHub, Qiita, and Zenn
- Warnings for syntax that may behave differently between platforms
- Click a compatibility warning to jump to the related Markdown line
- LocalStorage autosave and automatic draft restoration
- First-run sample with a contextual **New document** action
- Large focused editor dialog for longer documents
- Markdown formatting helpers for bold, italic, headings, links, code, and lists
- Undo and redo controls
- Open Markdown / text files by file picker or drag and drop
- Custom output filename with automatic `.md` extension
- Copy Markdown to the clipboard
- Japanese and English UI in the same HTML
- Mobile-specific Edit / Preview / Compare navigation
- Embedded SVG favicon
- No CDN and no runtime library dependency

## Quick start

### Use the web demo

Just [open the demo](https://ttomohisa.github.io/htmlapps-markdown-preview-lab/). No installation or account is required.

### Use the downloaded HTML

1. Open [`dist/index.html`](https://github.com/ttomohisa/htmlapps-markdown-preview-lab/blob/main/dist/index.html) in this repository and choose **Download raw file**.
2. Open it in a current Chromium-based browser, Firefox, or Safari.
3. Start writing. Drafts are autosaved in that browser's LocalStorage.

The app does not require Python, Node.js, a local web server, or an external CDN at runtime.

### Build from the repository (advanced)

1. Download or clone this repository.
2. Double-click `build-standalone.bat` on Windows, or run `build-standalone.ps1` from PowerShell.
3. The generated standalone app is written to `dist/index.html`.
4. The optional self-extracting distribution is written to `dist/index.self-extract.html`.
5. Copy the generated HTML wherever you need it and open it directly in a browser.

Because this app has no external runtime dependencies, the build does not need to download third-party libraries.

## Usage

1. Write Markdown in the left editor.
2. Choose GitHub, Qiita, Zenn, or another preview style.
3. Switch **View** to **Compare** to show two preview styles at once.
4. Keep **Sync scroll** enabled to move the editor and both comparison previews together.
5. Review the compatibility scores and warnings below the editor.
6. Enter an output filename and choose **Save** to download the Markdown file.

### Starting from the sample

The first launch shows a sample document so the main Markdown features can be tried immediately.

- Choose **New document** while the untouched sample is still visible to start with a blank editor.
- If you begin editing the sample directly, the sample notice disappears automatically.
- Existing autosaved drafts are restored instead of replacing them with the sample.

### Compare mode

Compare mode is designed for checking how the same Markdown may look across publishing destinations.

- Preview A and Preview B can use different styles.
- Scrolling any of the three panes — editor, Preview A, or Preview B — synchronizes the other two by document progress.
- Turn off **Sync scroll** when you want to inspect each pane independently.

### Compatibility check

The checker looks for Markdown patterns that are often handled differently by GitHub, Qiita, and Zenn, such as platform-specific blocks, math, HTML, task lists, and other extended syntax.

The percentages are heuristic estimates intended to highlight areas worth reviewing. They are not official compatibility scores and do not guarantee identical rendering on each service.

### Large editor

Use the expand icon in the Markdown pane header to open a large focused editing dialog. Changes are synchronized with the main editor while you type, and the cursor position is restored when the dialog closes.

### Keyboard operations

| Shortcut | Action |
| --- | --- |
| `Tab` | Insert two spaces in the Markdown editor |
| `Ctrl` / `⌘` + `B` | Wrap the selection in bold Markdown, or insert and select `bold` |
| `Ctrl` / `⌘` + `I` | Wrap the selection in italic Markdown, or insert and select `italic` |
| `Ctrl` / `⌘` + `S` | Download the current Markdown using the output filename |
| `Esc` | Close an open dialog using the browser's native dialog behavior |

Formatting shortcuts work while either the main or expanded editor is focused. They insert the same markup as the toolbar helpers; they do not toggle existing markup. Alt/Shift combinations and text composition are left alone, and holding a formatting shortcut does not repeatedly wrap the selection. Undo restores the text immediately before any toolbar formatting action or formatting shortcut, including text typed just before it.

## Supported Markdown

The built-in renderer covers commonly used Markdown syntax including:

- Headings
- Paragraphs and line breaks
- Bold and italic text
- Links
- Inline code and fenced code blocks
- Ordered and unordered lists
- Blockquotes
- Horizontal rules
- Tables
- Task lists
- Images as local-safe placeholders when the source is remote
- Selected extended syntax used for compatibility guidance

## GitHub / Qiita / Zenn preview note

The GitHub, Qiita, and Zenn modes are **inspired approximations**, not bundled copies of each platform's official renderer.

They are intended to help compare typography, spacing, common Markdown output, and portability concerns in one browser-only tool. Final appearance should still be confirmed on the target publishing service before publication when exact rendering matters.

## Publish with GitHub Pages

The repository includes a workflow that builds and verifies the standalone HTML and then deploys `dist/` to GitHub Pages.

1. Push the repository to GitHub as `htmlapps-markdown-preview-lab`.
2. Open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. Push to `main`, or manually run the Pages workflow from the Actions tab.
4. After a successful deployment, the demo is available at `https://ttomohisa.github.io/htmlapps-markdown-preview-lab/`.

If GitHub Pages has not been enabled yet, the included workflow finishes the build without treating the missing Pages setting as a build failure and prints the setup steps in the workflow summary.

## Development and build layout

```text
.
├─ src/index.template.html       # Application source template
├─ index.html                    # Ready-to-open single HTML app
├─ app.config.json               # App metadata and build configuration
├─ dependencies.json             # Runtime dependency manifest (currently empty)
├─ build-standalone.bat          # Windows build entry point
├─ build-standalone.ps1          # Standalone HTML builder
├─ scripts/
│  ├─ check-repository.ps1       # Repository/build validation
│  ├─ build-self-extract.ps1     # Self-extract distribution builder
│  ├─ verify-standalone.ps1      # Standalone verification
│  └─ verify-self-extract.ps1    # Self-extract verification
├─ dist/
│  ├─ index.html                 # Generated deployment artifact
│  └─ index.self-extract.html    # Generated self-extract artifact
└─ .github/workflows/
   ├─ build-standalone.yml       # Build validation
   └─ deploy-pages.yml           # GitHub Pages deployment
```

After editing `src/index.template.html`, validate and rebuild with:

```powershell
./scripts/check-repository.ps1
```

The repository check requires PowerShell and Node.js 18 or newer. It verifies the required template files, rebuilds the standalone HTML, and runs standalone validation plus the dependency-free inline-link regression tests. The build also refreshes `markdown-preview-lab.html`; source, root download, and both `dist` HTML files must stay byte-identical.

To rerun only the renderer regressions after a build, run `node tests/inline-links.cjs`.

## Privacy and runtime network protection

The standalone HTML is designed to keep the document content on the device.

- A Content Security Policy includes `connect-src 'none'`.
- No CDN or external runtime JavaScript library is required.
- Markdown drafts are stored in LocalStorage in the current browser.
- Remote Markdown images are not fetched; they are represented as placeholders in the preview.
- Opening the GitHub Pages demo requires the initial HTML request, but the Markdown content itself is not uploaded by the app.

For use without any network connection, download `index.html` or open the generated `dist/index.html` locally.

## LocalStorage data

Autosave is browser-local. Keep the following in mind:

- Clearing site data or browser storage can remove the autosaved draft.
- LocalStorage is not a replacement for an important file backup.
- Use **Save** regularly when the Markdown should be kept as a normal `.md` file.
- A locally opened HTML file and the GitHub Pages version may use different browser storage origins, so their autosaved drafts are separate.

## Limitations

- GitHub / Qiita / Zenn previews are approximations and may differ from the official renderers.
- Compatibility scores are heuristic and can produce false positives or miss platform-specific behavior.
- The built-in renderer intentionally focuses on common Markdown rather than reproducing every extension supported by every service.
- Remote images are not loaded because runtime network access is blocked.
- Very large documents can use more browser memory and may make live rendering less responsive.
- LocalStorage capacity and persistence depend on the browser and browsing mode.

## Dependencies

There are currently **no external runtime library dependencies**.

| Library | Version | License | Purpose |
| --- | ---: | --- | --- |
| None | — | — | Markdown parsing, preview, comparison, compatibility checks, and UI are implemented in the single HTML app |

See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for repository notices.

## Contributing

Bug reports and feature proposals are welcome through GitHub Issues. See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidance.

## License

Copyright © 2026 ttomohisa

Licensed under the [MIT License](LICENSE).

### Editor keyboard regression
`scripts/check-repository.ps1` runs `node tests/editor-formatting.cjs` with no additional dependencies. It checks the application functions and editor event wiring in all four HTML variants, including formatting shortcuts, undo/redo boundaries, expanded-editor synchronization, LocalStorage save data, repeat/modifier/composition guards, and existing Tab/save handling. These Node checks do not simulate real-browser focus, layout, IME input, or native keyboard behavior.

Plain Tab inserts two spaces; Shift+Tab moves focus out of the editor. After `scripts/check-repository.ps1`, run `node tests/editor-tab.cjs` using an existing Node.js Playwright runtime. Set `NODE_PATH` to its node_modules directory; `PLAYWRIGHT_BROWSER_CHANNEL` defaults to `msedge`. The test opens both generated files locally and checks editing, undo/redo, autosave, download, and keyboard navigation.

### Save and recovery behavior (v1.0.5)

The current Markdown, applied Custom CSS, view settings, and filename are autosaved to this browser's LocalStorage. **Autosave failures are visible on both phones and desktops.** Invalid or unreadable stored drafts are not silently overwritten. Download your Markdown as a .md file before retrying storage or explicitly confirming an overwrite.

**Download and Copy include only the Markdown source text**, not generated preview HTML, custom CSS, view preferences, or Undo history. Keep a separate copy of CSS you need. You can open Markdown or text files up to 5 MB. If you edit while a file is being read, the older import will not replace your new text. Undo can restore text typed immediately before an import.

Resetting Custom CSS requires confirmation and clears both the applied CSS and unapplied draft; it does not remove your Markdown. Changing languages translates only an untouched first-run sample, not a user-edited document.

Run `node tests/audit-regressions.cjs` for focused source regressions (also included in `scripts/check-repository.ps1`). This does not replace real-browser keyboard, phone, or download tests.

### Mobile presentation (v1.0.5)

On phones, the site header scrolls normally. The explanatory text stays visible with a 16px gap before the workspace, while only the redundant hero title and local-processing badge are hidden. The Sync scroll toggle remains horizontally legible even when style selectors scroll sideways. Copy, Undo and Redo have centered SVG icons with larger touch targets.

Compatibility scores remain visible while the detailed findings start collapsed. Use Show details to expand or hide the live scan results.

### Automatic releases after merging

After a PR is manually merged into main, `.github/workflows/release-on-main.yml` verifies the standalone build and tests, then creates the `v<version>` tag from `app.config.json` and publishes a GitHub Release with both HTML variants. Existing releases are not duplicated. Running the workflow manually on a PR branch cannot publish a release.

### Spacing and card styling (v1.0.5)

Application-shell padding, margins, and gaps use an 8px spacing scale. The editor and compatibility checker retain their outer section boundaries, while controls and score displays use fewer inner borders and shadows. Spacing within the GitHub-, Qiita-, and Zenn-inspired Markdown previews is unchanged so their visual character remains distinct.

### Phone file and editing toolbar (v1.0.5)

At widths from 375px through 720px, Open, filename, Save, Copy, Undo, and Redo fit together in one row with icon-only buttons. At 374px and below, the toolbar uses two intentional groups: Open / filename / Save and Copy / Undo / Redo. Buttons retain at least 40px tap targets and the filename field adapts to the available width without random wrapping.

### Document outline and Find & Replace (v1.1.0)

On desktop, use the Document tools icon in the editor header. On phones, use the matching icon beside the Edit / Preview / Compare tabs. Both open a compact panel with Outline and Find & Replace tabs. Closing the panel returns the space to the editor.

- **Outline** lists up to 500 ATX headings (`#`–`######`) and jumps to the selected source line. Headings inside fenced code, opening Front Matter, math or Zenn message blocks are excluded. Setext headings are not included because the built-in renderer does not support them.
- **Find & Replace** searches literal text, not regex, with optional case matching and wraparound Previous/Next navigation. You can replace one or all matches. Replace all is disabled if the document has more than 5,000 matches.
- **Undo** restores replacements; the search and replacement strings themselves are not persisted. Only edited Markdown is autosaved and included in the downloaded .md file.

Ctrl/Command+F opens the app's Find tab instead of the browser's page search. If the expanded editor is open, it closes while retaining the edited text before opening Find. Escape closes the panel.

In Find & Replace, borderless arrow controls sit beside the match counter for Previous / Next. Replace and Replace all are low-contrast text actions without outlined button boxes. Their actions and Undo behavior are unchanged.

## Version and licensing

In Help, open **About this app** for the version, UTC build time, full app license and source address. This works even in a saved HTML file with no connection. **Copy version info** copies only public build details. Input and filenames stay out of the clipboard.

## v1.1.1

Increase contrast for code language labels in the preview.

## v1.1.2

Closing an idle tab no longer overwrites a newer draft. Pending edits still save on exit. Use the keyboard to scroll the preview. Task checkboxes are named after the corresponding task.

## v1.1.3

The main and expanded editors now render a multiline edit once when the browser sends repeated notifications for the same text. Changes to text or style still update the preview immediately. Autosave works as before.

## v1.1.4

From the editor, press Shift+Tab to reach Go to preview, then Enter to move to the preview without changing the draft. Both comparison panes now have distinct names and support keyboard scrolling. Tab alone still inserts two spaces.

## v1.1.5

Fixed a problem that could move a preview back to the top while scrolling with linked panes enabled.
