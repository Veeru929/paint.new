# Classic Paint Web

A local-first browser raster editor inspired by the classic Windows 10 Paint ribbon. This is an evolving checkpoint, **not yet complete Microsoft Paint feature parity**. The feature matrix documents what works and what remains.

## Run locally

Requires Node.js 20+ and npm.

```sh
npm install
npm run dev
```

For checks and a production build:

```sh
npm run typecheck
npm test
npm run build
npm run preview -- --host 0.0.0.0
```

## Current functionality

- Paint-like title bar, File/Home/View ribbons, canvas, palette, status and zoom controls.
- New/open local images (TIFF decoded locally; common formats via browser); drag-and-drop; pencil, eraser, color picker, flood fill, and a bounded text tool with drag-to-place, inline typing, live preview, dashed-border drag repositioning, wrapping, alignment and font styling. Apply or Ctrl+Enter commits; Escape cancels; clicking away commits.
- Large rectangular/free-form Select control in the Image group, Color 2 transparent selection, internal pixel copy/cut/paste, Ctrl+C/Ctrl+V, drag-to-move, Ctrl-drag duplication, and crop.
- Broad Paint-style shape set (curve, rectangles, ellipses, multi-click polygon, arrows, stars and callouts), six outline styles and distinct brush styles.
- Resize/skew, rotate/flip, eight-handle selection scaling, select-all/invert, rulers/grid and bounded undo/redo.
- Browser system image clipboard where permitted, in-app clipboard fallback, and a Paint-style Paste dropdown with a Paste from file command (PNG/JPEG/WebP/BMP/GIF and locally decoded TIFF; oversized images are fit to the canvas).
- RGB/hex custom color editor with Color 1/Color 2 palette roles; Image Properties with pixel/inch/cm conversion and color/grayscale/monochrome operations; live-preview brightness, contrast and saturation adjustment with cancel/reset/apply and undo; basic browser Page Setup.
- PNG/JPEG/BMP/GIF/TIFF/WebP export (single-frame GIF; see codec notes).
- Direct multi-page PDF opening, page navigation, editing with Paint tools, and PDF export. Unchanged PDF pages are copied through; edited pages are flattened raster pages.
- Local Tesseract OCR for image/scanned pages, native PDF text extraction, several language choices, recognition progress/cancel, word/region editing, and visual replacement patches.
- Imported document pixels are not uploaded. Tesseract may download OCR worker/language assets when first used; see `docs/OCR-ENGINE.md`.

## Still outstanding

Complete Windows Paint parity (exact brush/shape behavior, selection edge cases, all dialogs/shortcuts, recovery and other controls), OCR all-pages/selected-area, searchable PDF, PDF page reorder/delete/duplicate, high-resolution stress testing, visual regression against a supplied Windows 10 reference, and broader browser E2E tests. BMP/GIF/TIFF export exists but still needs broader decoder round-trip validation. See [`docs/FEATURE-MATRIX.md`](docs/FEATURE-MATRIX.md) and [`docs/KNOWN-LIMITATIONS.md`](docs/KNOWN-LIMITATIONS.md).

## Project and privacy notes

The repository was empty when work began. No reference screenshot or exact Windows 10 Paint release was provided, so the UI is an independent approximation—not a verified pixel match. No proprietary Microsoft Paint source or assets are included. Images and PDFs are read, rendered and edited locally in the browser; OCR language/worker assets can be fetched by Tesseract.js, but document content is passed to the local OCR worker rather than a cloud API.

Released under the [MIT license](LICENSE). `npm audit --omit=dev` reports no advisories at this checkpoint.

## Code signing

Windows installers are built by `.github/workflows/windows-installer.yml` on GitHub-hosted runners. Code signing is provided by [SignPath.io](https://signpath.io/), certificate by [SignPath Foundation](https://signpath.org/) once the project is approved; until then installers are unsigned. The signing policy (build steps, roles, privacy) is published at <https://paintnew.netlify.app/code-signing.html>.
