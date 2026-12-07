# Feature matrix — Classic Paint Web

Baseline target: classic Windows 10 Paint. The repository was empty and no exact Windows build screenshot was supplied; screenshot-based pixel parity is not verified. Statuses represent this checkpoint only.

Statuses: NOT STARTED · IN PROGRESS · IMPLEMENTED · TESTED · BLOCKED · NOT AVAILABLE IN WEB PLATFORM

## Foundations / file actions
| Feature | Status | Notes |
|---|---|---|
| Repository audit / architecture docs | TESTED | Empty project; Vite/React/TypeScript scaffold now exists. |
| Paint-style title, quick access, File/Home/View ribbons, canvas/status/zoom | IN PROGRESS | Independently reconstructed; exact dimensions/control parity pending. |
| New blank image, dimensions | IMPLEMENTED | White raster canvas. |
| Open image by picker and drag/drop | IMPLEMENTED | Browser decoders for common raster formats; TIFF uses UTIF local decoding. GIF import uses browser-decoded first frame. |
| Dirty indicator / confirm before discard | IMPLEMENTED | In-memory state only. |
| Save As PNG/JPEG/BMP/GIF/TIFF/WebP | IMPLEMENTED | PNG/JPEG/WebP through browser encoders; BMP is custom 24-bit; GIF is single-frame 256-color; TIFF via UTIF. JPEG/WebP quality setting. |
| Output validation | IN PROGRESS | MIME checked for browser encoders; BMP/GIF/TIFF signatures and dimensions have unit coverage, full decoder round-trip suite pending. |
| Browser File System Access API / recent files / recovery | NOT STARTED | Download fallback is used. |
| Browser print and Page Setup | IMPLEMENTED | Paper, orientation, margins, left/center/right canvas alignment (left default) and browser print; printer-specific scaling remains browser-controlled. |
| Scanner/camera | NOT AVAILABLE IN WEB PLATFORM | No scanner bridge; local image import remains available. |
| Change OS wallpaper | NOT AVAILABLE IN WEB PLATFORM | Browser privilege prevents direct wallpaper changes. |

## Paint tools and image operations
| Feature | Status | Notes |
|---|---|---|
| Pencil / eraser / color picker | IMPLEMENTED | Edits actual pixels; right click selects secondary color. |
| Flood fill | IMPLEMENTED | Contiguous RGBA region, tolerance 10, 24 MP safety cap. |
| Text insertion | IMPLEMENTED | Drag a text box on the canvas (click uses a box anchored at the clicked pixel); type directly on-canvas and drag its dashed border to reposition before commit. Contextual Text Tools ribbon provides live preview, word-wrap/clipping, left/center/right alignment, font family/size/color/bold/italic/underline and opaque background. Apply or click away to rasterize; committed text is not independently editable. |
| Line / rectangle / oval | IMPLEMENTED | Drag preview, fill toggle and stroke size. |
| Classic Paint shape catalog | IN PROGRESS | Line, curve, oval, rectangle, rounded rectangle, polygon, triangles, diamond, pentagon, hexagon, directional arrows, 4/5/6-point stars and callouts; no-fill/solid-fill and six outline styles. Geometry still needs browser QA. |
| Brush collection | IN PROGRESS | Brush, two calligraphy styles, airbrush, oil, crayon, marker, natural pencil and watercolor have distinct stroke rendering; no pressure input or exact Paint parity. |
| Rectangular selection, move, internal clipboard, cut/copy/paste, crop | IMPLEMENTED | Pixel data; Ctrl+C/Ctrl+V and browser system image clipboard read/write are supported where permitted. Drag inside moves; Ctrl-drag duplicates. Paste from opens a local image file (including locally decoded TIFF), centers it, and fits oversized images to the canvas. |
| Free-form polygon selection | IMPLEMENTED | Pointer-traced path and per-pixel mask; drag within selected pixels to move, Ctrl-drag to duplicate, and Ctrl+C/Ctrl+V for clipboard operations. Mask hit-testing prevents dragging from gaps inside the polygon bounds. |
| Transparent selection | IMPLEMENTED | Color 2 keying and mask alpha while copying/moving; not verified against every Paint edge case. |
| Invert selection / resize handles | IN PROGRESS | Invert works; eight rectangular handles resize real pixels and Shift constrains corner proportions. Full Paint edge cases still need QA. |
| Resize / skew | IMPLEMENTED | Pixel dimensions, proportional scaling option, affine skew; resampling is browser canvas interpolation. |
| Rotate / flip | IMPLEMENTED | Actual image transforms. |
| Primary/secondary palette and custom colors | IMPLEMENTED | Color 1/2 active selection, base palette, RGB/hex dialog and up to ten custom swatches. |
| Brightness / contrast / saturation | IMPLEMENTED | Live reversible canvas preview, neutral reset, alpha-preserving pixel math, one-step apply/undo; capped at 24 MP for adjustment memory safety. |
| Undo/redo | IN PROGRESS | Snapshot history capped at 20, per-page history in the current PDF session; memory-heavy. |
| Zoom / status / gridlines / rulers | IMPLEMENTED | Pointer coordinate conversion at zoom; image-pixel ruler guides. |
| Image Properties / Page Setup / shortcuts | IN PROGRESS | Dimension resampling, unit conversion, grayscale/monochrome, print paper/orientation/margins and core shortcuts exist; DPI metadata and full shortcut parity remain. |

## PDF
| Feature | Status | Notes |
|---|---|---|
| Direct local PDF open | IMPLEMENTED | PDF.js; multipage files opened directly, no manual conversion step. |
| Previous/next page and page count | IMPLEMENTED | Contextual page bar. |
| Page-specific edits retained while navigating | IMPLEMENTED | Edited raster snapshots and bounded page histories held in memory. |
| PDF page edits with Paint tools | IMPLEMENTED | Active rendered page is the image canvas. |
| Save edited multi-page PDF | IMPLEMENTED | pdf-lib copies untouched original pages, raster-flattens changed pages at original physical page size. Source PDF structure is not fully retained for changed pages. |
| PDF zoom / fit-to-page | IN PROGRESS | Global Paint zoom works; dedicated fit controls/thumbnails absent. |
| Duplicate/delete/reorder pages | NOT STARTED | |
| Export page as PNG/JPEG | IMPLEMENTED | Use image Save As while a PDF page is active. |

## OCR / text replacement
| Feature | Status | Notes |
|---|---|---|
| Local OCR for images/scanned PDF pages | IMPLEMENTED | Tesseract.js; current page only. Language data is downloaded by Tesseract as needed; image pixels are processed in-browser. |
| Language options, progress, cancellation | IMPLEMENTED | English, Hindi, Telugu, Tamil, Spanish, French, German. Language models may require network access. |
| Native text extraction from text PDFs | IMPLEMENTED | PDF.js text items with estimated screen-coordinate boxes. |
| OCR region list / confidence / coordinate highlight | IMPLEMENTED | Word boxes for Tesseract; text-item regions for native PDF text. |
| Edit recognized text and visual replacement | IMPLEMENTED | Editable per-region text, size/color, edge-color patch and raster overlay; complex backgrounds need manual cleanup. |
| Searchable PDF export / OCR all pages / OCR selected area | NOT STARTED | |

## Quality / release
| Feature | Status | Notes |
|---|---|---|
| Unit tests | TESTED | 42 raster/history/fill/selection/codec/shape-engine/color-adjustment/text-layout tests pass; no browser E2E suite. |
| Production build | TESTED | `npm run build` succeeds; PDF.js/pdf-lib chunk is large (~796 kB minified). |
| Production dependency audit | TESTED | `npm audit --omit=dev` reports 0 advisories at this checkpoint. |
| Visual regression | NOT STARTED | Reference screenshot unavailable. |
| Full browser compatibility, large-file/performance/security QA | IN PROGRESS | Not yet systematically tested. |
| Open-source release | IN PROGRESS | README and technical docs exist; choose a license before publishing. |
