# OCR engine

Tesseract.js performs OCR in a browser worker. Document pixels are passed to the worker in the browser; there is no remote OCR API. The selected language is English by default, with Hindi, Telugu, Tamil, Spanish, French and German options.

## Language assets and privacy
The Tesseract worker script is bundled with the application. Tesseract.js may still retrieve its WASM core and trained language data from its configured asset host when OCR is first used. The image/PDF page itself is not uploaded by this application, but the browser does make asset requests. Offline-first local bundling/caching of language data is future work; disclose this behavior to users and review CSP/network needs before deployment.

## Current workflow
- Recognize the active image or PDF page.
- If a PDF page has extractable text, PDF.js supplies native text item regions first. Otherwise Tesseract supplies word boxes and confidence.
- Select a detected region, edit text, size and color, then apply.
- The original area is covered using a sampled flat edge color and replacement text is painted into the raster. The operation is undoable.

## Limitations
No selected-area OCR, OCR-all-pages, invisible searchable text layer, live editable vector overlay, font-family/weight reconstruction, full background inpainting or robust complex-background cleanup. Recognition and replacement coordinates need real document QA at different scales and rotations. Cancellation terminates the active worker; test in target browsers.
