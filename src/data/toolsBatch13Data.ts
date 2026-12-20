import { ToolDefinition, FixPdfCategoryId } from '../types';

const CATEGORY_LABELS: Record<FixPdfCategoryId, string> = {
  'image-tools': 'Image Tools',
  'pdf-tools': 'PDF Tools',
  'file-converters': 'File Converters',
  'gif-video-tools': 'GIF & Video Tools',
  'privacy-tools': 'Privacy Tools',
  'design-tools': 'Design Tools',
  'developer-tools': 'Developer Tools'
};

interface Batch13ToolConfig {
  id: string;
  name: string;
  category: FixPdfCategoryId;
  fromFormat: string;
  toFormat: string;
  badge: string;
  isPopular?: boolean;
  isRecommended?: boolean;
  shortDescription: string;
  longDescription: string;
  acceptedFileTypes: string[];
  whoCanUse: { persona: string; useCase: string }[];
  whereToUse: { scenario: string; benefit: string }[];
  steps: { title: string; description: string }[];
  formatComparison: { feature: string; fromVal: string; toVal: string }[];
  shortTail: string[];
  longTail: string[];
  faq: { question: string; answer: string }[];
  limitations: string[];
  troubleshooting: { issue: string; fix: string }[];
}

function createBatch13Tool(cfg: Batch13ToolConfig): ToolDefinition {
  return {
    id: cfg.id,
    name: cfg.name,
    slug: cfg.id,
    category: cfg.category,
    categoryName: CATEGORY_LABELS[cfg.category],
    fromFormat: cfg.fromFormat,
    toFormat: cfg.toFormat,
    badge: cfg.badge,
    isPopular: cfg.isPopular ?? false,
    isRecentlyAdded: true,
    isRecommended: cfg.isRecommended ?? false,
    processingMode: 'browser-local',
    maxRecommendedSizeMb: 60,
    shortDescription: cfg.shortDescription,
    longDescription: cfg.longDescription,
    acceptedFileTypes: cfg.acceptedFileTypes,
    limitations: cfg.limitations,
    troubleshooting: cfg.troubleshooting,
    whoCanUse: cfg.whoCanUse,
    whereToUse: cfg.whereToUse,
    steps: cfg.steps.map((s, idx) => ({
      step: idx + 1,
      title: s.title,
      description: s.description
    })),
    formatComparison: cfg.formatComparison,
    seoKeywords: {
      shortTail: cfg.shortTail,
      longTail: cfg.longTail
    },
    faq: cfg.faq,
    options: {}
  };
}

export const BATCH13_NEW_TOOLS: ToolDefinition[] = [
  // 1. Circle Avatar Cropper
  createBatch13Tool({
    id: 'image-circle-crop',
    name: 'Circle Avatar Cropper',
    category: 'image-tools',
    fromFormat: 'IMG',
    toFormat: 'PNG',
    badge: 'Transparent Circle PNG',
    isPopular: true,
    isRecommended: true,
    shortDescription: 'Crop any portrait or logo into a crisp circular profile avatar PNG with transparent corners for LinkedIn, Slack, Discord, and GitHub.',
    longDescription: 'Center-crop rectangular headshots, team portraits, or company logos into balanced square circular avatars with clean 8-bit transparent alpha corners directly in browser memory—zero uploads or watermarks.',
    acceptedFileTypes: ['.jpg', '.jpeg', '.png', '.webp', 'image/*'],
    whoCanUse: [
      { persona: 'Job Seekers & Founders', useCase: 'Export polished circular headshots for email signatures, resumes, LinkedIn banners, and speaker bios.' },
      { persona: 'Community & Team Admins', useCase: 'Create uniform circular Discord icons, Slack badges, and team directory portraits.' }
    ],
    whereToUse: [
      { scenario: 'Email Signatures & Slide Decks', benefit: 'Transparent corners sit cleanly over light or dark slides with zero ugly white squares.' },
      { scenario: 'Developer & Creator Profiles', benefit: 'Instant high-res avatars sized smoothly up to 2048 px without server uploads.' }
    ],
    steps: [
      { title: 'Select Portrait or Logo', description: 'Drop any JPG, PNG, or WebP photo into the local workspace.' },
      { title: 'Apply Circular Alpha Mask', description: 'Automatically center-crops a 1:1 square and clips clean anti-aliased corners to transparency.' },
      { title: 'Download Transparent Avatar', description: 'Save the crisp PNG ready for email signatures, decks, and social profiles.' }
    ],
    formatComparison: [
      { feature: 'Corner Masking', fromVal: 'Opaque rectangular box', toVal: 'True transparent 8-bit alpha circle' },
      { feature: 'Privacy', fromVal: 'Uploaded to cloud avatar apps', toVal: 'Processed 100% locally in browser RAM' }
    ],
    shortTail: ['circle crop image', 'round profile photo maker', 'crop photo into circle png'],
    longTail: ['crop photo into transparent circle png for linkedin email signature free', 'make round avatar from headshot online without uploading'],
    faq: [
      { question: 'Are the corners truly transparent?', answer: 'Yes—output PNGs preserve an 8-bit alpha channel so corners vanish cleanly over any background color.' },
      { question: 'Does it upload my headshot to any server?', answer: 'Never. Circular clipping runs completely inside HTML5 Canvas on your device.' }
    ],
    limitations: ['Uses automatic centered square cropping; pre-crop off-center photos first in Image Cropper for custom framing.'],
    troubleshooting: [
      { issue: 'Top of head is slightly clipped', fix: 'Crop a centered square around your face in Image Cropper first, then apply Circle Avatar Cropper.' }
    ]
  }),

  // 2. Image Pixelate & Mosaic Censor
  createBatch13Tool({
    id: 'image-pixelate-mosaic',
    name: 'Image Pixelate & Mosaic Censor',
    category: 'privacy-tools',
    fromFormat: 'IMG',
    toFormat: 'PNG',
    badge: 'Irreversible Privacy Blur',
    isPopular: true,
    shortDescription: 'Pixelate screenshots, photos, license plates, or IDs into irreversible retro mosaic blocks locally in browser memory.',
    longDescription: 'Protect personal information before sharing screenshots on social media, forums, or support tickets. Unlike reversible swirl blurs, block mosaic quantization discards original fine pixel data completely inside your browser.',
    acceptedFileTypes: ['.jpg', '.jpeg', '.png', '.webp', 'image/*'],
    whoCanUse: [
      { persona: 'Privacy-Conscious Sellers', useCase: 'Obscure faces, home backgrounds, or serial numbers before posting marketplace photos.' },
      { persona: 'Designers & Retro Creators', useCase: 'Generate crisp 8-bit pixel-art mosaic textures and retro game backdrops from photos.' }
    ],
    whereToUse: [
      { scenario: 'Public Screenshot Sharing', benefit: 'Prevents accidental leaks of receipts, tracking numbers, and order details.' },
      { scenario: '8-Bit Art Direction', benefit: 'Creates clean square pixel tiles without anti-aliased smearing.' }
    ],
    steps: [
      { title: 'Drop Image to Pixelate', description: 'Load any screenshot, portrait, or document capture locally.' },
      { title: 'Apply Mosaic Quantization', description: 'Downscales and restores with nearest-neighbor sampling to discard fine detail permanently.' },
      { title: 'Download Safe PNG', description: 'Save the pixelated file with zero server upload or watermark.' }
    ],
    formatComparison: [
      { feature: 'Detail Removal', fromVal: 'Full readable text and faces', toVal: 'Coarse irreversible square blocks' },
      { feature: 'Upload Risk', fromVal: 'Cloud censors see original image', toVal: 'Zero bytes transmitted externally' }
    ],
    shortTail: ['pixelate image online', 'mosaic photo censor', '8 bit pixel art generator'],
    longTail: ['pixelate photo online free without uploading sensitive screenshot', 'convert photo to retro mosaic blocks offline browser'],
    faq: [
      { question: 'Can someone reverse mosaic pixelation?', answer: 'Original high-frequency pixel details are permanently discarded by nearest-neighbor downscaling before export.' },
      { question: 'Are sensitive screenshots kept private?', answer: 'Yes—pixelation executes 100% locally in browser RAM.' }
    ],
    limitations: ['Applies uniform mosaic across the full image; use Blur & Redact for targeted area strips.'],
    troubleshooting: [
      { issue: 'Want to hide just one line of text?', fix: 'Use our Blur & Redact tool for selective redaction boxes over specific areas.' }
    ]
  }),

  // 3. Photo Auto-Enhance & Color Fix
  createBatch13Tool({
    id: 'image-brightness-auto-enhance',
    name: 'Photo Auto-Enhance & Color Fix',
    category: 'image-tools',
    fromFormat: 'IMG',
    toFormat: 'PNG',
    badge: 'One-Click Exposure Fix',
    isPopular: true,
    shortDescription: 'Fix dark, flat, or washed-out indoor photos instantly with percentile histogram contrast stretching and gentle shadow lift.',
    longDescription: 'Rescue underexposed product photos, gray document scans, and dim phone pictures in one click. Uses outlier-resistant 1%–99% histogram contrast normalization and subtle gamma lifting directly inside your browser.',
    acceptedFileTypes: ['.jpg', '.jpeg', '.png', '.webp', 'image/*'],
    whoCanUse: [
      { persona: 'E-Commerce Sellers', useCase: 'Brighten dim kitchen-table product photos before uploading to Shopify, Etsy, or eBay.' },
      { persona: 'Students & Office Teams', useCase: 'Boost contrast on dark whiteboard or notebook phone captures so text pops cleanly.' }
    ],
    whereToUse: [
      { scenario: 'Document Scan Cleanup', benefit: 'Makes gray shadow pages crisp and legible before converting to PDF.' },
      { scenario: 'Fast Social Photo Polish', benefit: 'No complex Photoshop curves or login walls required.' }
    ],
    steps: [
      { title: 'Select Dim or Flat Photo', description: 'Drop any underexposed JPG, PNG, or WebP picture.' },
      { title: 'Analyze & Balance Exposure', description: 'Stretches true black/white points across 1%–99% luminance with gentle shadow lift.' },
      { title: 'Download Enhanced PNG', description: 'Save the brighter, higher-contrast image locally.' }
    ],
    formatComparison: [
      { feature: 'Dynamic Range', fromVal: 'Crushed shadows or muddy midtones', toVal: 'Balanced 0–255 full tonal range' },
      { feature: 'Processing Speed', fromVal: 'Heavy desktop editor launch', toVal: 'Instant browser Canvas LUT pass' }
    ],
    shortTail: ['auto enhance photo online', 'fix dark photo free', 'brighten washed out image'],
    longTail: ['fix dark underexposed product photo online free without upload', 'auto contrast brighten dim whiteboard photo in browser'],
    faq: [
      { question: 'Will bright highlights blow out to pure white?', answer: 'Our 1%–99% percentile range ignores stray dust/glare outliers to preserve highlight detail.' },
      { question: 'Does it preserve crispness?', answer: 'Yes—outputs lossless PNG at the exact original resolution.' }
    ],
    limitations: ['Extreme backlighting or clipped pure-white glare cannot recover missing camera sensor data.'],
    troubleshooting: [
      { issue: 'Image already looks well-lit', fix: 'Use Brightness & Contrast or Sharpen instead for tiny manual tweaks.' }
    ]
  }),

  // 4. Photo Vignette & Focus Frame
  createBatch13Tool({
    id: 'image-vignette-studio',
    name: 'Photo Vignette & Focus Frame',
    category: 'design-tools',
    fromFormat: 'IMG',
    toFormat: 'JPG',
    badge: 'Cinema Edge Framing',
    shortDescription: 'Add smooth radial edge darkening to draw viewer eyes straight toward the center of portraits, thumbnails, and hero shots.',
    longDescription: 'Create editorial magazine warmth and cinematic YouTube thumbnail focus by applying a feathered radial vignette over any photograph locally in browser Canvas—no heavy design app required.',
    acceptedFileTypes: ['.jpg', '.jpeg', '.png', '.webp', 'image/*'],
    whoCanUse: [
      { persona: 'YouTubers & Podcasters', useCase: 'Keep distracting corners quiet so titles and faces jump off thumbnails.' },
      { persona: 'Photographers & Designers', useCase: 'Frame product hero photography and portfolio portraits smoothly.' }
    ],
    whereToUse: [
      { scenario: 'Thumbnail & Blog Cover Prep', benefit: 'Soft corner shading boosts white headline contrast on cover images.' },
      { scenario: 'Portrait Mood Grading', benefit: 'Adds natural studio falloff in seconds offline.' }
    ],
    steps: [
      { title: 'Upload Hero or Portrait Photo', description: 'Pick any JPG, PNG, or WebP picture.' },
      { title: 'Render Radial Vignette', description: 'Feathers smooth dark edge falloff keeping the central 56% crisp and untouched.' },
      { title: 'Download Framed JPG', description: 'Exports compact high-quality JPG ready for publishing.' }
    ],
    formatComparison: [
      { feature: 'Visual Focus', fromVal: 'Busy bright corners compete with subject', toVal: 'Feathered dark edges guide eye to center' },
      { feature: 'Output Format', fromVal: 'Raw heavy camera file', toVal: 'Balanced 92%-quality JPG' }
    ],
    shortTail: ['add vignette to photo', 'vignette effect online', 'photo edge darkening tool'],
    longTail: ['add dark vignette border to youtube thumbnail photo free browser', 'apply smooth cinema vignette effect online no watermark'],
    faq: [
      { question: 'Does the vignette cover the center subject?', answer: 'No—the inner 56% radial zone stays completely clear and transparent.' },
      { question: 'Can I compress the thumbnail afterwards?', answer: 'Yes—pass directly into Compress Image to 100 KB or Optimization Studio for WebP export.' }
    ],
    limitations: ['Centered radial gradient works best when your main subject sits near the middle frame.'],
    troubleshooting: [
      { issue: 'Want vintage brown film tones too?', fix: 'Chain the image through Sepia Tone & Vintage Film Studio first.' }
    ]
  }),

  // 5. Image Posterize & Flat Art Tool
  createBatch13Tool({
    id: 'image-posterize-popart',
    name: 'Image Posterize & Flat Art Tool',
    category: 'design-tools',
    fromFormat: 'IMG',
    toFormat: 'PNG',
    badge: 'Pop-Art & Screen Print',
    shortDescription: 'Transform photos into bold flat-tone poster art (5 color bands per channel) for screen printing, stencils, and vinyl decals.',
    longDescription: 'Quantize smooth photographic gradients into crisp graphic color steps right inside browser Canvas. Perfect for Warhol-style posters, album covers, stencil prep, and simplifying artwork before tracing into SVG vectors.',
    acceptedFileTypes: ['.jpg', '.jpeg', '.png', '.webp', 'image/*'],
    whoCanUse: [
      { persona: 'Merch & Screen-Print Artists', useCase: 'Simplify continuous-tone photos into clean flat color regions for silkscreen layers.' },
      { persona: 'Illustrators & Vector Designers', useCase: 'Pre-simplify photos before running JPG/PNG to SVG vector tracing.' }
    ],
    whereToUse: [
      { scenario: 'Poster & Album Art Creation', benefit: 'Produces instant bold pop-art aesthetics without Photoshop filters.' },
      { scenario: 'Clean SVG Vector Prep', benefit: 'Reduces noisy shading so vector tracers generate far fewer stray paths.' }
    ],
    steps: [
      { title: 'Drop Your Photo or Graphic', description: 'Select any color photograph or illustration.' },
      { title: 'Quantize Color Bands', description: 'Maps each RGB channel cleanly into 5 balanced flat intensity steps.' },
      { title: 'Download Crisp PNG', description: 'Exports lossless PNG ready for printing or SVG vectorizing.' }
    ],
    formatComparison: [
      { feature: 'Color Gradients', fromVal: '256 smooth noisy tones per channel', toVal: '5 crisp graphic poster bands per channel' },
      { feature: 'Vector Readiness', fromVal: 'Poor (millions of stray curves)', toVal: 'Much cleaner flat shapes for tracing' }
    ],
    shortTail: ['posterize image online', 'pop art photo converter', 'reduce photo color bands'],
    longTail: ['posterize photo to flat color bands for screen printing free', 'turn photo into retro pop art poster online without upload'],
    faq: [
      { question: 'Does posterizing keep sharp edges?', answer: 'Yes—output exports as lossless PNG so flat color boundaries stay crisp without JPG ringing.' },
      { question: 'Can I turn a posterized photo into an SVG cut file?', answer: 'Yes—drop the exported PNG directly into fixpdf PNG to SVG Converter.' }
    ],
    limitations: ['Busy micro-textures (like foliage) flatten dramatically into stylized mosaic patches.'],
    troubleshooting: [
      { issue: 'Want pure black-and-white stencil instead?', fix: 'Use Binary Threshold for strict 2-tone ink stencils.' }
    ]
  }),

  // 6. Reverse PDF Page Order
  createBatch13Tool({
    id: 'pdf-reverse-pages',
    name: 'Reverse PDF Page Order',
    category: 'pdf-tools',
    fromFormat: 'PDF',
    toFormat: 'PDF',
    badge: 'Lossless Vector Reorder',
    isPopular: true,
    isRecommended: true,
    shortDescription: 'Flip backwards scanned PDF stacks into exact reading order (page N down to page 1) losslessly without re-rasterizing text.',
    longDescription: 'Scanned a book or stack of receipts from back to front by mistake? Reverse every page in one click using pdf-lib vector page copying inside browser memory—fonts, selectable text, and crisp vector lines stay 100% intact.',
    acceptedFileTypes: ['.pdf', 'application/pdf'],
    whoCanUse: [
      { persona: 'Office & Admin Teams', useCase: 'Fix feeder-scanner jobs output in reverse stacking order in seconds.' },
      { persona: 'Students & Researchers', useCase: 'Restore flipped lecture packet PDFs without uploading exams or notes.' }
    ],
    whereToUse: [
      { scenario: 'Backwards ADF Duplex Scans', benefit: 'Instantly flips pages 1–50 into proper sequential order.' },
      { scenario: 'Confidential Legal Packets', benefit: 'Zero cloud uploads—vector page copying executes locally in RAM.' }
    ],
    steps: [
      { title: 'Load Your Backwards PDF', description: 'Drop any multi-page PDF directly into browser memory.' },
      { title: 'Reverse Page Sequence', description: 'Copies original vector page trees in reverse order (last page first).' },
      { title: 'Download Corrected PDF', description: 'Save the properly ordered PDF with text searchability untouched.' }
    ],
    formatComparison: [
      { feature: 'Page Sequence', fromVal: 'Last page first (N → 1)', toVal: 'Proper reading order (1 → N)' },
      { feature: 'Text & Vector Fidelity', fromVal: 'Unchanged original streams', toVal: '100% lossless vector copy (no blur)' }
    ],
    shortTail: ['reverse pdf pages', 'flip pdf page order', 'reverse pdf online free'],
    longTail: ['reverse pdf page order backwards scan online free no upload', 'reorder pdf from last page to first without adobe acrobat'],
    faq: [
      { question: 'Does reversing pages reduce print quality or blur text?', answer: 'Never—pdf-lib copies the original page objects directly without converting them to images.' },
      { question: 'Are confidential contracts uploaded anywhere?', answer: 'No. Every byte stays inside local device RAM.' }
    ],
    limitations: ['Encrypted owner-locked PDFs requiring a user open password must be unlocked before processing.'],
    troubleshooting: [
      { issue: 'Only a few pages are out of order', fix: 'Use PDF Organizer to drag individual page thumbnails manually.' }
    ]
  }),

  // 7. Extract Odd PDF Pages
  createBatch13Tool({
    id: 'pdf-extract-odd-even',
    name: 'Extract Odd PDF Pages',
    category: 'pdf-tools',
    fromFormat: 'PDF',
    toFormat: 'PDF',
    badge: 'Manual Duplex Print',
    shortDescription: 'Extract odd-numbered PDF pages (1, 3, 5…) losslessly for manual double-sided home printing, proofing, and booklet prep.',
    longDescription: 'Print double-sided packets cleanly on single-sided home or office printers by pulling every odd page into a crisp standalone PDF without uploading sensitive statements or course packs.',
    acceptedFileTypes: ['.pdf', 'application/pdf'],
    whoCanUse: [
      { persona: 'Home & Small Office Printers', useCase: 'Print odd fronts first on non-duplex laser and inkjet printers.' },
      { persona: 'Publishers & Teachers', useCase: 'Inspect front/right-hand book spreads separately before final binding.' }
    ],
    whereToUse: [
      { scenario: 'Manual Double-Sided Printing', benefit: 'Zero manual page-range typing errors like "1,3,5,7,9,11...".' },
      { scenario: 'Clean Handout Collation', benefit: 'Preserves original fonts, hyperlinks, and vector graphics losslessly.' }
    ],
    steps: [
      { title: 'Select Multi-Page PDF', description: 'Drop your textbook, invoice batch, or booklet PDF locally.' },
      { title: 'Extract Odd Pages', description: 'Automatically copies pages 1, 3, 5, 7… into a clean new vector PDF.' },
      { title: 'Download & Print', description: 'Save the ready-to-print odd-page PDF with zero watermarks.' }
    ],
    formatComparison: [
      { feature: 'Manual Page Typing', fromVal: 'Error-prone comma lists', toVal: 'Automatic odd-index extraction' },
      { feature: 'Document Fidelity', fromVal: 'Original PDF vector pages', toVal: '100% lossless vector copy' }
    ],
    shortTail: ['extract odd pdf pages', 'print odd pages pdf', 'split odd pages pdf'],
    longTail: ['extract only odd numbered pages from pdf for manual duplex printing free', 'separate odd pdf pages offline without adobe acrobat'],
    faq: [
      { question: 'Does it keep searchable text and vector fonts?', answer: 'Yes—pages are copied directly as native PDF objects with zero raster blurring.' },
      { question: 'What if I need custom page ranges instead?', answer: 'Use Split PDF or PDF Organizer to select specific pages manually.' }
    ],
    limitations: ['A single-page PDF will output page 1 unchanged.'],
    troubleshooting: [
      { issue: 'Want backwards order for stacking on printer?', fix: 'Chain the extracted PDF through Reverse PDF Page Order.' }
    ]
  }),

  // 8. JSON Pretty Formatter & Validator
  createBatch13Tool({
    id: 'json-formatter-minifier',
    name: 'JSON Pretty Formatter & Validator',
    category: 'developer-tools',
    fromFormat: 'JSON',
    toFormat: 'JSON',
    badge: 'Syntax Check & 2-Space',
    isPopular: true,
    shortDescription: 'Validate JSON syntax, catch trailing commas or broken quotes, and pretty-print raw API responses into readable 2-space JSON locally.',
    longDescription: 'Inspect minified REST API payloads, package manifests, or webhook logs safely inside your browser without pasting secret tokens or customer emails into server-backed JSON formatters.',
    acceptedFileTypes: ['.json', '.txt', 'application/json', 'text/plain'],
    whoCanUse: [
      { persona: 'Backend & Frontend Developers', useCase: 'Debug minified webhook payloads and verify exact syntax errors instantaneously.' },
      { persona: 'QA & SEO Engineers', useCase: 'Validate Schema.org JSON-LD blocks before deploying structured data.' }
    ],
    whereToUse: [
      { scenario: 'Private Production Log Debugging', benefit: 'Zero risk of leaking auth tokens or PII to cloud formatter sites.' },
      { scenario: 'Config & Manifest Formatting', benefit: 'Outputs crisp UTF-8 2-space indented JSON ready for Git diffs.' }
    ],
    steps: [
      { title: 'Upload or Drop JSON File', description: 'Load any minified or raw .json / .txt API response.' },
      { title: 'Validate & Pretty-Print', description: 'Parses strictly with native JSON.parse() and formats readable 2-space indentation.' },
      { title: 'Download Validated JSON', description: 'Inspect formatted preview or download clean .json output.' }
    ],
    formatComparison: [
      { feature: 'Readability', fromVal: 'Single-line unreadable blob', toVal: 'Clean 2-space nested hierarchy' },
      { feature: 'Error Detection', fromVal: 'Silent crashes in production', toVal: 'Exact parser error reported instantly' }
    ],
    shortTail: ['json formatter', 'json validator offline', 'pretty print json free'],
    longTail: ['format and validate minified json api response offline without upload', 'check json syntax errors privately in browser'],
    faq: [
      { question: 'Does it upload my API payloads or secret keys?', answer: 'Never. Parsing and formatting run strictly inside local JavaScript memory.' },
      { question: 'Can I turn validated JSON into CSV or XML afterwards?', answer: 'Yes—use JSON to CSV or JSON to XML in fixpdf Developer Tools.' }
    ],
    limitations: ['Standard RFC 8259 JSON forbids comments and trailing commas; parser will flag them explicitly.'],
    troubleshooting: [
      { issue: 'Unexpected token error', fix: 'Check for trailing commas after the final array item or unquoted property names.' }
    ]
  }),

  // 9. CSV to Markdown Table Converter
  createBatch13Tool({
    id: 'csv-to-markdown-table',
    name: 'CSV to Markdown Table Converter',
    category: 'developer-tools',
    fromFormat: 'CSV',
    toFormat: 'MD',
    badge: 'GitHub & Notion Ready',
    isRecommended: true,
    shortDescription: 'Convert Excel and Google Sheets CSV exports into clean GitHub Flavored Markdown pipe tables for READMEs, Notion, and AI prompts.',
    longDescription: 'Stop manually typing pipe characters for documentation tables. Parses quoted RFC-4180 CSV cells safely, escapes embedded pipes, and generates clean Markdown tables locally in browser memory.',
    acceptedFileTypes: ['.csv', '.txt', 'text/csv', 'text/plain'],
    whoCanUse: [
      { persona: 'Software Engineers & Tech Writers', useCase: 'Turn benchmark CSV exports into crisp GitHub README and PR comparison tables.' },
      { persona: 'Analysts & AI Prompt Builders', useCase: 'Paste clean Markdown tables straight into Obsidian, Notion, or LLM chats.' }
    ],
    whereToUse: [
      { scenario: 'Open-Source Documentation', benefit: 'Produces valid GFM pipe tables with automatic column normalization.' },
      { scenario: 'Confidential Data Summarization', benefit: 'Zero external server uploads—safe for internal pricing or KPI sheets.' }
    ],
    steps: [
      { title: 'Select CSV Spreadsheet Export', description: 'Drop any comma-separated .csv exported from Excel or Sheets.' },
      { title: 'Build Markdown Table', description: 'Parses quoted commas, escapes pipe characters, and inserts clean --- header dividers.' },
      { title: 'Copy or Download .md File', description: 'Paste directly into GitHub, Notion, Obsidian, or blog editors.' }
    ],
    formatComparison: [
      { feature: 'GitHub / Notion Display', fromVal: 'Raw unreadable comma text', toVal: 'Formatted responsive pipe table' },
      { feature: 'Quoted Commas', fromVal: 'Breaks naive split(",") tools', toVal: 'Properly handled via RFC-4180 parser' }
    ],
    shortTail: ['csv to markdown table', 'excel csv to md table', 'markdown table generator csv'],
    longTail: ['convert csv export to github flavored markdown table offline free', 'turn spreadsheet csv into clean markdown table for readme or chatgpt'],
    faq: [
      { question: 'Are commas inside quotes handled properly?', answer: 'Yes—our RFC-4180 parser keeps quoted text like "Paris, France" inside one single table cell.' },
      { question: 'Does it also escape pipe characters inside cells?', answer: 'Yes—literal | symbols are escaped to \\| so your Markdown columns stay aligned.' }
    ],
    limitations: ['Designed for standard comma-delimited CSV files; export semicolon-delimited files as standard UTF-8 CSV first.'],
    troubleshooting: [
      { issue: 'Want HTML instead of Markdown?', fix: 'Chain the exported .md file straight into Markdown to HTML Converter.' }
    ]
  }),

  // 10. YAML to JSON Converter
  createBatch13Tool({
    id: 'yaml-to-json',
    name: 'YAML to JSON Converter',
    category: 'developer-tools',
    fromFormat: 'YAML',
    toFormat: 'JSON',
    badge: 'DevOps & Config Safe',
    isPopular: true,
    shortDescription: 'Parse Docker Compose, GitHub Actions, Kubernetes, and config YAML files into valid formatted JSON locally with zero uploads.',
    longDescription: 'Convert nested YAML mappings, lists, booleans, numbers, quoted strings, and stripped comments into clean 2-space JSON strictly inside browser RAM—never expose CI/CD configs or infrastructure manifests to online converters.',
    acceptedFileTypes: ['.yaml', '.yml', '.txt', 'application/x-yaml', 'text/plain'],
    whoCanUse: [
      { persona: 'DevOps & Cloud Engineers', useCase: 'Convert private GitHub Actions, Docker Compose, or Helm YAML snippets into JSON.' },
      { persona: 'Full-Stack Developers', useCase: 'Inspect OpenAPI/Swagger configs quickly without installing Python or CLI tools.' }
    ],
    whereToUse: [
      { scenario: 'Private Infrastructure Manifests', benefit: 'Zero cloud upload protects internal hostnames, env keys, and service maps.' },
      { scenario: 'API Schema Translation', benefit: 'Clean UTF-8 2-space JSON output ready for validation or scripting.' }
    ],
    steps: [
      { title: 'Drop Your .yaml or .yml File', description: 'Load Docker, Kubernetes, CI, or OpenAPI YAML config files.' },
      { title: 'Parse YAML Hierarchy', description: 'Resolves indentation nesting, arrays, comments, booleans, and numeric scalars.' },
      { title: 'Download Formatted JSON', description: 'Save valid JSON ready for tools, validators, or JSON to CSV.' }
    ],
    formatComparison: [
      { feature: 'Syntax Style', fromVal: 'Whitespace-sensitive YAML', toVal: 'Strict bracketed RFC 8259 JSON' },
      { feature: 'API Compatibility', fromVal: 'Requires YAML parser library', toVal: 'Native JSON.parse() everywhere' }
    ],
    shortTail: ['yaml to json', 'yml to json offline', 'convert yaml to json free'],
    longTail: ['convert docker compose yaml to json locally without uploading', 'parse github actions yml file to formatted json browser'],
    faq: [
      { question: 'Does it preserve numbers and booleans?', answer: 'Yes—true/false, null, integers, and decimals convert to native JSON types automatically.' },
      { question: 'Are YAML comments stripped cleanly?', answer: 'Yes—# comments outside quotes are removed so output is always strict valid JSON.' }
    ],
    limitations: ['Advanced YAML anchors/aliases (&amp;anchor / *alias) and multi-document streams should be split into single documents first.'],
    troubleshooting: [
      { issue: 'Nested keys look flat', fix: 'Verify consistent space indentation (no mixed tabs and spaces) in the source YAML.' }
    ]
  })
];
