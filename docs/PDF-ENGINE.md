# PDF engine

PDF support uses `pdfjs-dist` for local opening, page rendering and native text extraction, and `pdf-lib` for output. `src/engine/pdf.ts` owns the document bridge.

## Current flow
1. A `.pdf` local file is read into bytes and passed to PDF.js.
2. Page dimensions are retained in PDF points; pages render to an in-memory canvas at 4x scale for sharper editing and print output, subject to the 48-megapixel page limit.
3. The contextual page bar navigates pages. Edited rasters and per-page snapshot history remain in the active session.
4. Native text items are extracted first for text-based PDFs. Scanned pages have no native text regions and use the OCR workflow.
5. PDF export copies unchanged source pages into a new PDF. Edited pages become PNG-backed pages sized to the original page dimensions. The active page is included only if it has an edit recorded.

## Limitations
- The changed page is flattened: text selection, vectors, forms, accessibility structure and annotations may not survive as native PDF objects.
- No page thumbnail strip, reorder, delete, duplicate, all-pages OCR, encryption/password UX or incremental-save support.
- All PDF editing state is in memory and is lost on reload unless exported.
- PDF.js/pdf-lib bundles are substantial; production split chunks are currently large. Real-document testing and security/performance review remain necessary.
