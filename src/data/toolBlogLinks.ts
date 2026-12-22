/**
 * Lightweight static mapping from every tool slug (118 tools) to its primary dedicated blog guide
 * and total related guide count across 215 published guides (Updated 2026-12-20)
 * so category grids and HTML sitemaps stay ultra-fast on mobile without loading full article bodies.
 */

export interface ToolLinkedBlogMeta {
  slug: string;
  title: string;
  readTime: string;
  guideCount: number;
}

export const TOOL_PRIMARY_BLOG_MAP: Record<string, ToolLinkedBlogMeta> = {
  "pdf-to-png": {
    "slug": "ultimate-guide-pdf-to-png-300-dpi",
    "title": "The Ultimate Guide to PDF to PNG Conversion at 300 & 600 DPI: Why Client-Side Vector Extraction Beats Cloud Uploads",
    "readTime": "12 min read (2,450 words)",
    "guideCount": 26
  },
  "pdf-to-svg": {
    "slug": "convert-pdf-to-svg-vector-perfection",
    "title": "Converting PDF to SVG Without Quality Loss: How Web Vector Parsers Render Infinite-Resolution Typography",
    "readTime": "13 min read (2,340 words)",
    "guideCount": 11
  },
  "png-to-webp": {
    "slug": "avif-vs-webp-vs-png-2026-benchmark",
    "title": "AVIF vs WebP vs PNG in 2026: Definitive Compression Benchmarks, Core Web Vitals Impact & Browser Support",
    "readTime": "14 min read (2,850 words)",
    "guideCount": 30
  },
  "jpg-to-png": {
    "slug": "jpg-to-png-stop-generation-loss-editing-guide",
    "title": "JPG to PNG Conversion Explained: Stopping JPEG Generation Loss During Editing & Scrubbing EXIF Metadata",
    "readTime": "9 min read",
    "guideCount": 5
  },
  "svg-to-png": {
    "slug": "svg-to-png-converter-email-signatures-opengraph-guide",
    "title": "SVG to PNG Conversion Guide: Exporting Anti-Aliased Logos for Email Signatures, OpenGraph Cards & Dark Mode",
    "readTime": "9 min read",
    "guideCount": 18
  },
  "png-to-ico": {
    "slug": "convert-png-to-ico-256x256-online-free-browser-guide",
    "title": "Convert PNG to ICO 256x256 Online Free: Browser-Local Favicon & Windows Icon Guide",
    "readTime": "12 min read",
    "guideCount": 11
  },
  "image-to-pdf": {
    "slug": "combine-camera-photos-of-homework-or-receipts-into-one-clean-pdf",
    "title": "How to Combine Multiple Camera Photos of Homework, Notes or Receipts Into One Clean PDF Free",
    "readTime": "8 min read",
    "guideCount": 33
  },
  "image-compress": {
    "slug": "compresseur-image-intelligent-convertir-mo-en-ko",
    "title": "Compresseur d'Image Intelligent : Comment Convertir les Mo en Ko Sans Perte de Qualité pour Portails Administratifs et E-mails",
    "readTime": "13 min read",
    "guideCount": 9
  },
  "image-matrix-art": {
    "slug": "image-to-matrix-code-ascii-art-generator-guide",
    "title": "Matrix Code & ASCII Art Generator Guide: Turn Portraits & Logos into Glowing Digital Rain Characters",
    "readTime": "9 min read",
    "guideCount": 4
  },
  "pdf-to-jpg": {
    "slug": "convert-multi-page-pdf-to-jpg-images-for-instagram-slides-free",
    "title": "How to Convert a Multi-Page PDF Into Sharp JPG Images for Instagram & LinkedIn Carousel Slides (Free, Browser-Local)",
    "readTime": "8 min read",
    "guideCount": 8
  },
  "png-to-svg": {
    "slug": "trace-black-and-white-png-sketch-or-signature-to-clean-svg-vector",
    "title": "How to Trace a Black-and-White PNG Logo, Sketch or Handwritten Signature Into a Clean SVG Vector (Free)",
    "readTime": "8 min read",
    "guideCount": 21
  },
  "webp-to-png": {
    "slug": "convert-downloaded-webp-product-photos-to-png-for-powerpoint-offline",
    "title": "How to Convert Downloaded .WebP Images to Transparent PNG for PowerPoint, Word & Older Editors (Offline)",
    "readTime": "7 min read",
    "guideCount": 9
  },
  "jpg-to-webp": {
    "slug": "jpg-to-webp-converter-core-web-vitals-lcp-compression-guide",
    "title": "JPG to WebP Converter Guide: Cut Image Payload 35% to Boost Core Web Vitals & LCP Scores",
    "readTime": "11 min read",
    "guideCount": 7
  },
  "image-resize": {
    "slug": "resize-ecommerce-product-photos-to-exact-pixels-for-shopify-etsy-batch",
    "title": "How to Batch Resize Product Photos to Exact Pixel Dimensions for Shopify, Etsy & Amazon (Without Distortion)",
    "readTime": "8 min read",
    "guideCount": 27
  },
  "image-crop": {
    "slug": "crop-headshot-or-id-card-photo-to-exact-aspect-ratio-without-blur",
    "title": "How to Crop a Portrait Headshot or ID Card Photo to Exact Passport & LinkedIn Aspect Ratios (Free, Private)",
    "readTime": "7 min read",
    "guideCount": 32
  },
  "image-grayscale": {
    "slug": "image-grayscale-converter-black-and-white-luminance-guide",
    "title": "Image Grayscale Converter Guide: Create Clean Black & White Photos, Ink-Saving Scans & Monochrome Archives",
    "readTime": "10 min read",
    "guideCount": 12
  },
  "image-rotate": {
    "slug": "image-rotate-online-fix-upside-down-sideways-photos-guide",
    "title": "Rotate Sideways or Upside-Down Photos Online Free & Bake EXIF Orientation Permanently Into Pixels",
    "readTime": "10 min read",
    "guideCount": 10
  },
  "image-to-bmp": {
    "slug": "image-to-24-bit-bmp-converter-arduino-epaper-guide",
    "title": "Image to BMP Converter Guide: Export Uncompressed 24-Bit DIB Bitmaps for Arduino, E-Paper & Legacy Software",
    "readTime": "9 min read",
    "guideCount": 5
  },
  "fill-and-sign-pdf": {
    "slug": "sign-pdf-contract-on-laptop-or-phone-without-account-or-upload",
    "title": "How to Sign a PDF Form or Contract on Laptop or Phone Without Creating an Account or Uploading",
    "readTime": "8 min read",
    "guideCount": 14
  },
  "crop-pdf-margins": {
    "slug": "trimming-pdf-margins-white-space-optimize-ereaders-tablets-printing",
    "title": "Trimming PDF Margins and White Space: Optimizing Digital Documents for E-Readers, Tablets, and Clean Printing",
    "readTime": "13 min read (2,550 words)",
    "guideCount": 14
  },
  "merge-pdf": {
    "slug": "combine-resume-and-cover-letter-into-one-pdf-free",
    "title": "How to Combine Resume and Cover Letter Into One PDF Free (No Sign-Up, Under 2 MB)",
    "readTime": "8 min read",
    "guideCount": 28
  },
  "split-pdf": {
    "slug": "split-large-pdf-by-page-range-without-uploading-free",
    "title": "How to Split a Large PDF Into Smaller Files by Page Range Without Uploading Anything",
    "readTime": "8 min read",
    "guideCount": 11
  },
  "delete-pdf-pages": {
    "slug": "delete-unwanted-pages-from-pdf-contract-before-emailing-free",
    "title": "How to Delete Unwanted Pages From a PDF Before Emailing (No Sign-Up, Zero Uploads)",
    "readTime": "7 min read",
    "guideCount": 14
  },
  "rotate-pdf": {
    "slug": "rotate-upside-down-scanned-pdf-pages-and-save-permanently-free",
    "title": "How to Rotate Sideways or Upside-Down Scanned PDF Pages & Save Permanently (Free, No Signup)",
    "readTime": "7 min read",
    "guideCount": 11
  },
  "watermark-pdf": {
    "slug": "add-confidential-watermark-to-pdf-proposal-before-sending-free",
    "title": "How to Add a \"CONFIDENTIAL\" or \"DRAFT\" Watermark to a PDF Proposal Without Uploading Files",
    "readTime": "7 min read",
    "guideCount": 7
  },
  "pdf-to-text": {
    "slug": "extract-clean-plain-text-from-bank-statement-or-syllabus-pdf-free",
    "title": "How to Extract Clean Copyable Plain Text From Bank Statements, Syllabi & Reports Offline (Free PDF to TXT)",
    "readTime": "7 min read",
    "guideCount": 11
  },
  "pdf-metadata-editor": {
    "slug": "how-to-remove-your-name-and-software-history-from-pdf-properties-free",
    "title": "How to Remove Your Author Name and Software History From PDF File Properties (Zero Upload)",
    "readTime": "8 min read",
    "guideCount": 20
  },
  "pdf-page-numberer": {
    "slug": "add-bates-stamps-and-page-numbers-to-legal-discovery-pdf-locally",
    "title": "How to Add Sequential Bates Stamps & Page Numbers to Legal Discovery PDFs Without Cloud Uploads",
    "readTime": "8 min read",
    "guideCount": 21
  },
  "pdf-flatten": {
    "slug": "how-to-fix-a-pdf-that-wont-open-on-iphone-or-safari",
    "title": "How to Fix a PDF That Won't Open on iPhone, iPad, or Safari (Free, Works in Browser)",
    "readTime": "9 min read",
    "guideCount": 20
  },
  "pdf-grayscale": {
    "slug": "pdf-grayscale-converter-black-and-white-print-ink-saver-guide",
    "title": "PDF Grayscale Converter Guide: Strip Heavy CMYK Color Layers to Cut Print Toner Costs & File Size",
    "readTime": "10 min read",
    "guideCount": 14
  },
  "pdf-invert-colors": {
    "slug": "pdf-invert-colors-dark-mode-night-study-accessibility-guide",
    "title": "Invert PDF Colors Guide: Create High-Contrast Dark Mode PDFs for Night Study, Accessibility & OLED Reading",
    "readTime": "10 min read",
    "guideCount": 5
  },
  "pdf-page-reorder": {
    "slug": "pdf-page-reorder-reverse-arrange-pages-browser-guide",
    "title": "Reverse & Reorder PDF Pages Online Free Without Uploading Sensitive Tax, Legal & School Documents",
    "readTime": "11 min read",
    "guideCount": 6
  },
  "image-exif-stripper": {
    "slug": "how-to-remove-gps-camera-metadata-from-photos-exif-privacy-guide",
    "title": "How to Remove GPS and Camera Metadata from Photos Before Sharing Online: An Investigative Guide to EXIF Privacy",
    "readTime": "14 min read (2,600 words)",
    "guideCount": 5
  },
  "image-aspect-ratio-padder": {
    "slug": "image-aspect-ratio-padder-make-photo-square-without-cropping",
    "title": "Make Photos Square Without Cropping: Instagram 1:1, 4:5 & Marketplace Aspect Ratio Padding Guide",
    "readTime": "10 min read",
    "guideCount": 15
  },
  "image-color-inverter": {
    "slug": "image-color-inverter-negative-effect-dark-mode-assets",
    "title": "Invert Image Colors Online Free: Convert Light Diagrams, Film Negatives & White Logos for Dark Mode",
    "readTime": "10 min read",
    "guideCount": 5
  },
  "image-sepia-vintage": {
    "slug": "sepia-tone-vintage-photo-filter-converter-guide",
    "title": "Sepia Tone & Vintage Film Studio Guide: Give Digital Photos Authentic Warm Antique Print Tones Online",
    "readTime": "8 min read",
    "guideCount": 5
  },
  "image-brightness-contrast": {
    "slug": "image-brightness-contrast-fix-dark-photos-dim-scans-online",
    "title": "Fix Dark Underexposed Photos & Dim Document Scans Online Free Without Heavy Desktop Software",
    "readTime": "11 min read",
    "guideCount": 10
  },
  "image-threshold-binary": {
    "slug": "1-bit-binary-black-and-white-stencil-converter-guide",
    "title": "1-Bit Binary Stencil Maker Guide: Convert Photos into Crisp Black & White Silhouettes for Laser Cutters & Cricut",
    "readTime": "9 min read",
    "guideCount": 10
  },
  "image-blur-redact": {
    "slug": "blur-sensitive-text-and-account-numbers-on-screenshots-locally",
    "title": "How to Blur Sensitive Text, Emails & Account Numbers on Screenshots Safely Before Sending",
    "readTime": "8 min read",
    "guideCount": 10
  },
  "image-sharpen-unsharp": {
    "slug": "image-sharpen-unsharp-mask-blurry-photos-text-clarity",
    "title": "Sharpen Slightly Blurry Photos & Text Screenshots Online Free Without AI Hallucination Artifacts",
    "readTime": "11 min read",
    "guideCount": 9
  },
  "image-dpi-density-changer": {
    "slug": "how-to-change-an-image-to-300-dpi-for-amazon-kdp-or-book-printing-free",
    "title": "How to Change Any PNG or JPG Image to 300 DPI for Print & Amazon KDP (Free, In Browser)",
    "readTime": "8 min read",
    "guideCount": 11
  },
  "image-border-polaroid": {
    "slug": "polaroid-photo-frame-and-gallery-border-maker-guide",
    "title": "Custom Border & Polaroid Frame Studio Guide: Add Gallery Passe-Partout Margins & Vintage Frames Without Cropping",
    "readTime": "8 min read",
    "guideCount": 6
  },
  "image-watermark-overlay": {
    "slug": "batch-image-watermark-overlay-brand-logo-text-stamps-browser-guide",
    "title": "Batch Image Watermark Guide: Protect Photography Proofs & Product Galleries With Tiled or Corner Brand Stamps",
    "readTime": "10 min read",
    "guideCount": 7
  },
  "image-flip-mirror": {
    "slug": "image-flip-mirror-horizontal-vertical-selfie-reversal-guide",
    "title": "Flip & Mirror Images Horizontally Online Without Quality Loss: Fix Mirrored Selfies, Signs & Stencils",
    "readTime": "10 min read",
    "guideCount": 5
  },
  "image-color-tint-duotone": {
    "slug": "duotone-matrix-green-tint-photo-generator-guide",
    "title": "Duotone & Matrix Green Tint Studio Guide: Create Cyberpunk Emerald & Editorial Two-Tone Art Without Photoshop",
    "readTime": "8 min read",
    "guideCount": 6
  },
  "image-transparent-png-maker": {
    "slug": "remove-white-background-from-png-logo-for-free-in-browser",
    "title": "How to Make a White Background Transparent on a Logo or Signature PNG Without Photoshop",
    "readTime": "8 min read",
    "guideCount": 17
  },
  "smart-assistant": {
    "slug": "smart-file-assistant-magic-bytes-fix-wrong-file-extension-guide",
    "title": "How Magic Bytes Expose Disguised WebP, AVIF & Renamed Downloads Before Upload Forms Reject Them",
    "readTime": "10 min read",
    "guideCount": 10
  },
  "website-image-audit": {
    "slug": "how-to-find-oversized-images-and-missing-alt-tags-hurting-page-speed",
    "title": "How to Audit Any Webpage for Missing ALT Text and Oversized LCP Hero Images (Free)",
    "readTime": "9 min read",
    "guideCount": 19
  },
  "optimization-studio": {
    "slug": "convert-shopify-and-wordpress-images-to-webp-avif-for-lcp",
    "title": "How to Convert Heavy Website Images to WebP & AVIF to Fix Google PageSpeed LCP Warnings Free",
    "readTime": "9 min read",
    "guideCount": 21
  },
  "compress-image-to-100kb": {
    "slug": "compress-passport-and-visa-photo-under-100kb-without-blur",
    "title": "How to Compress a Passport or Visa Photo Under 100 KB Without Making Your Face Blurry",
    "readTime": "8 min read",
    "guideCount": 34
  },
  "bulk-image-converter": {
    "slug": "bulk-image-converter-convert-hundreds-photos-webp-jpg-png-zip-guide",
    "title": "Bulk Image Converter Guide: Transcode Entire Asset Folders to WebP, AVIF, PNG or JPG in One Private ZIP",
    "readTime": "11 min read",
    "guideCount": 10
  },
  "resize-image-for-instagram": {
    "slug": "social-media-image-resizer-instagram-youtube-linkedin-sizes-guide",
    "title": "Social Media Image Size & Aspect Ratio Guide: Exporting Sharp 4:5 Instagram, 16:9 YouTube & LinkedIn Banners",
    "readTime": "10 min read",
    "guideCount": 9
  },
  "remove-image-metadata": {
    "slug": "remove-hidden-gps-location-from-iphone-android-photos-before-posting",
    "title": "How to Remove Hidden GPS Location & Camera Metadata From iPhone & Android Photos Before Posting",
    "readTime": "8 min read",
    "guideCount": 37
  },
  "heic-to-jpg": {
    "slug": "convert-iphone-heic-photos-to-jpg-for-windows-and-portals-offline",
    "title": "How to Convert iPhone HEIC Photos to JPG for Windows PC & Upload Portals Without Cloud Uploads",
    "readTime": "8 min read",
    "guideCount": 8
  },
  "pdf-compress": {
    "slug": "compress-pdf-for-email-attachment-under-10mb-or-25mb-free",
    "title": "How to Compress a PDF for Email Attachments Under 10 MB or 25 MB Without Cloud Links",
    "readTime": "8 min read",
    "guideCount": 25
  },
  "pdf-organizer": {
    "slug": "how-to-rearrange-rotate-and-delete-pages-in-one-pdf-without-adobe",
    "title": "How to Rearrange, Rotate, and Delete PDF Pages Before Submitting Forms (No Adobe, Zero Upload)",
    "readTime": "8 min read",
    "guideCount": 19
  },
  "ocr-extract-text": {
    "slug": "extract-text-from-scanned-pdf-invoice-offline-without-adobe-acrobat",
    "title": "How to Extract Editable Text From a Scanned PDF Invoice or Receipt Without Adobe Acrobat",
    "readTime": "9 min read",
    "guideCount": 18
  },
  "favicon-generator": {
    "slug": "how-to-generate-favicon-ico-apple-touch-icon-and-manifest-pack-free",
    "title": "How to Generate a Complete Website Favicon Pack (ICO, Apple Touch Icon & Manifest) Free",
    "readTime": "8 min read",
    "guideCount": 8
  },
  "app-icon-generator": {
    "slug": "generate-all-ios-and-android-app-icon-sizes-from-one-1024px-png-free",
    "title": "How to Generate All iOS Xcode & Android Adaptive App Icon Sizes From One 1024×1024 PNG (Free, Offline)",
    "readTime": "8 min read",
    "guideCount": 9
  },
  "qr-code-generator": {
    "slug": "qr-code-standards-versions-error-correction-quiet-zone",
    "title": "QR Code Standards Explained: Version 1–40 Matrix Anatomy, Error Correction Levels (L/M/Q/H), and Optimal Quiet Zones",
    "readTime": "12 min read (2,240 words)",
    "guideCount": 10
  },
  "color-palette-generator": {
    "slug": "how-to-extract-exact-hex-color-codes-from-a-logo-or-image-offline",
    "title": "How to Extract Exact HEX & RGB Color Codes From a Logo or Photo Locally (No Upload)",
    "readTime": "7 min read",
    "guideCount": 9
  },
  "svg-optimizer": {
    "slug": "how-to-minify-and-clean-figma-svg-code-for-faster-react-websites",
    "title": "How to Minify and Sanitize Figma or Illustrator SVG Code for Faster Websites (Offline)",
    "readTime": "8 min read",
    "guideCount": 26
  },
  "image-to-base64": {
    "slug": "image-to-base64-data-uri-when-to-inline-vs-avoid-performance-guide",
    "title": "Image to Base64 Data URI Guide: When Inlining Assets Eliminates Requests—and When It Hurts Core Web Vitals",
    "readTime": "9 min read",
    "guideCount": 7
  },
  "gif-maker": {
    "slug": "how-to-make-an-animated-gif-from-screenshots-without-watermark",
    "title": "How to Make an Animated GIF From Screenshots or Photos Without a Watermark (Free, Offline)",
    "readTime": "8 min read",
    "guideCount": 6
  },
  "gif-compressor": {
    "slug": "how-to-compress-a-large-gif-under-8mb-for-discord-or-slack",
    "title": "How to Compress a Large GIF Under 8 MB or 10 MB for Discord, Slack, and GitHub (Free)",
    "readTime": "8 min read",
    "guideCount": 9
  },
  "image-upscaler": {
    "slug": "how-to-upscale-a-small-or-blurry-photo-for-printing-without-uploading",
    "title": "How to Upscale a Low-Resolution Photo 2x or 4x for Printing Without Uploading Files",
    "readTime": "8 min read",
    "guideCount": 13
  },
  "pdf-to-markdown": {
    "slug": "how-to-convert-a-confidential-pdf-to-markdown-for-chatgpt-without-uploading",
    "title": "How to Convert a Confidential PDF to Clean Markdown Locally Before Pasting Into AI Tools",
    "readTime": "9 min read",
    "guideCount": 18
  },
  "pdf-to-json": {
    "slug": "pdf-to-json-structured-parser-extract-text-coordinates-ai-rag-guide",
    "title": "PDF to JSON Structured Parser Guide: Extract Text & Page Metadata for LLM RAG Pipelines Privately",
    "readTime": "11 min read",
    "guideCount": 12
  },
  "pdf-to-html": {
    "slug": "pdf-to-html5-converter-publish-accessible-searchable-web-pages-guide",
    "title": "PDF to HTML5 Converter Guide: Turn Static Documents Into Searchable, Mobile-Friendly Web Pages",
    "readTime": "10 min read",
    "guideCount": 6
  },
  "pdf-to-webp": {
    "slug": "pdf-to-webp-converter-fast-web-previews-lcp-guide",
    "title": "PDF to WebP Converter Guide: Turn Heavy Multi-Page PDFs Into Lightweight Web Galleries & Carousels",
    "readTime": "11 min read",
    "guideCount": 5
  },
  "pdf-to-word-rtf": {
    "slug": "how-to-convert-a-pdf-to-editable-word-or-rtf-document-without-uploading",
    "title": "How to Convert a Private PDF Into Editable Word (.RTF) Locally Without Cloud Uploads",
    "readTime": "9 min read",
    "guideCount": 4
  },
  "pdf-to-csv": {
    "slug": "convert-pdf-bank-statement-tables-to-csv-for-excel-offline",
    "title": "How to Convert PDF Bank Statement & Financial Tables to CSV for Excel Without Uploading",
    "readTime": "9 min read",
    "guideCount": 14
  },
  "markdown-to-pdf": {
    "slug": "markdown-to-pdf-converter-technical-docs-readme-resume-guide",
    "title": "Markdown to PDF Converter Guide: Publish Technical Specs, READMEs & Resumes Locally Without Pandoc Errors",
    "readTime": "11 min read",
    "guideCount": 14
  },
  "html-to-pdf": {
    "slug": "html-to-pdf-clean-printer-generate-pixel-accurate-reports-guide",
    "title": "HTML to PDF Clean Printer Guide: Render Styled Invoices & Reports Without Browser Chrome Clutter",
    "readTime": "10 min read",
    "guideCount": 6
  },
  "txt-to-pdf": {
    "slug": "txt-to-pdf-converter-preserve-monospace-formatting-offline",
    "title": "TXT to PDF Converter Guide: Turn Logs, Scripts, Notes & Contracts Into Paginated Archive PDFs",
    "readTime": "10 min read",
    "guideCount": 5
  },
  "csv-to-pdf": {
    "slug": "csv-to-pdf-table-generator-format-spreadsheets-audit-reports-guide",
    "title": "CSV to PDF Table Generator Guide: Format Raw Spreadsheets Into Clean Audit-Ready Reports Offline",
    "readTime": "10 min read",
    "guideCount": 7
  },
  "json-to-pdf": {
    "slug": "json-to-pdf-monospace-exporter-syntax-clean-api-audit-logs-guide",
    "title": "JSON to PDF Monospace Exporter Guide: Archive Clean Formatted API Payloads & Compliance Logs",
    "readTime": "10 min read",
    "guideCount": 9
  },
  "webp-to-pdf": {
    "slug": "webp-to-pdf-converter-combine-multiple-images-locally",
    "title": "WebP to PDF Converter: Combine Multiple WebP Images Into a Single Printable PDF Locally",
    "readTime": "11 min read",
    "guideCount": 5
  },
  "svg-to-pdf": {
    "slug": "svg-to-pdf-converter-print-ready-logos-architecture-guide",
    "title": "SVG to PDF Converter Guide: Export Crisp Vector Logos, CAD Diagrams & Certificates for Print Without Raster Blur",
    "readTime": "10 min read",
    "guideCount": 5
  },
  "pdf-to-base64": {
    "slug": "pdf-to-base64-data-uri-encoder-api-testing-guide",
    "title": "PDF to Base64 Data URI Encoder Guide: Encode Confidential PDFs Locally for JSON Webhooks & HTML Embeds",
    "readTime": "9 min read",
    "guideCount": 6
  },
  "pdf-to-bmp": {
    "slug": "convert-multi-page-pdf-to-24-bit-bmp-guide",
    "title": "PDF to BMP Converter Guide: Render Vector PDF Sheets into 24-Bit Uncompressed Bitmaps at 72–300 DPI",
    "readTime": "9 min read",
    "guideCount": 5
  },
  "pdf-2-up-handout": {
    "slug": "pdf-2-up-handout-maker-print-two-pages-per-sheet-guide",
    "title": "PDF 2-Up Handout Maker Guide: Print Two Pages Per Landscape Sheet & Cut Paper Costs by 50%",
    "readTime": "10 min read",
    "guideCount": 9
  },
  "webp-to-jpg": {
    "slug": "webp-to-jpg-compatibility-transparency-flattening-guide",
    "title": "WebP to JPG Guide: Fixing Upload Rejections, Transparency Flattening & Choosing Safe JPEG Quality",
    "readTime": "8 min read",
    "guideCount": 7
  },
  "png-to-avif": {
    "slug": "png-to-avif-converter-transparent-images-85-percent-smaller-web-guide",
    "title": "PNG to AVIF Converter Guide: Shrink Heavy Transparent UI Graphics by Up to 85% for Instant Core Web Vitals",
    "readTime": "11 min read",
    "guideCount": 19
  },
  "jpg-to-avif": {
    "slug": "jpg-to-avif-converter-cut-photo-size-half-seo-guide",
    "title": "JPG to AVIF Converter Guide: Slash Photography File Sizes by 50% While Keeping Film-Like Detail",
    "readTime": "11 min read",
    "guideCount": 5
  },
  "avif-to-png": {
    "slug": "avif-to-png-avif-compatibility-lossless-conversion-browser-guide",
    "title": "AVIF to PNG Conversion Guide: Opening Next-Gen .avif Web Images in Photoshop, PowerPoint & Legacy Apps",
    "readTime": "9 min read",
    "guideCount": 5
  },
  "avif-to-jpg": {
    "slug": "avif-to-jpg-converter-open-save-web-photos-universally",
    "title": "AVIF to JPG Converter Guide: Turn Next-Gen Web Downloads Into Universal JPEG Photos Instantly",
    "readTime": "10 min read",
    "guideCount": 5
  },
  "heic-to-png": {
    "slug": "heic-to-png-converter-lossless-apple-iphone-photos-windows-guide",
    "title": "HEIC to PNG Converter Guide: Turn Apple iPhone HEIF Captures Into Lossless Editing Masters Privately",
    "readTime": "11 min read",
    "guideCount": 5
  },
  "bmp-to-png": {
    "slug": "convert-bmp-to-png-lossless-compression-guide",
    "title": "BMP to PNG Converter Guide: Shrink Multi-Megabyte Windows Bitmaps by 80% With Zero Quality Loss",
    "readTime": "8 min read",
    "guideCount": 7
  },
  "bmp-to-jpg": {
    "slug": "batch-convert-windows-bmp-to-lightweight-jpg-guide",
    "title": "BMP to JPG Converter Guide: Slash Multi-MB Bitmap Scans Down to Kilobytes for Email & Web Portals",
    "readTime": "8 min read",
    "guideCount": 6
  },
  "ico-to-png": {
    "slug": "ico-to-png-extractor-unpack-windows-favicons-logos-locally",
    "title": "ICO to PNG Converter: Extract Highest-Resolution Transparent PNG Logos From Windows .ICO & Favicon Files",
    "readTime": "10 min read",
    "guideCount": 5
  },
  "svg-to-webp": {
    "slug": "convert-vector-svg-to-transparent-webp-performance-guide",
    "title": "SVG to WebP Rasterizer Guide: Turn Heavy Multi-Path Vector Illustrations into Ultra-Fast Transparent WebP",
    "readTime": "9 min read",
    "guideCount": 7
  },
  "svg-to-jpg": {
    "slug": "convert-svg-vector-to-white-background-jpg-guide",
    "title": "SVG to JPG Converter Guide: Turn Vector Logos into Clean White-Background JPEGs for Any Portal or Printer",
    "readTime": "8 min read",
    "guideCount": 5
  },
  "json-to-csv": {
    "slug": "flatten-nested-api-json-response-into-excel-ready-csv-offline-free",
    "title": "How to Flatten a Nested API JSON Response Into an Excel-Ready CSV Spreadsheet Offline (Free, No Server Upload)",
    "readTime": "8 min read",
    "guideCount": 8
  },
  "csv-to-json": {
    "slug": "csv-to-json-parser-rfc4180-clean-api-fixtures-browser-guide",
    "title": "CSV to JSON Parser Guide: Handling Quoted Commas, Number/Boolean Coercion & Converting Spreadsheets Locally",
    "readTime": "10 min read",
    "guideCount": 10
  },
  "html-to-markdown": {
    "slug": "html-to-markdown-clean-llm-ingestion-documentation-guide",
    "title": "HTML to Markdown Conversion: Sanitizing Web Markup for Clean Documentation & Token-Efficient LLM Contexts",
    "readTime": "8 min read",
    "guideCount": 6
  },
  "png-to-jpg": {
    "slug": "png-to-jpg-converter-shrink-screenshots-flatten-transparency-guide",
    "title": "PNG to JPG Converter Guide: Shrink Heavy Retina Screenshots & Flatten Transparent Logos Cleanly",
    "readTime": "10 min read",
    "guideCount": 6
  },
  "webp-to-avif": {
    "slug": "webp-to-avif-converter-core-web-vitals-lcp-speed-guide",
    "title": "WebP to AVIF Converter Guide: Upgrade Web Assets to AV1 Compression for Faster Core Web Vitals",
    "readTime": "11 min read",
    "guideCount": 11
  },
  "avif-to-webp": {
    "slug": "avif-to-webp-converter-fix-cms-uploads-keep-transparency-guide",
    "title": "AVIF to WebP Converter Guide: Solve CMS & Editor Upload Errors Without Bloating Back to PNG",
    "readTime": "10 min read",
    "guideCount": 5
  },
  "jpg-to-svg": {
    "slug": "jpg-to-svg-vectorizer-convert-raster-logos-scalable-paths-guide",
    "title": "JPG to SVG Vectorizer Guide: Trace Legacy Raster Logos & Badges Into True Scalable Vector XML Paths",
    "readTime": "11 min read",
    "guideCount": 5
  },
  "gif-to-png": {
    "slug": "extract-crisp-still-png-frames-from-animated-gif-demo-offline",
    "title": "How to Extract Every Still PNG Frame From an Animated GIF Without Compression Loss (Free, Browser-Local)",
    "readTime": "7 min read",
    "guideCount": 5
  },
  "image-round-corners": {
    "slug": "round-corners-image-maker-transparent-png-avatars-screenshots-guide",
    "title": "Rounded Corner Image Maker Guide: Create Smooth Anti-Aliased Alpha PNG Screenshots & Avatars",
    "readTime": "9 min read",
    "guideCount": 5
  },
  "image-collage-grid": {
    "slug": "photo-grid-collage-contact-sheet-maker-aspect-safe-png-guide",
    "title": "Photo Grid & Contact Sheet Maker Guide: Combine Screenshots & Product Shots Into Balanced Matrices Without Cropping",
    "readTime": "10 min read",
    "guideCount": 6
  },
  "pdf-blank-page-remover": {
    "slug": "pdf-blank-page-remover-clean-duplex-scans-contracts-locally-guide",
    "title": "PDF Blank Page Remover Guide: Automatically Strip Empty Duplex Scanner Pages From Contracts & Books Locally",
    "readTime": "11 min read",
    "guideCount": 11
  },
  "markdown-to-html": {
    "slug": "markdown-to-html-converter-gfm-tables-clean-semantic-html5-guide",
    "title": "Markdown to HTML5 Converter Guide: Compile GitHub READMEs, Release Notes & LLM Answers Into Clean Offline Webpages",
    "readTime": "10 min read",
    "guideCount": 6
  },
  "xml-to-json": {
    "slug": "xml-to-json-converter-preserve-attributes-arrays-browser-domparser-guide",
    "title": "XML to JSON Parser Guide: Convert Enterprise SOAP Payloads, RSS Feeds & Sitemaps Without Leaking API Secrets",
    "readTime": "11 min read",
    "guideCount": 6
  },
  "json-to-xml": {
    "slug": "json-to-xml-converter-valid-xml-tags-enterprise-integration-guide",
    "title": "JSON to XML Converter Guide: Transform API Payloads Into Valid Indented XML Schemas Privately",
    "readTime": "11 min read",
    "guideCount": 9
  },
  "svg-to-css-uri": {
    "slug": "svg-to-css-data-uri-optimizer-eliminate-icon-requests-without-base64-guide",
    "title": "SVG to CSS Data URI Guide: Inline Crisp UI Icons Directly Inside Stylesheets Without Base64 Bloat",
    "readTime": "10 min read",
    "guideCount": 6
  },
  "image-circle-crop": {
    "slug": "crop-photo-into-transparent-circle-avatar-png-for-linkedin-email-free",
    "title": "How to Crop a Headshot Into a Transparent Circle Avatar PNG for LinkedIn, Email Signatures & Decks (Free)",
    "readTime": "8 min read",
    "guideCount": 2
  },
  "image-pixelate-mosaic": {
    "slug": "pixelate-sensitive-screenshots-and-photos-into-mosaic-blocks-offline-free",
    "title": "How to Pixelate Sensitive Photos & Screenshots Into Irreversible Mosaic Blocks Offline (Zero Upload)",
    "readTime": "7 min read",
    "guideCount": 2
  },
  "image-brightness-auto-enhance": {
    "slug": "crop-photo-into-transparent-circle-avatar-png-for-linkedin-email-free",
    "title": "How to Crop a Headshot Into a Transparent Circle Avatar PNG for LinkedIn, Email Signatures & Decks (Free)",
    "readTime": "8 min read",
    "guideCount": 3
  },
  "image-vignette-studio": {
    "slug": "add-smooth-dark-vignette-to-youtube-thumbnails-and-portraits-free",
    "title": "How to Add a Smooth Cinematic Vignette to YouTube Thumbnails & Portraits Offline (Free, No Watermark)",
    "readTime": "7 min read",
    "guideCount": 1
  },
  "image-posterize-popart": {
    "slug": "pixelate-sensitive-screenshots-and-photos-into-mosaic-blocks-offline-free",
    "title": "How to Pixelate Sensitive Photos & Screenshots Into Irreversible Mosaic Blocks Offline (Zero Upload)",
    "readTime": "7 min read",
    "guideCount": 2
  },
  "pdf-reverse-pages": {
    "slug": "reverse-pdf-page-order-fix-backwards-scanned-stack-offline-free",
    "title": "How to Reverse PDF Page Order to Fix Backwards Scanned Documents Offline (Lossless, No Adobe Acrobat)",
    "readTime": "7 min read",
    "guideCount": 2
  },
  "pdf-extract-odd-even": {
    "slug": "reverse-pdf-page-order-fix-backwards-scanned-stack-offline-free",
    "title": "How to Reverse PDF Page Order to Fix Backwards Scanned Documents Offline (Lossless, No Adobe Acrobat)",
    "readTime": "7 min read",
    "guideCount": 2
  },
  "json-formatter-minifier": {
    "slug": "format-and-validate-minified-json-api-logs-offline-zero-upload",
    "title": "How to Format & Validate Minified JSON API Responses Offline Without Leaking Secret Tokens (Free)",
    "readTime": "8 min read",
    "guideCount": 2
  },
  "csv-to-markdown-table": {
    "slug": "convert-excel-csv-to-github-flavored-markdown-table-offline-free",
    "title": "How to Convert Excel or Google Sheets CSV Exports Into Crisp GitHub Markdown Tables Offline (Free)",
    "readTime": "7 min read",
    "guideCount": 1
  },
  "yaml-to-json": {
    "slug": "format-and-validate-minified-json-api-logs-offline-zero-upload",
    "title": "How to Format & Validate Minified JSON API Responses Offline Without Leaking Secret Tokens (Free)",
    "readTime": "8 min read",
    "guideCount": 2
  },
  "edit-pdf-text": {
    "slug": "fixpdf-vs-sejda-vs-smallpdf-which-free-pdf-editor-edits-text",
    "title": "fixpdf vs Sejda vs Smallpdf: Which Free Online PDF Editor Actually Edits Existing Text Without Upload?",
    "readTime": "9 min read",
    "guideCount": 1
  }
};
