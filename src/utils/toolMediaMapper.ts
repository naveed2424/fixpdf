import { EDITORIAL_IMAGES } from '../data/editorialAssets';
import { PRE_SEEDED_BLOG_POSTS } from '../data/blogData';
import { ToolDefinition } from '../types';

export interface ToolVisualMedia {
  imageUrl: string;
  alt: string;
  caption: string;
}

type EditorialImageKey = Exclude<keyof typeof EDITORIAL_IMAGES, 'authorAvatar'>;

interface CuratedMediaRule {
  key: EditorialImageKey;
  alt?: string;
  caption?: string;
}

/**
 * Explicit subject-matched visual assets for every tool ID in TOOLS_DATA so each
 * dedicated tool page displays the closest visual preview of its conversion or editing workflow.
 */
const EXPLICIT_TOOL_MEDIA: Record<string, CuratedMediaRule> = {
  // Core PDF -> Image & Vector Converters
  'pdf-to-png': {
    key: 'pdfWorkflow',
    alt: 'PDF pages rasterized into high-DPI transparent PNG images',
    caption: 'High-DPI page-by-page PDF to lossless PNG rendering pipeline'
  },
  'pdf-to-svg': {
    key: 'pngToSvg',
    alt: 'Scalable vector curve conversion from PDF schematics to SVG XML paths',
    caption: 'Precision vector path and Bezier geometry export from PDF to SVG'
  },
  'pdf-to-jpg': {
    key: 'pdfWorkflow',
    alt: 'Multi-page PDF exported into lightweight JPEG image sheets',
    caption: 'Fast browser-local PDF page extraction to universal JPEG photos'
  },
  'pdf-to-webp': {
    key: 'webpPdfHero',
    alt: 'PDF document pages exported into modern WebP web graphics',
    caption: 'Next-generation WebP compression for extracted PDF pages'
  },
  'pdf-to-bmp': {
    key: 'pdfWorkflow',
    alt: 'PDF pages converted into uncompressed 24-bit Windows BMP bitmaps',
    caption: 'Raw uncompressed BMP bitmap export from PDF documents'
  },

  // Raster & Vector Format Converters
  'png-to-webp': {
    key: 'jpgWebpHero',
    alt: 'Transparent PNG compressed into modern WebP asset for web performance',
    caption: 'Alpha-preserving PNG to WebP web payload optimization'
  },
  'jpg-to-png': {
    key: 'pngJpgHero',
    alt: 'Lossy JPEG converted into lossless 24-bit PNG canvas bitmap',
    caption: 'Artifact-free JPEG to lossless PNG conversion workflow'
  },
  'png-to-jpg': {
    key: 'pngJpgHero',
    alt: 'PNG graphic flattened onto solid backdrop and encoded to JPG',
    caption: 'High-compatibility PNG to JPEG web compression workflow'
  },
  'svg-to-png': {
    key: 'pngToSvg',
    alt: 'Vector SVG paths rasterized to crisp 4x retina transparent PNG',
    caption: 'Anti-aliased SVG vector rasterization into high-DPI PNG'
  },
  'svg-to-webp': {
    key: 'webpAvifHero',
    alt: 'Scalable vector SVG rendered directly into lightweight WebP image',
    caption: 'Direct browser vector rasterization to compressed WebP'
  },
  'svg-to-jpg': {
    key: 'jpgSvgHero',
    alt: 'SVG illustration exported as universal high-resolution JPG image',
    caption: 'Vector-to-JPEG flattening with configurable DPI resolution'
  },
  'png-to-svg': {
    key: 'pngToSvg',
    alt: 'Raster PNG logo traced into clean scalable SVG vector paths',
    caption: 'Adaptive threshold raster-to-SVG vectorization curve engine'
  },
  'jpg-to-svg': {
    key: 'jpgSvgHero',
    alt: 'JPEG sketch and artwork vectorized into scalable SVG graphics',
    caption: 'Automated luminance contour tracing from JPEG to SVG'
  },
  'webp-to-png': {
    key: 'webpPngHero',
    alt: 'WebP web image decoded back into universal transparent PNG',
    caption: 'Full-alpha WebP to desktop-ready lossless PNG decoding'
  },
  'webp-to-jpg': {
    key: 'jpgWebpHero',
    alt: 'WebP image converted into universally compatible JPEG format',
    caption: 'Cross-platform WebP to standard JPEG compatibility converter'
  },
  'webp-to-avif': {
    key: 'webpAvifHero',
    alt: 'Next-gen WebP transcoded into ultra-compact AVIF image bitstream',
    caption: 'Dual-codec WebP to AVIF bandwidth reduction pipeline'
  },
  'avif-to-webp': {
    key: 'avifWebpHero',
    alt: 'AVIF photo converted to broadly supported WebP image format',
    caption: 'Client-side AVIF decoding to legacy-friendly WebP'
  },
  'png-to-avif': {
    key: 'pngAvifHero',
    alt: 'Heavy PNG screenshot compressed into ultra-small AVIF bitstream',
    caption: 'Maximum-efficiency PNG to AVIF Core Web Vitals optimization'
  },
  'jpg-to-avif': {
    key: 'pngAvifHero',
    alt: 'JPEG photography transcoded to high-dynamic-range AVIF format',
    caption: 'Modern AVIF transcoding preserving crisp photographic detail'
  },
  'avif-to-png': {
    key: 'avifWebpHero',
    alt: 'AVIF graphic converted into universally editable lossless PNG',
    caption: 'Instant AVIF to transparent PNG decoding in local RAM'
  },
  'avif-to-jpg': {
    key: 'avifWebpHero',
    alt: 'AVIF photo exported as standard JPEG for universal sharing',
    caption: 'Zero-upload AVIF to universal JPEG export'
  },
  'heic-to-jpg': {
    key: 'pngJpgHero',
    alt: 'Apple iPhone HEIC photo decoded into universal JPG image',
    caption: 'On-device iOS HEIC photo conversion without cloud uploads'
  },
  'heic-to-png': {
    key: 'pngJpgHero',
    alt: 'Apple iOS HEIC capture converted into lossless PNG bitmap',
    caption: 'Full-precision HEIC to lossless PNG decoding'
  },
  'bmp-to-png': {
    key: 'compression',
    alt: 'Raw Windows BMP bitmap shrunk into lossless compressed PNG',
    caption: 'Uncompressed BMP to compact DEFLATE PNG size reduction'
  },
  'bmp-to-jpg': {
    key: 'pngJpgHero',
    alt: 'Large legacy BMP file compressed into lightweight JPEG photo',
    caption: 'Legacy Windows Bitmap to portable JPEG compression'
  },
  'png-to-ico': {
    key: 'pngIcoHero',
    alt: 'Square PNG logo compiled into multi-resolution 16px to 256px Windows ICO',
    caption: 'Multi-layer Windows icon and browser favicon.ico builder'
  },
  'ico-to-png': {
    key: 'pngIcoHero',
    alt: 'Windows ICO icon frames extracted into crisp transparent PNGs',
    caption: 'Multi-resolution ICO frame extraction to standard PNG layers'
  },
  'image-to-bmp': {
    key: 'pngJpgHero',
    alt: 'Modern raster photo encoded as raw 24-bit Windows BMP bitmap',
    caption: 'Embedded display & industrial hardware 24-bit BMP export'
  },
  'bulk-image-converter': {
    key: 'bulkConvHero',
    alt: 'Parallel multi-file batch image conversion queue outputting ZIP archive',
    caption: 'Multi-threaded Web Worker batch converter with instant ZIP export'
  },
  'smart-assistant': {
    key: 'magicBytes',
    alt: 'Binary file signature magic-byte inspector routing files to exact tools',
    caption: 'Automated header inspection and format routing studio'
  },

  // Image Editing, Optimization & Privacy Tools
  'image-compress': {
    key: 'compression',
    alt: 'High-resolution photograph compressed cleanly from megabytes to kilobytes',
    caption: 'Perceptually lossless visual image compression slider'
  },
  'compress-image-to-100kb': {
    key: 'compression',
    alt: 'Automated binary-search JPEG/WebP compressor targeting exact 100KB limit',
    caption: 'Precision kilobyte-target compression for portal upload rules'
  },
  'optimization-studio': {
    key: 'batchStudio',
    alt: 'Side-by-side WebP, AVIF, and JPEG split-screen compression workbench',
    caption: 'Live visual quality comparison across modern web codecs'
  },
  'website-image-audit': {
    key: 'batchStudio',
    alt: 'Website asset audit scanner inspecting oversized images and Core Web Vitals',
    caption: 'Automated webpage media weight and next-gen format diagnostics'
  },
  'image-resize': {
    key: 'imgResizeHero',
    alt: 'Pixel dimension scaler resizing images cleanly with locked aspect ratio',
    caption: 'Exact pixel width and height bicubic image resizer'
  },
  'resize-image-for-instagram': {
    key: 'aspectPadderHero',
    alt: 'Social media image resizer with Instagram, YouTube, and LinkedIn presets',
    caption: 'One-click aspect presets for Instagram posts, reels, and thumbnails'
  },
  'image-crop': {
    key: 'imgCropHero',
    alt: 'Interactive crop framing box trimming photo margins to 1:1 or 16:9',
    caption: 'Pixel-accurate canvas cropping for avatars and widescreen banners'
  },
  'image-grayscale': {
    key: 'pdfGrayHero',
    alt: 'Color photograph converted into pure 8-bit monochrome grayscale luminance',
    caption: 'High-contrast monochrome grayscale conversion for print and portraits'
  },
  'image-rotate': {
    key: 'pdfRotHero',
    alt: 'Sideways photo straightened via lossless 90-degree and 180-degree rotation',
    caption: 'Instant orientation rotation without JPEG degradation'
  },
  'image-flip-mirror': {
    key: 'pdfRotHero',
    alt: 'Selfie image mirrored horizontally and vertically on HTML5 Canvas',
    caption: 'Lossless horizontal mirror reflection for selfies and layouts'
  },
  'image-aspect-ratio-padder': {
    key: 'aspectPadderHero',
    alt: 'Portrait photo padded into 1:1 square or 16:9 frame without cropping content',
    caption: 'Smart border letterbox padding for exact social aspect ratios'
  },
  'image-color-inverter': {
    key: 'pdfInvHero',
    alt: 'Negative color film inversion reversing RGB pixel channels',
    caption: 'Hardware-accelerated negative and inverted high-contrast filter'
  },
  'image-sepia-vintage': {
    key: 'colorPalette',
    alt: 'Warm nostalgic sepia tone film color grading applied to digital photo',
    caption: 'Classic archival sepia chemical tone photographic emulation'
  },
  'image-brightness-contrast': {
    key: 'imgSharpenHero',
    alt: 'Live exposure, brightness, and contrast curve adjustment on image preview',
    caption: 'Balanced exposure lift and dynamic shadow/highlight tuning'
  },
  'image-threshold-binary': {
    key: 'magicBytes',
    alt: 'High-contrast 1-bit black-and-white stencil mask generated from photo',
    caption: 'Crisp 1-bit binary threshold stencil & laser-engraving mask'
  },
  'image-blur-redact': {
    key: 'privacyRedaction',
    alt: 'Sensitive faces, license plates, and text blurred locally for privacy',
    caption: 'Irreversible local pixelation and Gaussian privacy redaction'
  },
  'image-sharpen-unsharp': {
    key: 'imgSharpenHero',
    alt: 'Macro lens detail and crisp unsharp mask edge enhancement showcase',
    caption: 'Precision convolution unsharp-mask clarity enhancement'
  },
  'image-upscaler': {
    key: 'upscalerLens',
    alt: 'Optical macro lens demonstrating crisp 2x and 4x resolution upscaling',
    caption: 'Multi-pass upscaling with anti-aliasing edge refinement'
  },
  'image-dpi-density-changer': {
    key: 'dpiPrintHero',
    alt: 'Print resolution density metadata upgraded from 72 DPI to 300 DPI print spec',
    caption: 'Physical print DPI header injection (72, 150, 300, and 600 DPI)'
  },
  'image-border-polaroid': {
    key: 'roundCornersHero',
    alt: 'Instant camera Polaroid frame and clean gallery border wrapped around photo',
    caption: 'Balanced instant print frame border and subtle drop spacing'
  },
  'image-watermark-overlay': {
    key: 'watermarkHero',
    alt: 'Protective diagonal copyright watermark overlaid cleanly onto batch photos',
    caption: 'Customizable opacity and tiled copyright protection stamps'
  },
  'image-color-tint-duotone': {
    key: 'colorPalette',
    alt: 'Dual-tone Matrix green and cyberpunk chromatic color grading palette',
    caption: 'Luminance-mapped duotone color grade studio'
  },
  'image-transparent-png-maker': {
    key: 'roundCornersHero',
    alt: 'Solid white backdrop keyed out to clean alpha checkerboard transparency',
    caption: 'Chroma key background removal with feathered alpha edges'
  },
  'image-round-corners': {
    key: 'roundCornersHero',
    alt: 'Sharp rectangular UI screenshot clipped with smooth rounded corners & circles',
    caption: 'Alpha-clipped rounded corners and circular avatar PNG export'
  },
  'image-collage-grid': {
    key: 'collageGridHero',
    alt: 'Multiple product shots assembled into an evenly spaced photo collage contact sheet',
    caption: 'Automated multi-photo grid collage & print contact sheet builder'
  },
  'image-exif-stripper': {
    key: 'privacy',
    alt: 'GPS coordinates, camera serial numbers, and EXIF tags scrubbed cleanly',
    caption: 'One-click private EXIF GPS and camera metadata sanitizer'
  },
  'remove-image-metadata': {
    key: 'privacyRedaction',
    alt: 'Interactive EXIF GPS tag inspector and private metadata scrubbing shield',
    caption: 'Inspect and permanently strip sensitive photo metadata before sharing'
  },

  // PDF Suite Tools
  'image-to-pdf': {
    key: 'imagesToPdf',
    alt: 'Multiple JPG and PNG receipts arranged cleanly onto paginated PDF sheets',
    caption: 'Combine scans, receipts, and photos into one paginated PDF'
  },
  'webp-to-pdf': {
    key: 'webpPdfHero',
    alt: 'WebP web graphics compiled into clean printable multi-page PDF document',
    caption: 'Browser-local WebP picture bundling into standard PDF pages'
  },
  'svg-to-pdf': {
    key: 'pngToSvg',
    alt: 'Scalable SVG schematics converted into print-ready vector PDF pages',
    caption: 'Crisp vector SVG illustration packaging into PDF document'
  },
  'pdf-sign': {
    key: 'pdfFlattenHero',
    alt: 'Handwritten and typed electronic signature stamped cleanly onto PDF contract',
    caption: 'Private client-side signature drawing, typing, and placement on PDFs'
  },
  'pdf-crop': {
    key: 'imgCropHero',
    alt: 'Oversized white document margins trimmed tightly on PDF pages',
    caption: 'Auto-trim PDF CropBox geometry for tablets and e-readers'
  },
  'pdf-merge': {
    key: 'pdfOrganizer',
    alt: 'Separate multi-page PDF files combined in custom order into unified document',
    caption: 'Unlimited browser-local PDF concatenation and page ordering'
  },
  'pdf-split': {
    key: 'pdfReorderHero',
    alt: 'Selected page thumbnails extracted cleanly out of a large PDF book',
    caption: 'Visual page thumbnail picker for exact PDF range extraction'
  },
  'pdf-delete-pages': {
    key: 'pdfBlankHero',
    alt: 'Unwanted and duplicate sheets removed cleanly from a scanned PDF batch',
    caption: 'Interactive thumbnail deletion keeping remaining vector pages intact'
  },
  'pdf-rotate': {
    key: 'pdfRotHero',
    alt: 'Upside-down and sideways PDF pages rotated 90 degrees permanently upright',
    caption: 'Lossless page rotation preserving selectable document text'
  },
  'pdf-watermark': {
    key: 'watermarkHero',
    alt: 'Diagonal Confidential vector stamp applied uniformly across PDF pages',
    caption: 'Adjustable opacity, angle, and color vector PDF watermarking'
  },
  'pdf-to-text': {
    key: 'txtPdfHero',
    alt: 'Selectable paragraphs extracted from PDF sheets into clean UTF-8 plain text',
    caption: 'Instant page-by-page plain text extraction for LLM and data reuse'
  },
  'pdf-compress': {
    key: 'compression',
    alt: 'Heavy scanned PDF shrunk neatly while keeping crisp readable typography',
    caption: 'Client-side PDF object deduplication and stream compression'
  },
  'pdf-organizer': {
    key: 'pdfOrganizer',
    alt: 'Drag-and-drop multi-page PDF thumbnail grid for sorting and rotating pages',
    caption: 'Visual PDF page sequence manager with instant rotation & deletion'
  },
  'pdf-metadata-editor': {
    key: 'privacy',
    alt: 'Confidential PDF Author, Title, Creator, and Producer tags sanitized locally',
    caption: 'Edit or purge document catalog metadata tags privately'
  },
  'pdf-page-numberer': {
    key: 'pdfBatesHero',
    alt: 'Legal Bates numbering and Page X of N footers stamped across PDF sheets',
    caption: 'Sequential vector page numbering & legal Bates stamp engine'
  },
  'pdf-flatten': {
    key: 'pdfFlattenHero',
    alt: 'Interactive AcroForm fields, checkboxes, and comments locked permanently',
    caption: 'Convert editable PDF form layers into immutable static geometry'
  },
  'pdf-grayscale': {
    key: 'pdfGrayHero',
    alt: 'Color PDF report converted to crisp black-and-white monochrome print sheet',
    caption: 'Toner-saving grayscale transformation for courts and laser printers'
  },
  'pdf-invert-colors': {
    key: 'pdfInvHero',
    alt: 'Glaring white technical PDF flipped into high-contrast night reading dark mode',
    caption: 'Eye-friendly dark mode inversion for late-night reading & CAD plans'
  },
  'pdf-page-reorder': {
    key: 'pdfReorderHero',
    alt: 'Backwards double-sided scanner batch flipped into proper page 1-to-N flow',
    caption: 'One-click reverse and custom PDF sequence correction'
  },
  'pdf-blank-page-remover': {
    key: 'pdfBlankHero',
    alt: 'Empty scanner slip sheets detected automatically and removed from PDF',
    caption: 'Automated blank-page luminance detector for clean feeder scans'
  },
  'pdf-2-up-handout': {
    key: 'pdfTwoupHero',
    alt: 'Two portrait document slides combined side-by-side onto landscape sheet',
    caption: 'Two-up slide handout imposition halving paper print usage'
  },
  'ocr-extract-text': {
    key: 'txtPdfHero',
    alt: 'Scanned paperwork recognized optically into searchable plain text strings',
    caption: 'On-device Tesseract WebAssembly OCR across images and scanned PDFs'
  },

  // PDF <-> Structured Data / Docs
  'pdf-to-markdown': {
    key: 'mdPdfHero',
    alt: 'Structured PDF report parsed into clean Markdown headings and bullet lists',
    caption: 'Clean Markdown export preserving headings & lists for Obsidian/LLMs'
  },
  'pdf-to-json': {
    key: 'pdfJsonHero',
    alt: 'PDF document pages extracted into structured JSON coordinate objects',
    caption: 'Page-structured JSON schema extraction for data pipelines'
  },
  'pdf-to-html': {
    key: 'pdfHtmlHero',
    alt: 'Multi-page PDF layout converted into responsive semantic HTML5 markup',
    caption: 'Reflowable HTML5 article generation from fixed PDF text layers'
  },
  'pdf-to-word-rtf': {
    key: 'txtPdfHero',
    alt: 'PDF document exported as editable Rich Text Format compatible with Microsoft Word',
    caption: 'Editable RTF document extraction preserving paragraph breaks'
  },
  'pdf-to-csv': {
    key: 'pdfCsvHero',
    alt: 'Financial PDF tables detected and exported into clean CSV spreadsheet columns',
    caption: 'Row-by-row coordinate table extraction into spreadsheet CSV'
  },
  'pdf-to-base64': {
    key: 'magicBytes',
    alt: 'Binary PDF document encoded into RFC-compliant Base64 Data URI string',
    caption: 'Instant PDF Base64 Data URI encoding for API and JSON payloads'
  },
  'markdown-to-pdf': {
    key: 'mdPdfHero',
    alt: 'GitHub Markdown documentation typeset cleanly onto paginated PDF sheets',
    caption: 'Clean typographic Markdown to print-ready PDF publishing'
  },
  'html-to-pdf': {
    key: 'htmlPdfHero',
    alt: 'Sanitized HTML5 invoice or report layout printed into clean PDF document',
    caption: 'Script-free HTML5 pagination directly into standalone PDF'
  },
  'txt-to-pdf': {
    key: 'txtPdfHero',
    alt: 'Plain UTF-8 code logs or notes wrapped neatly onto paginated PDF sheets',
    caption: 'Clean monospace and serif wrapping for plain text archives'
  },
  'csv-to-pdf': {
    key: 'csvPdfHero',
    alt: 'Raw CSV spreadsheet rows formatted into striped, readable PDF data tables',
    caption: 'Auto-sized table grid typesetting from raw CSV to PDF'
  },
  'json-to-pdf': {
    key: 'jsonPdfHero',
    alt: 'Formatted JSON configuration hierarchy printed cleanly as readable PDF report',
    caption: 'Syntax-indented JSON pretty-printing into multi-page PDF'
  },

  // GIF & Animation Tools
  'gif-maker': {
    key: 'gifTimeline',
    alt: 'Image frames sequenced along timeline strip to build smooth looping GIF',
    caption: 'Multi-frame image timeline compiler with custom frame-delay timing'
  },
  'gif-compressor': {
    key: 'gifCompHero',
    alt: 'Animated GIF optimized cleanly with color quantization reducing loop weight',
    caption: 'Lossy palette reduction and frame optimization for fast Discord/Slack GIFs'
  },
  'gif-to-png': {
    key: 'gifPngHero',
    alt: 'Animated GIF individual keyframe extracted cleanly as lossless PNG sprites',
    caption: 'Instant lossless PNG frame capture from animated GIF loops'
  },

  // Design & Creative Tools
  'image-matrix-art': {
    key: 'magicBytes',
    alt: 'Digital photograph transformed into glowing green phosphor Matrix code rain',
    caption: 'Katakana & binary ASCII Matrix phosphor art renderer'
  },
  'favicon-generator': {
    key: 'appIconHero',
    alt: 'Complete favicon.ico, Apple Touch Icon, and HTML link tag package preview',
    caption: 'Full cross-browser favicon icon pack and HTML manifest generator'
  },
  'app-icon-generator': {
    key: 'appIconHero',
    alt: 'iOS App Store and Android Adaptive Icon density bundle generated from PNG',
    caption: 'One-click Xcode & Android Studio density app icon generator'
  },
  'qr-code-generator': {
    key: 'qrArchitecture',
    alt: 'High-contrast error-corrected QR code matrix generated for URLs & Wi-Fi',
    caption: 'SVG and high-DPI PNG QR code studio for URLs, Wi-Fi, and vCards'
  },
  'color-palette-generator': {
    key: 'colorPalette',
    alt: 'Harmonious HEX, RGB, and HSL design swatches extracted from image',
    caption: 'Dominant brand palette extraction with one-click CSS variable export'
  },
  'image-color-extractor': {
    key: 'colorPalette',
    alt: 'Pixel eyedropper sampling exact brand HEX and HSL color values from graphic',
    caption: 'Precision color sampler and dominant tone swatch extractor'
  },

  // Developer & Data Format Tools
  'svg-optimizer': {
    key: 'svgCssHero',
    alt: 'Bloated vector SVG paths minified and sanitized against embedded XSS scripts',
    caption: 'SVGO-style path precision compression and security sanitization'
  },
  'image-to-base64': {
    key: 'magicBytes',
    alt: 'UI asset encoded cleanly into copyable HTML img & CSS background Data URI',
    caption: 'Zero-request inline Base64 Data URI string & CSS snippet builder'
  },
  'json-to-csv': {
    key: 'csvToJson',
    alt: 'Nested JSON arrays flattened cleanly into spreadsheet-ready CSV rows',
    caption: 'Recursive dot-notation JSON flattening into clean CSV tables'
  },
  'csv-to-json': {
    key: 'csvToJson',
    alt: 'Comma-separated CSV table parsed cleanly into typed JSON API arrays',
    caption: 'RFC-4180 CSV delimiter parser outputting structured JSON objects'
  },
  'html-to-markdown': {
    key: 'markdownHtmlHero',
    alt: 'Noisy web HTML stripped of scripts into crisp AI/LLM-ready Markdown text',
    caption: 'Clean semantic HTML to Markdown converter for RAG & documentation'
  },
  'markdown-to-html': {
    key: 'markdownHtmlHero',
    alt: 'Markdown documentation compiled cleanly into XSS-safe semantic HTML5',
    caption: 'Sanitized CommonMark Markdown to production HTML5 compiler'
  },
  'xml-to-json': {
    key: 'xmlJsonHero',
    alt: 'Legacy XML config and SOAP feeds parsed into clean modern JSON trees',
    caption: 'Attribute-preserving XML DOM to lightweight JSON parser'
  },
  'json-to-xml': {
    key: 'jsonXmlHero',
    alt: 'Modern JSON API structures serialized into valid hierarchical XML nodes',
    caption: 'Structured JSON to well-formed escaped XML document generator'
  },
  'svg-to-css-uri': {
    key: 'svgCssHero',
    alt: 'Vector SVG asset encoded into lightweight URL-safe CSS background-image URI',
    caption: 'UTF-8 percent-encoded SVG data URI eliminating Base64 bloat'
  },
  'image-circle-crop': {
    key: 'roundCornersHero',
    alt: 'Portrait photo cropped into a transparent circular avatar PNG for LinkedIn and email signatures',
    caption: 'Circular avatar alpha masking with crisp transparent corners'
  },
  'image-pixelate-mosaic': {
    key: 'privacyRedaction',
    alt: 'Screenshot obscured into irreversible mosaic pixelation blocks locally in browser memory',
    caption: 'Nearest-neighbor mosaic pixelation for offline screenshot privacy'
  },
  'image-brightness-auto-enhance': {
    key: 'imgSharpenHero',
    alt: 'Dim indoor product photo balanced with histogram contrast stretching locally',
    caption: 'Percentile histogram exposure balancing inside browser Canvas'
  },
  'image-vignette-studio': {
    key: 'aspectPadderHero',
    alt: 'Portrait and thumbnail framed with smooth radial edge darkening vignette',
    caption: 'Feathered cinematic vignette falloff for center-subject focus'
  },
  'image-posterize-popart': {
    key: 'jpgSvgHero',
    alt: 'Photograph quantized into crisp flat pop-art color bands for screen printing',
    caption: 'Flat RGB band posterization ready for stencils and SVG tracing'
  },
  'pdf-reverse-pages': {
    key: 'pdfReorderHero',
    alt: 'Multi-page scanned PDF flipped from last page to first losslessly',
    caption: 'Vector-safe PDF page order reversal without re-rasterization'
  },
  'pdf-extract-odd-even': {
    key: 'pdfTwoupHero',
    alt: 'Odd-numbered PDF pages extracted cleanly for manual double-sided printing',
    caption: 'Lossless odd-page extraction for manual duplex home printing'
  },
  'json-formatter-minifier': {
    key: 'jsonXmlHero',
    alt: 'Minified JSON API log validated and pretty-printed into clean 2-space hierarchy',
    caption: 'Strict RFC 8259 JSON syntax validation and formatting in RAM'
  },
  'csv-to-markdown-table': {
    key: 'csvToJson',
    alt: 'Spreadsheet CSV export converted into clean GitHub Flavored Markdown pipe table',
    caption: 'RFC-4180 CSV parser generating aligned Markdown tables offline'
  },
  'yaml-to-json': {
    key: 'xmlJsonHero',
    alt: 'Docker Compose and GitHub Actions YAML parsed into formatted JSON locally',
    caption: 'Browser-local YAML config parser outputting strict valid JSON'
  }
};

function isUsableAssetUrl(url?: string): boolean {
  if (!url) return false;
  if (url.startsWith('data:')) return false;
  if (url === EDITORIAL_IMAGES.authorAvatar) return false;
  return true;
}

/**
 * Convert a Vite-resolved or relative asset path into an absolute canonical URL
 * safe for OpenGraph tags, Schema.org JSON-LD, and Google Image XML Sitemaps.
 */
export function resolveAbsoluteMediaUrl(rawUrl?: string, baseUrl = 'https://fixpdf.org'): string | undefined {
  if (!rawUrl || rawUrl.startsWith('data:')) return undefined;
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl;
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const cleanPath = rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`;
  return `${cleanBase}${cleanPath}`;
}

/**
 * Resolve the closest subject-matched editorial visual for any tool in TOOLS_DATA.
 * Priority:
 *  1. Curated per-tool ID mapping (closest technical visual preview)
 *  2. Linked editorial blog post heroImage (matched by ctaLink)
 *  3. Format/category fallback across EDITORIAL_IMAGES
 */
export function getToolClosestMedia(tool: ToolDefinition): ToolVisualMedia {
  const curated = EXPLICIT_TOOL_MEDIA[tool.id] || EXPLICIT_TOOL_MEDIA[tool.slug];
  if (curated) {
    const candidateUrl = EDITORIAL_IMAGES[curated.key];
    return {
      imageUrl: candidateUrl,
      alt: curated.alt || `${tool.name} — browser-local ${tool.fromFormat} to ${tool.toFormat} visual workflow`,
      caption: curated.caption || `${tool.name} local ${tool.fromFormat} → ${tool.toFormat} conversion studio`
    };
  }

  const matchedPost = PRE_SEEDED_BLOG_POSTS.find(
    (p) =>
      p.ctaLink === `/tool/${tool.slug}` ||
      p.ctaLink === `/${tool.slug}` ||
      p.ctaLink === `/tool/${tool.id}`
  );
  if (matchedPost?.heroImage?.url && isUsableAssetUrl(matchedPost.heroImage.url)) {
    return {
      imageUrl: matchedPost.heroImage.url,
      alt: matchedPost.heroImage.alt || `${tool.name} workflow preview`,
      caption: matchedPost.heroImage.caption || tool.shortDescription
    };
  }

  let fallbackKey: EditorialImageKey = 'compression';
  if (tool.category === 'pdf-tools' || tool.fromFormat === 'PDF' || tool.toFormat === 'PDF') {
    fallbackKey = 'pdfWorkflow';
  } else if (tool.category === 'privacy-tools') {
    fallbackKey = 'privacy';
  } else if (tool.category === 'gif-video-tools') {
    fallbackKey = 'gifTimeline';
  } else if (tool.category === 'developer-tools') {
    fallbackKey = 'magicBytes';
  } else if (tool.category === 'design-tools') {
    fallbackKey = 'colorPalette';
  }

  return {
    imageUrl: EDITORIAL_IMAGES[fallbackKey],
    alt: `${tool.name} — ${tool.fromFormat} to ${tool.toFormat} client-side tool preview`,
    caption: `${tool.name} browser-local processing studio`
  };
}
