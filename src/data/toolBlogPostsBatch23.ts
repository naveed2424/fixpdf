/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Batch 23 — Brand & Platform Guide for "fixpdf" (2026-12-25)
 * Author: Naveed Afzal
 * Follows docs/BLOG_MASTER_PROMPT_FIXPDF.md (22-Phase Standard)
 */

import { BlogPost } from './blogData';
import { EDITORIAL_IMAGES } from './editorialAssets';

export const WORKFLOW_LONGTAIL_BLOG_POSTS_23: BlogPost[] = [
  {
    id: 'post-fixpdf-guide-browser-local-pdf-image-tools',
    slug: 'fixpdf-guide-browser-local-pdf-image-tools',
    title: 'fixpdf Guide (2026): How the Browser-Local PDF, Image, and Developer Tool Suite Works',
    metaTitle: 'fixpdf Guide: 119 Browser-Local PDF & Image Tools',
    metaDescription:
      'Learn what fixpdf (fixpdf.org) is, how its 119 PDF, image, OCR, and developer tools run, what stays local vs. uses the network, and how to troubleshoot common tasks.',
    category: 'pdf-workflows',
    publishedDate: '2026-12-25',
    readTime: '12 min read',
    author: {
      name: 'Naveed Afzal',
      role: 'Founder, Software Engineer & Technical Writer at fixpdf',
      avatar: EDITORIAL_IMAGES.authorAvatar,
      bio: 'Multilingual creator and founder of fixpdf.org with 15 years of hands-on computer and web experience.'
    },
    primaryKeyword: 'fixpdf',
    secondaryKeywords: [
      'fixpdf.org',
      'fixpdf tools',
      'fixpdf pdf editor',
      'browser-local pdf tools',
      'fixpdf privacy',
      'free pdf and image workspace'
    ],
    heroImage: {
      url: EDITORIAL_IMAGES.pdfWorkflow,
      alt: 'Illustration of a document and media workspace representing PDF editing, page organization, and image conversion on fixpdf',
      caption: 'Figure 1: fixpdf groups 119 focused browser utilities across seven categories, paired with 219 technical guides written for everyday document and web-asset workflows.'
    },
    keyTakeaways: [
      'fixpdf (https://fixpdf.org/) is a free web workspace built by Naveed Afzal offering 119 utilities across 7 categories and 219 technical guides in 30 interface languages.',
      'Across the 119 tools, 117 are configured for browser-local processing, 1 uses live network fetching when checking URLs (Website Image Audit), and 1 downloads language data from a CDN on first use (OCR Text Extraction).',
      'Document processing inside browser-local tools should be distinguished from surrounding site requests: the page shell loads Google Analytics (with Consent Mode v2), Google Fonts, and AdSense verification markup.',
      'Edit PDF Text includes client-side soft free-tier guidance (3 exports/hour, 200 pages, 50 MB) stored in localStorage rather than a mandatory sign-up wall.',
      'Common caveats include approximate font matching on subsetted PDFs, non-certified visual signatures, CORS restrictions on URL audits, and device memory ceilings on very large files.'
    ],
    inContentImages: [
      {
        url: EDITORIAL_IMAGES.pdfOrganizer,
        alt: 'Diagram illustrating PDF page workflows such as merging, splitting, reordering, and editing text layers',
        caption: 'Figure 2: Choosing the narrowest tool—editing text, merging, splitting, compressing, or running OCR—preserves sharper output than unnecessary re-encoding.',
        placement: 'After Section 2 (What You Can Do on fixpdf: 119 Tools Across 7 Categories)'
      },
      {
        url: EDITORIAL_IMAGES.batchStudio,
        alt: 'Illustration of image batch optimization covering resize, compression, and format conversion',
        caption: 'Figure 3: Image workflows on fixpdf span exact-KB compression for upload portals, WebP/AVIF migration, EXIF scrubbing, and SVG cleanup.',
        placement: 'After Section 4 (Hands-On Walkthrough: Three Everyday fixpdf Workflows)'
      }
    ],
    content: `
      <h2>1. Direct Answer: What Is fixpdf?</h2>
      <p><strong>fixpdf</strong> (<a href="/">fixpdf.org</a>) is a free browser-based document, image, and developer utility suite founded by software engineer and technical writer Naveed Afzal. As of December 2026, the platform provides <strong>119 tools across 7 categories</strong>—including an in-place PDF text editor, PDF merge/split/compress utilities, exact-KB image compression, HEIC conversion, EXIF metadata removal, OCR text extraction, QR code generation, and developer format converters—paired with <strong>219 technical guides</strong> and an interface localized into <strong>30 languages</strong>.</p>
      <p>Instead of requiring account registration or uploading documents to a backend conversion queue for routine tasks, <strong>117 of the 119 tools</strong> execute directly in your browser using HTML5 Canvas, Web Workers, and WebAssembly libraries such as <a href="https://mozilla.github.io/pdf.js/" target="_blank" rel="noopener noreferrer">Mozilla PDF.js</a> and <a href="https://pdf-lib.js.org/" target="_blank" rel="noopener noreferrer">pdf-lib</a>. Two tools make explicit external requests when used: <a href="/website-image-audit">Website Image Audit</a> fetches public URLs or image headers, and <a href="/tool/ocr-extract-text">OCR Text Extraction</a> downloads trained language data from the jsDelivr CDN on first use per language. This guide explains how fixpdf is organized, what actually stays local versus hits the network, how to run common workflows, and how to troubleshoot issues when they come up.</p>

      <h2>2. How fixpdf Is Organized (119 Tools Across 7 Categories)</h2>
      <p>Each utility on fixpdf has its own dedicated page—with 11 high-demand tools served at short top-level URLs (such as <code>/edit-pdf-text</code> and <code>/merge-pdf</code>) and the remaining 108 tools organized under <code>/tool/&lt;slug&gt;</code>. The verified breakdown from the live catalog is shown below:</p>

      <div class="overflow-x-auto my-6">
        <table class="w-full text-left border-collapse text-xs sm:text-sm border border-slate-700">
          <thead>
            <tr class="bg-slate-800/80 text-white border-b border-slate-700">
              <th class="p-3 font-bold">Category</th>
              <th class="p-3 font-bold">Tool Count</th>
              <th class="p-3 font-bold">Representative Verified Pages</th>
              <th class="p-3 font-bold">Typical Use Cases</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-700/70">
            <tr>
              <td class="p-3 font-semibold text-white"><a href="/category/pdf-tools" class="underline">PDF Tools</a></td>
              <td class="p-3 tabular-nums">34</td>
              <td class="p-3"><a href="/edit-pdf-text">Edit PDF Text</a>, <a href="/merge-pdf">Merge PDF</a>, <a href="/tool/split-pdf">Split PDF</a>, <a href="/tool/pdf-compress">Compress PDF</a>, <a href="/tool/fill-and-sign-pdf">Sign PDF</a></td>
              <td class="p-3">Fixing typos in digital PDFs, combining packets, extracting pages, shrinking scans, adding visual signatures.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white"><a href="/category/file-converters" class="underline">File Converters</a></td>
              <td class="p-3 tabular-nums">24</td>
              <td class="p-3"><a href="/heic-to-jpg">HEIC to JPG</a>, <a href="/pdf-to-jpg">PDF to JPG</a>, <a href="/tool/png-to-webp">PNG to WebP</a>, <a href="/tool/jpg-to-webp">JPG to WebP</a></td>
              <td class="p-3">Switching phone photos, documents, and web images between universal and modern formats.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white"><a href="/category/image-tools" class="underline">Image Tools</a></td>
              <td class="p-3 tabular-nums">22</td>
              <td class="p-3"><a href="/compress-image-to-100kb">Compress to 100 KB</a>, <a href="/optimization-studio">Optimization Studio</a>, <a href="/resize-image-for-instagram">Social Resizer</a>, <a href="/tool/image-resize">Image Resizer</a></td>
              <td class="p-3">Hitting strict upload ceilings, batch resizing, cropping, sharpening, and preparing web assets.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white"><a href="/category/developer-tools" class="underline">Developer Tools</a></td>
              <td class="p-3 tabular-nums">16</td>
              <td class="p-3"><a href="/website-image-audit">Website Image Audit</a>, <a href="/smart-assistant">Smart Assistant</a>, <a href="/tool/ocr-extract-text">OCR Extractor</a></td>
              <td class="p-3">Inspecting image tags/dimensions, checking file magic bytes, converting JSON/CSV/XML/Markdown, running OCR.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white"><a href="/category/design-tools" class="underline">Design Tools</a></td>
              <td class="p-3 tabular-nums">15</td>
              <td class="p-3"><a href="/tool/svg-optimizer">SVG Optimizer</a>, <a href="/tool/qr-code-generator">QR Code Generator</a>, <a href="/tool/favicon-generator">Favicon Generator</a></td>
              <td class="p-3">Cleaning vector markup, building static QR codes, generating icons, extracting color palettes.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white"><a href="/category/privacy-tools" class="underline">Privacy Tools</a></td>
              <td class="p-3 tabular-nums">5</td>
              <td class="p-3"><a href="/remove-image-metadata">Remove Image Metadata</a></td>
              <td class="p-3">Inspecting and stripping camera/GPS EXIF metadata and applying visual blur redaction on images.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white"><a href="/category/gif-video-tools" class="underline">GIF &amp; Video Tools</a></td>
              <td class="p-3 tabular-nums">3</td>
              <td class="p-3"><a href="/tool/gif-maker">GIF Maker</a>, <a href="/tool/gif-compressor">GIF Compressor</a></td>
              <td class="p-3">Creating lightweight looping GIFs and trimming animated GIF payloads.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>Interface language switching spans 30 languages, including right-to-left (RTL) layout direction for Arabic, Urdu, Persian, and Hebrew, saved via browser <code>localStorage</code> so returning visitors keep their preferred language.</p>

      <h2>3. Why Processing Location Matters—and Honest Network Transparency</h2>
      <p>Many document sites process files on remote servers and ask users to trust a deletion policy. Running routine conversions locally inside the browser reduces the need to upload sensitive resumes, invoices, contracts, or personal photos to a third-party conversion server.</p>
      <p>At the same time, it is important to separate <strong>how a tool processes your selected file</strong> from <strong>what the surrounding web page loads</strong>:</p>
      <ul>
        <li><strong>117 browser-local tools:</strong> Selected files are decoded, transformed, and exported inside browser memory via Canvas 2D, <code>pdf-lib</code>, <code>pdfjs-dist</code>, and Web Workers.</li>
        <li><strong>1 network-fetch tool (<a href="/website-image-audit">Website Image Audit</a>):</strong> Public URL mode sends a browser <code>GET</code> request (8-second timeout, credentials omitted) and blocks common private/local hosts. Even in <em>Paste HTML Source</em> mode, HTML parsing runs locally via <code>DOMParser</code>, while absolute HTTP/HTTPS image URLs can trigger direct browser image probes and <code>HEAD</code> requests for <code>Content-Length</code>.</li>
        <li><strong>1 local-plus-CDN tool (<a href="/tool/ocr-extract-text">OCR Text Extraction</a>):</strong> Your selected PDF or image stays in local memory, while Tesseract.js fetches roughly 10–15 MB of trained language data from the public jsDelivr CDN into browser cache on the first run for each language (<code>eng</code>, <code>fra</code>, <code>spa</code>, <code>deu</code>, or <code>ben</code>).</li>
        <li><strong>Surrounding site shell requests:</strong> Inspecting the page template shows that fixpdf.org loads Google Analytics (<code>gtag.js</code>, measurement ID <code>G-ZM8R2JF6WT</code>) with Google Consent Mode v2 defaults stored in <code>localStorage</code> (<code>fixpdf_consent_v1</code>), Google Fonts (<em>Plus Jakarta Sans</em> and <em>JetBrains Mono</em>), and a Google AdSense verification tag. Because the site loads third-party analytics and webfont assets, fixpdf should not be described as free of network requests, cookie-free, or completely anonymous—even though routine local tools do not transmit your document contents to a file-upload server.</li>
      </ul>
      <p>For a full breakdown of how these categories are documented, visit the <a href="/privacy-center">fixpdf Privacy Center</a> and <a href="/about">About fixpdf</a> pages.</p>

      <h2>4. Three Practical Walkthroughs (Verified Against Live Code)</h2>

      <h3>Workflow A: Editing Existing Text on a Digital PDF</h3>
      <ol>
        <li>Open <a href="/edit-pdf-text">Edit PDF Text</a>. You can either drop a local digital PDF or click the built-in sample invoice (<code>INVOICE #INV-2026-041</code>) to verify how lines behave before loading your own file.</li>
        <li>Click any selectable text line to replace wording or adjust font size. The editor maps PDF font styles to standard families (such as sans-serif or serif).</li>
        <li>Review the soft free-tier guardrail indicator shown in the toolbar: <strong>3 exports per rolling hour</strong>, <strong>200 pages</strong>, and <strong>50 MB</strong> guidance stored locally in browser <code>localStorage</code> (<code>fixpdf_pdf_editor_quota_v1</code>). Exports stay watermark-free and require no account.</li>
        <li>Download the updated PDF and open it in a separate PDF viewer (Chrome, Safari, Preview, or Acrobat Reader) to verify spacing, punctuation, and printable margins.</li>
      </ol>
      <p><strong>What it does not do:</strong> It cannot directly edit words baked into flat scanned paper images (use <a href="/tool/ocr-extract-text">OCR Text Extraction</a> first), match proprietary subsetted commercial fonts identically, or perform certified cryptographic signing or legal content-stream redaction.</p>

      <h3>Workflow B: Shrinking Images to Meet a Strict Portal Cap (100 KB / 200 KB / 500 KB)</h3>
      <ol>
        <li>Open <a href="/compress-image-to-100kb">Compress Image to 100 KB</a> and select JPG, PNG, or WebP images.</li>
        <li>Pick a preset ceiling (<code>100 KB</code>, <code>200 KB</code>, or <code>500 KB</code>) or enter a custom target KB value (minimum 5 KB).</li>
        <li>Choose output format (<code>JPG</code> for broad portal acceptance or <code>WebP</code> for smaller web payloads) and decide whether to allow proportional dimension reduction if the quality floor alone cannot reach the ceiling.</li>
        <li>Run the batch queue (powered by Web Workers), inspect the before-and-after comparison slider, and read the status note—fixpdf reports honestly when a very small KB limit cannot be reached cleanly on a high-resolution photo.</li>
        <li>Download individual files or bundle completed items into a single ZIP archive.</li>
      </ol>

      <h3>Workflow C: Running a Focused Page Image Audit</h3>
      <ol>
        <li>Open <a href="/website-image-audit">Website Image Audit</a> and enter a public <code>https://</code> URL (or switch to <em>Paste HTML Source</em> if the target site blocks cross-origin fetches via CORS).</li>
        <li>Review up to 60 <code>&lt;img&gt;</code> elements for missing <code>alt</code> attributes, missing <code>width</code>/<code>height</code> attributes, legacy formats (PNG/JPG/BMP), oversized natural dimensions (over 1920 px), and heavy payloads (over 250 KB where <code>Content-Length</code> is readable).</li>
        <li>Send flagged images to <a href="/optimization-studio">Image Optimization Studio</a> to resize, strip metadata, and export WebP or AVIF versions.</li>
      </ol>
      <p>To verify any output independently, check exported PDFs in a second viewer and verify live page image payloads inside your browser DevTools Network tab (or Google Lighthouse). You can also review the <a href="https://www.iso.org/standard/75839.html" target="_blank" rel="noopener noreferrer">ISO 32000-2 PDF specification</a> and <a href="https://web.dev/learn/images/" target="_blank" rel="noopener noreferrer">web.dev Learn Images</a> for underlying standards.</p>

      <h2>5. Companion Platforms in the Same Ecosystem</h2>
      <p>fixpdf focuses specifically on document, image, OCR, and browser-side file utilities. For adjacent workflows maintained as separate companion sites listed on the <a href="/about">About fixpdf</a> page:</p>
      <ul>
        <li><a href="https://naviseo.org/" target="_blank" rel="noopener noreferrer">naviseo.org</a> — technical SEO resources, crawlability diagnostics, site-speed workflows, and organic growth guides (useful when moving beyond page-level image audits into full site optimization).</li>
        <li><a href="https://2qrcode.com/" target="_blank" rel="noopener noreferrer">2qrcode.com</a> — a dedicated QR code creation platform designed for links, menus, business cards, and print campaigns (alongside the quick static generator built into <a href="/tool/qr-code-generator">fixpdf QR Code Generator</a>).</li>
      </ul>

      <h2>6. Common Mistakes When Using Browser-Based File Tools</h2>
      <ul>
        <li><strong>Expecting scanned PDFs to behave like Word files:</strong> A photographed contract contains pixels, not selectable text objects, until OCR runs.</li>
        <li><strong>Drawing black boxes over sensitive text and assuming it is redacted:</strong> Visual rectangles hide characters on screen while leaving underlying text streams selectable in many PDF viewers. Use dedicated object-stripping redaction tools for confidential filings.</li>
        <li><strong>Editing cryptographically signed contracts:</strong> Modifying a digitally certified PDF breaks its cryptographic seal; request a fresh version or keep the signed original untouched.</li>
        <li><strong>Assuming every browser handles giant files identically:</strong> WebAssembly and HTML5 Canvas run inside your device's RAM. A 400-page scanned packet or batch of 48 MP photos behaves differently on a desktop laptop than on an older smartphone.</li>
        <li><strong>Treating heuristic format savings as guaranteed:</strong> Estimates shown on audit screens (~35% JPG, ~60% PNG) are quick triage cues rather than measured results for every file.</li>
      </ul>

      <h2>7. Troubleshooting Table</h2>
      <p>A single error can have multiple causes depending on the file structure, browser engine, or network rules. Use this table to narrow down common issues:</p>

      <div class="overflow-x-auto my-6">
        <table class="w-full text-left border-collapse text-xs sm:text-sm border border-slate-700">
          <thead>
            <tr class="bg-slate-800/80 text-white border-b border-slate-700">
              <th class="p-3 font-bold">Problem</th>
              <th class="p-3 font-bold">Possible cause</th>
              <th class="p-3 font-bold">What to check</th>
              <th class="p-3 font-bold">Recommended solution</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-700/70">
            <tr>
              <td class="p-3 font-semibold text-white">Cannot click existing words in Edit PDF Text</td>
              <td class="p-3">Scanned/image-only PDF, flattened vector outlines, or encrypted/XFA form</td>
              <td class="p-3">Try Ctrl+F / Cmd+F or drag-selecting text in a normal PDF viewer</td>
              <td class="p-3">Run <a href="/tool/ocr-extract-text">OCR Text Extraction</a> for scans, or use a desktop XFA viewer for legacy dynamic forms.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Edited text font looks slightly different</td>
              <td class="p-3">Original PDF embedded a subsetted or proprietary font</td>
              <td class="p-3">Compare the original character width with the replacement line</td>
              <td class="p-3">Adjust font family/size manually or shorten replacement wording to avoid overlap.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Image stays above 100 KB target</td>
              <td class="p-3">High resolution, complex photo detail, or downscaling disabled</td>
              <td class="p-3">Check natural pixel dimensions and output format selector</td>
              <td class="p-3">Enable proportional dimension reduction, switch format from JPG to WebP (if accepted), or read the reported minimum size note.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">OCR fails on first run</td>
              <td class="p-3">Offline firewall or blocked CDN download for Tesseract traineddata</td>
              <td class="p-3">Check browser DevTools Network tab for failed jsDelivr requests</td>
              <td class="p-3">Allow the one-time ~10–15 MB language download or retry on an unrestricted connection so the browser caches it.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Website Image Audit shows CORS notice</td>
              <td class="p-3">Target site omits <code>Access-Control-Allow-Origin</code> headers</td>
              <td class="p-3">Confirm whether the URL loads normally in a regular browser tab</td>
              <td class="p-3">Open <em>View Page Source</em>, copy the HTML, and switch to <em>Paste HTML Source</em> mode.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Large PDF feels slow or tab reloads</td>
              <td class="p-3">Browser memory pressure from high-DPI pages or big batches</td>
              <td class="p-3">Check file size (MB), page count, and open background tabs</td>
              <td class="p-3">Split the file first with <a href="/tool/split-pdf">Split PDF</a> or process smaller batches on desktop RAM.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>8. Quick Pre-Task Checklist Before Exporting Any File</h2>
      <ul>
        <li>Keep an untouched backup copy of your original PDF or image before editing, compressing, or stripping metadata.</li>
        <li>Verify whether a PDF is digital text or a scanned image before picking an editing tool.</li>
        <li>Confirm whether the tool is browser-local or triggers optional external requests (such as OCR traineddata or Website Image Audit URL probes).</li>
        <li>Reopen exported PDFs in a second viewer and inspect compressed images at 100% zoom before submitting to employers, portals, or printers.</li>
        <li>For legal filings, regulated compliance forms, or cryptographic redaction, verify whether certified desktop software is required instead of visual browser edits.</li>
      </ul>

      <h2>9. Conclusion &amp; Next Step</h2>
      <p><strong>fixpdf</strong> brings 119 focused PDF, image, OCR, privacy, and developer utilities together with 219 technical guides so everyday document fixes do not require bloated installers or unnecessary cloud uploads—while clearly documenting real boundaries such as OCR CDN downloads, CORS limits, analytics scripts in the site shell, and font-matching trade-offs.</p>
      <p>If you want to start right away, try <a href="/edit-pdf-text">Edit PDF Text</a> with the built-in sample invoice, browse the full directory on the <a href="/">fixpdf homepage</a>, or inspect privacy details in the <a href="/privacy-center">Privacy Center</a>. For broader technical SEO diagnostics beyond single-page image audits, continue at <a href="https://naviseo.org/" target="_blank" rel="noopener noreferrer">naviseo.org</a>.</p>
    `,
    internalLinks: [
      {
        anchor: 'fixpdf homepage',
        url: '/',
        description: 'Main workspace and directory of all 119 tools across 7 categories.'
      },
      {
        anchor: 'Edit PDF Text',
        url: '/edit-pdf-text',
        description: 'In-place text editor for digital PDFs with built-in sample invoice.'
      },
      {
        anchor: 'Merge PDF',
        url: '/merge-pdf',
        description: 'Combine multiple PDF documents into one organized file.'
      },
      {
        anchor: 'Split PDF',
        url: '/tool/pdf-split',
        description: 'Extract selected pages or ranges to reduce file weight or isolate sections.'
      },
      {
        anchor: 'Compress Image to 100 KB',
        url: '/compress-image-to-100kb',
        description: 'Target exact KB upload limits with honest fit reporting.'
      },
      {
        anchor: 'Optimization Studio',
        url: '/optimization-studio',
        description: 'Batch resize, strip metadata, and convert images toward WebP/AVIF.'
      },
      {
        anchor: 'Website Image Audit',
        url: '/website-image-audit',
        description: 'Inspect page-level <img> tags via Public URL or Paste HTML Source.'
      },
      {
        anchor: 'OCR Text Extraction',
        url: '/tool/ocr-extract-text',
        description: 'Recognize text from scans and PDFs using Tesseract WebAssembly.'
      },
      {
        anchor: 'Privacy Center',
        url: '/privacy-center',
        description: 'Documentation of local processing vs. external tool requests.'
      },
      {
        anchor: 'About fixpdf',
        url: '/about',
        description: 'Founder background, editorial standards, and companion platforms.'
      }
    ],
    externalSources: [
      {
        title: 'ISO 32000-2:2020 — Document management — Portable document format (PDF 2.0)',
        url: 'https://www.iso.org/standard/75839.html',
        authority: 'International Organization for Standardization (ISO)'
      },
      {
        title: 'Mozilla PDF.js',
        url: 'https://mozilla.github.io/pdf.js/',
        authority: 'Mozilla'
      },
      {
        title: 'pdf-lib — Create and Modify PDF Documents',
        url: 'https://pdf-lib.js.org/',
        authority: 'pdf-lib Open Source Project'
      },
      {
        title: 'Learn Images — Image Performance Fundamentals',
        url: 'https://web.dev/learn/images/',
        authority: 'web.dev'
      },
      {
        title: 'Cross-Origin Resource Sharing (CORS)',
        url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS',
        authority: 'MDN Web Docs'
      },
      {
        title: 'naviseo.org — Technical SEO & Site Speed Resources',
        url: 'https://naviseo.org/',
        authority: 'naviseo.org (Companion Platform)'
      },
      {
        title: '2qrcode.com — Dedicated QR Code Platform',
        url: 'https://2qrcode.com/',
        authority: '2qrcode.com (Companion Platform)'
      }
    ],
    faq: [
      {
        question: 'Is fixpdf free to use, and are there limits on Edit PDF Text?',
        answer: 'fixpdf requires no account and adds no output watermarks. Edit PDF Text displays a client-side soft free-tier guide stored in localStorage: 3 exports per rolling hour, 200 pages, and 50 MB guidance.'
      },
      {
        question: 'Which fixpdf tools make external network requests?',
        answer: 'Out of 119 tools, 117 are configured as browser-local. Website Image Audit uses browser fetches or image probes when auditing live URLs/image sources, and OCR Text Extraction downloads trained Tesseract language files from the jsDelivr CDN on first use per language. The surrounding site shell also loads Google Analytics, Google Fonts, and AdSense verification markup.'
      },
      {
        question: 'What languages does fixpdf support?',
        answer: 'The interface supports 30 languages—including RTL layouts for Arabic, Urdu, Persian, and Hebrew—and OCR Text Extraction currently offers 5 trained language options (eng, fra, spa, deu, ben).'
      },
      {
        question: 'Are visual PDF signatures added with fixpdf cryptographically certified?',
        answer: 'No. Visual signatures placed in browser memory add drawn, typed, or image overlays rather than X.509 certificate authority validation or notarized audit trails.'
      },
      {
        question: 'How does fixpdf differ from naviseo.org and 2qrcode.com?',
        answer: 'fixpdf.org focuses on PDF, image, OCR, metadata, and developer file utilities. naviseo.org covers technical SEO, crawlability, and organic growth workflows, while 2qrcode.com is a dedicated platform for QR code creation.'
      },
      {
        question: 'Why does the Edit PDF Text tool fall back to similar fonts on some PDFs?',
        answer: 'Many PDFs embed only a subset of characters from commercial fonts. When replacing text with new characters, browser editors map to approximate standard font families rather than licensing or embedding the original commercial font file.'
      }
    ],
    ctaText: 'Open fixpdf Workspace (119 Free Tools)',
    ctaLink: '/'
  }
];
