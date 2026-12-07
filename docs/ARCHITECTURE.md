# Architecture

## Current application
This project uses Vite, React and TypeScript. The repository was empty at audit time. The visible application retains a compact Paint-inspired ribbon layout rather than adding a permanent editor sidebar.

- `src/App.tsx`: UI, pointer interactions, shortcuts, raster document state and document orchestration.
- `src/engine/raster.ts`: snapshots, transforms, history and browser canvas export.
- `src/engine/fill.ts`: pure contiguous pixel flood fill.
- `src/engine/textLayout.ts`: width-measured text wrapping and clipped/aligned raster text-box drawing; the active textarea remains positioned over the canvas until apply/cancel.
- `src/engine/exporters.ts`: PNG/JPEG/WebP browser encoders and BMP/GIF/TIFF codecs.
- `src/engine/pdf.ts`: PDF.js loading/rendering/text extraction and pdf-lib hybrid export.
- `src/styles.css`: window, ribbon, palette, dialogs and workspace.
- `docs/FEATURE-MATRIX.md`: current implementation status.

## Raster document model
A document is a browser Canvas raster. The displayed canvas is CSS-scaled; pointer coordinates map to underlying pixels. Preview shapes/selections use a separate overlay. Committed operations affect raster pixels. The internal clipboard stores ImageData. Undo uses bounded ImageData snapshots (20) and is therefore memory-heavy.

## PDF model
The PDF.js source document and original bytes remain in a local session. The current page renders to a 2x raster canvas; the page number maps to edited raster snapshots and a bounded history. Export creates a new PDF with pdf-lib: untouched pages are copied from the source, while edited pages are flattened as PNG content at the original physical page dimensions. This hybrid approach preserves untouched pages but not vector/text semantics of a changed page.

## OCR model
Tesseract.js worker runs in the browser on the active raster canvas. For a text PDF page, PDF.js text items and approximate bounding boxes are used first. Recognition output includes words/regions, confidence, and canvas coordinates. The user edits one region in a dialog; applying samples edge pixels into a flat patch and paints replacement text into the canvas. This is a destructive raster operation with undo, not a live vector text layer. Tesseract may download worker/language assets; see `OCR-ENGINE.md`.

## Privacy and future boundaries
Images and PDFs are not uploaded by the app. OCR pixels go to a local browser worker. Future refactors should split document manager, tools, history per document/page, recovery, PDF page UI, and OCR overlay state into standalone modules. Avoid adding a visible permanent layers panel; classic Paint does not have one.
