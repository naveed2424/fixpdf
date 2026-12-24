import type { ToolDefinition } from '../types';

export interface ToolSeoTarget {
  primaryKeyword: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  directAnswer: string;
  secondaryKeywords: string[];
}

/**
 * Curated long-tail keyword targets for flagship fixpdf.org tools.
 * Note: Exact Ahrefs/GSC KD & monthly search volume should be validated
 * externally in Google Search Console or Ahrefs — no metrics are fabricated here.
 */
const FLAGSHIP_TOOL_SEO_TARGETS: Record<string, ToolSeoTarget> = {
  'edit-pdf-text': {
    primaryKeyword: 'edit pdf text free',
    seoTitle: 'Edit PDF Text Free Online — No Upload | fixpdf',
    seoDescription:
      'Edit existing PDF text free in your browser with zero file uploads, no sign-up, and no watermark. Click to change strings and export locally.',
    h1: 'Edit PDF Text Free Online (No Upload, Browser-Local)',
    directAnswer:
      'Edit PDF Text lets you click and modify existing text lines directly inside a PDF in your browser with 0 bytes uploaded, no sign-up, and no watermark; font matching is approximate and scanned image PDFs require OCR first.',
    secondaryKeywords: [
      'edit pdf text free online',
      'online pdf editor no signup',
      'edit existing pdf text browser local',
      'sejda alternative free no upload',
      'free pdf text editor no watermark'
    ]
  },
  'pdf-compress': {
    primaryKeyword: 'compress pdf to 100kb',
    seoTitle: 'Compress PDF to 100KB Free — No Upload | fixpdf',
    seoDescription:
      'Shrink large PDF files toward 100KB–200KB directly in your browser. Zero uploads, no account required, no watermark added to your PDF.',
    h1: 'Compress PDF Online Free (Shrink Toward 100KB–200KB)',
    directAnswer:
      'Compress PDF reduces document byte weight inside your browser using local image downsampling and stream optimization with zero server uploads; heavily scanned PDFs shrink most when re-encoded at lower DPI.',
    secondaryKeywords: [
      'compress pdf to 100kb',
      'compress pdf to 200kb free',
      'reduce pdf file size without uploading',
      'offline browser pdf compressor',
      'shrink pdf size free no watermark'
    ]
  },
  'merge-pdf': {
    primaryKeyword: 'merge pdf online free',
    seoTitle: 'Merge PDF Online Free — Zero Upload | fixpdf',
    seoDescription:
      'Combine multiple PDF files into one document locally in your browser. Drag to reorder pages with 0 bytes uploaded and no watermarks.',
    h1: 'Merge PDF Files Online Free (100% Browser-Local)',
    directAnswer:
      'Merge PDF combines multiple PDF documents into a single clean file inside your device RAM using pdf-lib, with zero server uploads, unlimited page reordering, and no account or watermark.',
    secondaryKeywords: [
      'merge pdf online free',
      'combine pdf files without uploading',
      'merge pdf private browser local',
      'join pdf documents free no signup'
    ]
  },
  'pdf-split': {
    primaryKeyword: 'split pdf pages online free',
    seoTitle: 'Split PDF Pages Free — No Upload | fixpdf',
    seoDescription:
      'Split a PDF into separate pages or custom ranges locally in your browser. Fast, private, zero uploads, and no sign-up required.',
    h1: 'Split PDF Pages Online Free (Custom Ranges, Local)',
    directAnswer:
      'Split PDF extracts individual pages or custom page ranges into new PDF files directly in browser memory with zero file uploads and no watermarks.',
    secondaryKeywords: [
      'split pdf pages online free',
      'extract pdf pages without uploading',
      'separate pdf by page range free'
    ]
  },
  'pdf-sign': {
    primaryKeyword: 'sign pdf online free no upload',
    seoTitle: 'Sign PDF Online Free — No Upload | fixpdf',
    seoDescription:
      'Draw, type, or upload a signature and place it on any PDF page privately in your browser. No server upload, no sign-up, no watermark.',
    h1: 'Sign PDF Online Free (Private, Browser-Local)',
    directAnswer:
      'Sign PDF lets you place a drawn, typed, or image signature onto any PDF page locally inside your browser without uploading confidential contracts to remote servers.',
    secondaryKeywords: [
      'sign pdf online free no upload',
      'add signature to pdf browser local',
      'free pdf signer no account'
    ]
  },
  'compress-image-to-100kb': {
    primaryKeyword: 'compress image to 100kb',
    seoTitle: 'Compress Image to 100KB Free — Exact KB | fixpdf',
    seoDescription:
      'Compress JPG, PNG, or WebP images to an exact 100KB target for visa, passport, and government portals directly in your browser.',
    h1: 'Compress Image to 100KB Free (Exact Target Size)',
    directAnswer:
      'Compress Image to 100KB uses client-side binary-search quality tuning inside your browser to hit strict portal upload caps (such as 50KB, 100KB, or 200KB) with zero uploads.',
    secondaryKeywords: [
      'compress image to 100kb',
      'reduce jpg size to 100kb online',
      'compress photo to exact kb free',
      'passport photo compress to 100kb'
    ]
  },
  'heic-to-jpg': {
    primaryKeyword: 'heic to jpg converter free',
    seoTitle: 'HEIC to JPG Converter Free — No Upload | fixpdf',
    seoDescription:
      'Convert iPhone HEIC photos to universal JPG format locally in your browser. Batch supported, EXIF scrubbed cleanly, zero file uploads.',
    h1: 'Convert HEIC to JPG Free (Batch, Zero Upload)',
    directAnswer:
      'HEIC to JPG decodes Apple iPhone HEIC images into universally compatible JPEG files inside your browser memory without uploading personal photos to third-party servers.',
    secondaryKeywords: [
      'heic to jpg converter free',
      'convert iphone heic to jpg offline browser',
      'bulk heic to jpg no upload'
    ]
  },
  'remove-image-metadata': {
    primaryKeyword: 'remove exif metadata online',
    seoTitle: 'Remove EXIF Metadata Free — Strip GPS | fixpdf',
    seoDescription:
      'Inspect and strip hidden GPS coordinates, camera model, and EXIF metadata from photos privately inside your browser with zero uploads.',
    h1: 'Remove EXIF & GPS Metadata From Photos Free',
    directAnswer:
      'Remove Image Metadata inspects embedded camera and GPS location tags and exports clean, metadata-free copies locally in your browser with zero uploads.',
    secondaryKeywords: [
      'remove exif metadata online',
      'strip gps from photos free',
      'delete image metadata browser local'
    ]
  },
  'pdf-to-jpg': {
    primaryKeyword: 'pdf to jpg converter free',
    seoTitle: 'PDF to JPG Converter Free — High DPI | fixpdf',
    seoDescription:
      'Convert PDF pages to sharp JPG images at 72, 150, or 300 DPI locally in your browser. Zero uploads, batch ZIP export, no watermarks.',
    h1: 'Convert PDF to JPG Free (72 / 150 / 300 DPI)',
    directAnswer:
      'PDF to JPG renders every PDF page into crisp JPEG images locally via WebAssembly (pdfjs-dist) at selectable DPI with zero uploads and batch ZIP downloads.',
    secondaryKeywords: [
      'pdf to jpg converter free',
      'convert pdf pages to jpg high resolution',
      'pdf to jpeg no upload'
    ]
  },
  'pdf-to-png': {
    primaryKeyword: 'pdf to png converter free',
    seoTitle: 'PDF to PNG Converter Free — Lossless | fixpdf',
    seoDescription:
      'Convert multi-page PDFs to lossless high-DPI PNG images directly in your browser. Transparent option, zero uploads, no account required.',
    h1: 'Convert PDF to PNG Free (Lossless High DPI)',
    directAnswer:
      'PDF to PNG renders vector PDF pages directly to crisp lossless PNG files in browser RAM via pdfjs-dist WebAssembly at 72, 150, or 300 DPI with zero uploads.',
    secondaryKeywords: [
      'pdf to png converter free',
      'convert pdf to lossless png online',
      'pdf to transparent png browser local'
    ]
  },
  'ocr-extract-text': {
    primaryKeyword: 'extract text from scanned pdf ocr',
    seoTitle: 'OCR Extract Text From Image & PDF Free | fixpdf',
    seoDescription:
      'Extract editable text from scanned PDFs and photos locally using Tesseract WebAssembly OCR. Zero server uploads of your documents.',
    h1: 'OCR Extract Text From Scanned PDFs & Images Free',
    directAnswer:
      'OCR Text Extractor runs Tesseract WebAssembly inside your browser to transcribe photographed receipts and scanned PDFs into copyable UTF-8 text; language dictionaries load from CDN on first use.',
    secondaryKeywords: [
      'extract text from scanned pdf ocr',
      'free image to text ocr browser local',
      'convert scanned pdf to text no upload'
    ]
  },
  'pdf-to-markdown': {
    primaryKeyword: 'pdf to markdown converter free',
    seoTitle: 'PDF to Markdown Converter Free — Local | fixpdf',
    seoDescription:
      'Convert PDFs into clean structured Markdown locally for docs, notes, and AI workflows. Zero file uploads, no sign-up required.',
    h1: 'Convert PDF to Markdown Free (Clean Local Output)',
    directAnswer:
      'PDF to Markdown extracts structured text blocks and headings into clean Markdown inside your browser with zero server uploads for private documentation and RAG pipelines.',
    secondaryKeywords: [
      'pdf to markdown converter free',
      'convert pdf to md offline browser',
      'extract pdf to markdown for ai'
    ]
  },
  'png-to-ico': {
    primaryKeyword: 'png to ico converter free',
    seoTitle: 'PNG to ICO Favicon Converter Free | fixpdf',
    seoDescription:
      'Convert transparent PNG logos into multi-size 16px–256px Windows .ICO favicons directly in your browser. Zero uploads, instant download.',
    h1: 'Convert PNG to ICO Free (Multi-Size Favicon Builder)',
    directAnswer:
      'PNG to ICO bundles crisp 16x16 through 256x256 icon frames into a single Windows .ICO favicon file locally in your browser with alpha transparency preserved.',
    secondaryKeywords: [
      'png to ico converter free',
      'create multi size favicon ico',
      'transparent png to ico browser local'
    ]
  },
  'svg-optimizer': {
    primaryKeyword: 'svg optimizer online free',
    seoTitle: 'SVG Optimizer & Sanitizer Free — Local | fixpdf',
    seoDescription:
      'Clean, minify, and sanitize SVG vectors directly in your browser. Removes unsafe scripts and shrinks file weight with zero uploads.',
    h1: 'Optimize & Sanitize SVG Files Free (Browser-Local)',
    directAnswer:
      'SVG Optimizer strips redundant comments, whitespace, metadata, and unsafe inline scripts directly in browser memory to deliver lighter, safer vector icons.',
    secondaryKeywords: [
      'svg optimizer online free',
      'minify svg without uploading',
      'clean svg code browser local'
    ]
  },
  'qr-code-generator': {
    primaryKeyword: 'free qr code generator svg png',
    seoTitle: 'Free QR Code Generator (SVG & PNG) | fixpdf',
    seoDescription:
      'Generate permanent, non-expiring SVG and PNG QR codes for URLs, Wi-Fi, and vCards locally in your browser with zero tracking redirects.',
    h1: 'Free QR Code Generator (Direct SVG & PNG, No Tracking)',
    directAnswer:
      'QR Code Generator builds direct static SVG and PNG QR codes in your browser with zero redirect tracking, zero expiration, and no account required.',
    secondaryKeywords: [
      'free qr code generator svg png',
      'static qr code no expiration free',
      'wifi qr code generator browser local'
    ]
  }
};

function clampText(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > maxLen * 0.65 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

export function getToolSeoTarget(tool: ToolDefinition): ToolSeoTarget {
  const curated = FLAGSHIP_TOOL_SEO_TARGETS[tool.slug] || FLAGSHIP_TOOL_SEO_TARGETS[tool.id];
  if (curated) return curated;

  const isNetwork =
    tool.processingMode === 'network-fetch' || tool.processingMode === 'optional-network';
  const privacyTag = isNetwork ? 'Private' : 'No Upload';

  // Keep titles between ~30 and 60 chars for optimal SERP snippet rendering
  const rawTitle = `${tool.name} Free — ${privacyTag} | fixpdf`;
  const seoTitle =
    rawTitle.length <= 60 ? rawTitle : `${clampText(tool.name, 42)} Free | fixpdf`;

  const privacyPhrase = isNetwork
    ? 'Runs in your browser with SSRF safety checks and zero stored logs.'
    : 'Runs 100% locally in your browser with zero file uploads, no sign-up, and no watermark.';
  const rawDesc = `${tool.shortDescription.replace(/\.$/, '')}. ${privacyPhrase}`;
  const seoDescription = clampText(rawDesc, 158);

  const primaryKeyword = `${tool.name.toLowerCase()} free online`;
  const h1 = `${tool.name} Free Online (${isNetwork ? 'Browser-Based' : 'No Upload'})`;
  const directAnswer =
    isNetwork
      ? `${tool.name} processes ${tool.fromFormat} to ${tool.toFormat} inside your browser tab with transparent network disclosures and zero server storage.`
      : `${tool.name} lets you process ${tool.fromFormat} to ${tool.toFormat} free inside your browser memory with 0 bytes uploaded, no sign-up, and no watermarks.`;

  return {
    primaryKeyword,
    seoTitle,
    seoDescription,
    h1,
    directAnswer,
    secondaryKeywords: [
      primaryKeyword,
      `${tool.fromFormat.toLowerCase()} to ${tool.toFormat.toLowerCase()} free`,
      `${tool.name.toLowerCase()} no upload`,
      `${tool.name.toLowerCase()} browser local`
    ]
  };
}
