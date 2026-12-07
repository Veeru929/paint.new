# Test plan

## Automated checks run
- `npm run build` — TypeScript and production Vite build pass.
- `npm test` — 42 tests pass: crop/transforms/history, flood fill, selection masks/handles, BMP/GIF/TIFF checks, color-adjustment math, text layout/movement and shape-engine smoke tests for each built-in shape.
- `npm audit --omit=dev` — 0 advisories reported at this checkpoint.

## Manual browser checks still required
1. Open supported image, draw, erase, fill, add text, undo/redo, export and reopen output.
2. Rectangular/free-form selection, transparency keying, invert/select-all, internal/system clipboard with Ctrl+C/Ctrl+V, Paste dropdown → Paste from for PNG/JPEG/TIFF, oversized-image fit, moving both selection types, Ctrl-drag duplication, eight-handle resize and crop with pixel comparison.
3. Drag a text box then type inline; verify Text Tools ribbon controls, live preview, dashed-border drag repositioning, word-wrap, explicit newlines, left/center/right alignment, clipping at box edges, opaque background, Apply/Ctrl+Enter/click-away commit, Escape cancel and undo. Also test click-to-place fallback.
4. Polygon multi-click/Enter/double-click completion, all shape geometries/fills, every brush style, resize/skew/rotate/flip, image properties and undo/redo.
5. PDF fixtures: multipage portrait/landscape, text PDF and scanned PDF; navigate, edit each page, return and verify page states.
6. Export PDF with changed and unchanged pages; reopen and compare dimensions/order/content.
7. OCR image and scanned page using each language pack; verify region coordinates at multiple zoom levels, confidence, cancel and visual patch/replacement.
8. OCR native text PDF extraction; verify bounding boxes and exported appearance.
9. PNG/JPEG/WebP/BMP/GIF/TIFF signatures, MIME, dimensions, transparency/compositing and decoded pixel output.
10. Test large images and PDFs, memory pressure, unsupported/corrupt files, browser print, shortcuts and browser differences.
11. Playwright E2E workflow and Windows 10 Paint reference screenshot comparison.

No browser automation tool or real PDF/image fixtures were present in this workspace, so PDF/OCR/manual scenarios are not reported as tested merely because code compiles.
