/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Batch 27 — Crop PDF Margins Guide (2026-12-30)
 * Author: Naveed Afzal
 * Tool Subject: /tool/crop-pdf-margins (verified against src/components/tools/PdfCropTool.tsx
 * and src/services/pdfAdvancedEngine.ts)
 * Follows docs/BLOG_MASTER_PROMPT_FIXPDF.md (22-Phase Standard)
 */

import { BlogPost } from './blogData';
import { EDITORIAL_IMAGES } from './editorialAssets';

export const WORKFLOW_LONGTAIL_BLOG_POSTS_27: BlogPost[] = [
  {
    id: 'post-crop-pdf-margins-online-free-ereader-print-guide',
    slug: 'crop-pdf-margins-online-free-ereader-print-guide',
    title: 'How to Crop PDF Margins Online Without Losing Vector Text Quality (Kindle, iPad & Print Guide)',
    metaTitle: 'Crop PDF Margins Free (Auto-Trim, No Upload) | fixpdf',
    metaDescription:
      'Trim wide white borders and scanner shadows from PDFs locally in your browser using pdf-lib. Learn how CropBox vs. MediaBox works and when cropping is unsafe.',
    category: 'pdf-workflows',
    publishedDate: '2026-12-30',
    readTime: '10 min read',
    author: {
      name: 'Naveed Afzal',
      role: 'Founder & Lead Writer at fixpdf',
      avatar: EDITORIAL_IMAGES.authorAvatar,
      bio: 'Multilingual creator and founder of fixpdf.org with 15 years of hands-on computer and web experience.'
    },
    primaryKeyword: 'crop pdf margins online free',
    secondaryKeywords: [
      'trim white borders from pdf',
      'crop pdf for kindle and ipad',
      'auto trim pdf margins browser',
      'pdf cropbox vs mediabox',
      'remove scanner shadow border pdf',
      'is cropping a pdf the same as redaction'
    ],
    heroImage: {
      url: EDITORIAL_IMAGES.cropPdfHeroDesk,
      alt: 'Sunlit study desk showing a matte-black tablet e-reader displaying a clean document page with narrow balanced margins next to glasses, drafting ruler, and printed sheets',
      caption: 'Figure 1: Editorial photograph illustrating how narrower, balanced PDF margins improve text comfort on tablet e-readers and printed handouts.'
    },
    keyTakeaways: [
      'You can crop PDF margins online locally inside your browser with fixpdf Crop PDF Margins (/tool/crop-pdf-margins) without uploading documents to a conversion server or converting vector text into blurry screenshots.',
      'Verified in source code: the tool adjusts each page in percentage increments (0%–40%, 0.5% step) with four presets—Light (3%), Medium (6%), Tight (12%), and Reset (0%)—and previews up to 30 pages per load.',
      'Auto-Trim White Margins scans the active page canvas for pixels darker than #f5f5f5 and automatically preserves a 1.5% breathing edge; dark scanner specks or stray page numbers can stop detection early.',
      'Because pdf-lib updates both CropBox and MediaBox coordinates rather than rewriting content streams, cropped PDFs keep original text sharp—but hidden data outside the crop area is NOT permanently redacted.',
      'Keep your original uncropped PDF as a backup before exporting -cropped.pdf, and split documents longer than 30 pages if you need to preview later sheets first.'
    ],
    inContentImages: [
      {
        url: EDITORIAL_IMAGES.cropPdfMarginsCompare,
        alt: 'Overhead flat-lay editorial comparison photograph showing a printed report with wide white margins and a faint scanner shadow on the left beside a neatly trimmed balanced page on the right',
        caption: 'Figure 2: Editorial comparison photo illustrating excess white borders and edge shadow (left) versus a balanced trimmed layout (right). Not a live app screenshot.',
        placement: 'After Section 2 (Why Trimming Margins Matters for Screens & Print)'
      }
    ],
    content: `
      <h2>1. Direct Answer: How to Crop PDF Margins Online Free Without Rasterizing Text</h2>
      <p>To <strong>crop PDF margins online free</strong> without blurring fonts or uploading private reports to a remote server, open your file in <a href="/tool/crop-pdf-margins">fixpdf Crop PDF Margins</a>, click <strong>Auto-Trim White Margins</strong> or adjust the <strong>Top, Bottom, Left, and Right</strong> percentage sliders (<code>0%</code>–<code>40%</code>), choose whether to apply the trim to all pages or just the current page, and click <strong>Crop PDF &amp; Download</strong>. The exported <code>-cropped.pdf</code> is saved directly from browser memory via <a href="https://pdf-lib.js.org/" target="_blank" rel="noopener noreferrer">pdf-lib</a>.</p>
      <p>Unlike screenshot-based converters that flatten pages into heavy bitmaps, fixpdf modifies each page's PDF <code>CropBox</code> and <code>MediaBox</code> geometry. That preserves selectable text, embedded fonts, and vector diagrams—while introducing one critical limitation every reader should understand: <strong>cropping hides content visually, it does not permanently erase sensitive text sitting outside the visible frame.</strong></p>

      <h2>2. Why Trimming Margins Matters for Screens, E-Readers &amp; Flatbed Scans</h2>
      <p>Desktop PDFs designed for A4 or US Letter paper typically reserve 1 inch (25 mm) or more of empty margin on every edge. On a 6-inch to 8-inch Kindle, a compact tablet, or a phone, those borders shrink the readable text column unnecessarily. Flatbed office scans add another annoyance: uneven gray or black lid shadows along the perimeter that waste printer toner and look sloppy in client packets.</p>
      <p>Trimming empty borders enlarges the visible content area relative to the screen or paper sheet without reflowing equations, tables, or multi-column academic layouts—making complex PDFs easier to read while keeping original typography intact.</p>

      <h2>3. Every Control, Preset &amp; Limit Verified in Source Code</h2>
      <p>Every behavior below was verified directly against <code>PdfCropTool.tsx</code> and <code>pdfAdvancedEngine.ts</code> inside <a href="/tool/crop-pdf-margins">Crop PDF Margins</a> (not guessed from marketing copy):</p>

      <div class="overflow-x-auto my-6">
        <table class="w-full text-left border-collapse text-xs sm:text-sm border border-slate-700">
          <thead>
            <tr class="bg-slate-800/80 text-white border-b border-slate-700">
              <th class="p-3 font-bold">Control / Behavior</th>
              <th class="p-3 font-bold">Verified Source Implementation</th>
              <th class="p-3 font-bold">Practical Impact</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-700/70">
            <tr>
              <td class="p-3 font-semibold text-white">Margin Sliders</td>
              <td class="p-3">Percentage-based (<code>0%</code> to <code>40%</code>, step <code>0.5%</code>) for Top, Bottom, Left, and Right; defaults to <code>5%</code> on each edge at load.</td>
              <td class="p-3">Proportional trimming works across Letter, A4, and custom sizes without manual millimeter math.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Quick Presets</td>
              <td class="p-3"><strong>Light (3%)</strong>, <strong>Medium (6%)</strong>, <strong>Tight (12%)</strong>, and <strong>Reset (0%)</strong> uniform buttons.</td>
              <td class="p-3">Fast starting point before fine-tuning individual edges with the live red shaded preview mask.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Auto-Trim White Margins</td>
              <td class="p-3">Samples the active page canvas every 3 pixels, treats pixels with <code>alpha &ge; 30</code> and RGB darker than <code>#f5f5f5</code> as content, then leaves <code>1.5%</code> breathing room (clamped <code>0%–40%</code>, rounded to <code>0.1%</code>).</td>
              <td class="p-3">Quickly detects blank paper borders—though dust specks, shadows, or running page numbers stop detection early.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Page Preview Cap</td>
              <td class="p-3">Renders up to <strong>30 preview pages</strong> at <code>1.2×</code> scale via <a href="https://mozilla.github.io/pdf.js/" target="_blank" rel="noopener noreferrer">Mozilla PDF.js</a>.</td>
              <td class="p-3">Fast visual inspection for everyday packets; split longer PDFs if you must inspect past page 30.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Crop Scope Toggle</td>
              <td class="p-3"><strong>Apply to All Pages</strong> (default) or <strong>Apply Only to Current Page</strong>.</td>
              <td class="p-3">Batch-trim matching pages at once, or fix a single oversized cover or scanned receipt individually.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Geometry Safeguard</td>
              <td class="p-3">Updates both <code>page.setCropBox()</code> and <code>page.setMediaBox()</code>; enforces a minimum of <code>10</code> PDF points per axis.</td>
              <td class="p-3">Prevents opposing percentages from collapsing a page to zero width or height and keeps vector text crisp.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Output File Naming</td>
              <td class="p-3">Exports directly from memory as <code>originalname-cropped.pdf</code>.</td>
              <td class="p-3">Leaves your original uncropped PDF safely untouched on disk for easy rollbacks.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p><strong>Important UI note:</strong> Margin controls inside this tool operate in <strong>percentages</strong> (not physical millimeters or inches), which keeps behavior consistent when a packet mixes A4 and US Letter dimensions. If a print shop mandates an exact finished trim size (for example, 6 × 9 in), verify final dimensions inside your PDF viewer's <em>Document Properties</em> panel after downloading.</p>

      <h2>4. CropBox vs. MediaBox — And Why Cropping Is NOT Redaction</h2>
      <p>Under the PDF specification (<a href="https://www.iso.org/standard/75839.html" target="_blank" rel="noopener noreferrer">ISO 32000-2 / PDF 2.0</a>), PDF pages store rectangular boundary boxes that tell viewers what to display and what paper size to assume:</p>
      <ul>
        <li><strong>MediaBox:</strong> Defines the physical boundary of the page medium (such as US Letter <code>612 × 792 pt</code> or A4 <code>595 × 842 pt</code>).</li>
        <li><strong>CropBox:</strong> Defines the visible region rendered on screen or sent to the printer inside viewers like Chrome, Preview, Acrobat, or e-readers.</li>
      </ul>
      <p>Because fixpdf writes identical trimmed coordinates to both <code>CropBox</code> and <code>MediaBox</code>, the cropped page displays consistently across desktop browsers, tablets, and PDF readers—even viewers that ignore standalone <code>CropBox</code> overrides.</p>
      <p><strong>Critical privacy warning:</strong> Updating page boxes does <strong>not</strong> delete underlying text operators, vector paths, annotations, or raster image regions outside the box from the PDF binary. Someone using a PDF inspector, copy-all text extraction, or box-reset script can still recover cropped-out material. <strong>Never use margin cropping to hide confidential information</strong> such as account numbers, Social Security numbers, home addresses, or legal commentary. Use a dedicated irreversible redaction workflow (or convert to raster and verify pixel removal) when confidentiality requires true deletion.</p>

      <h2>5. Step-by-Step Workflow: Cleanly Trim a Multi-Page PDF Locally</h2>
      <ol>
        <li>Open <a href="/tool/crop-pdf-margins">fixpdf Crop PDF Margins</a> and drop an unencrypted PDF file into the upload area.</li>
        <li>Use the page arrows to inspect a typical <strong>body text page</strong>—not just the cover sheet, which often has a different layout or wider margins.</li>
        <li>Click <strong>Auto-Trim White Margins</strong> for an automatic starting estimate based on the active page, or pick a uniform preset (<strong>Light 3%</strong>, <strong>Medium 6%</strong>, or <strong>Tight 12%</strong>).</li>
        <li>Inspect the <strong>red shaded trim zone</strong> and dashed green <strong>Preserved Content Area</strong> box closely. If a header, footnote, or page number sits inside the red zone, pull that slider back immediately.</li>
        <li>Choose <strong>Apply to All Pages</strong> (recommended for uniform books and journals) or <strong>Apply Only to Current Page</strong> (recommended when one page has an uneven scanner border).</li>
        <li>Click <strong>Crop PDF &amp; Download</strong> to save <code>originalname-cropped.pdf</code>.</li>
        <li>Open the downloaded copy in a separate viewer (Chrome, Edge, Apple Preview, or Acrobat Reader) and flip through several pages—including tables, footnotes, and landscape charts—before emailing, printing, or sending to an e-reader.</li>
      </ol>

      <h2>6. Recommended Starting Margins by Use Case</h2>
      <p>These illustrative starting ranges help avoid over-cropping common PDF types. Always inspect the live preview overlay before downloading, since source layouts vary widely:</p>
      <div class="overflow-x-auto my-6">
        <table class="w-full text-left border-collapse text-xs sm:text-sm border border-slate-700">
          <thead>
            <tr class="bg-slate-800/80 text-white border-b border-slate-700">
              <th class="p-3 font-bold">Document Scenario</th>
              <th class="p-3 font-bold">Suggested Starting Point</th>
              <th class="p-3 font-bold">What to Watch For</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-700/70">
            <tr>
              <td class="p-3 font-semibold text-white">Kindle / 6–8&quot; E-Reader</td>
              <td class="p-3">Start with <strong>Auto-Trim</strong> or <strong>Tight (12%)</strong>, then refine manually.</td>
              <td class="p-3">Avoid clipping running page numbers or bottom footnotes on dense journal pages.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">10–13&quot; Tablet / iPad</td>
              <td class="p-3"><strong>Medium (6%)</strong> to <strong>10%</strong> left/right; leave slight room for annotation.</td>
              <td class="p-3">Keep enough white edge margin if you write stylus notes alongside paragraphs.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Flatbed Scan With Dark Border</td>
              <td class="p-3">Manual sliders (<strong>3%–8%</strong> on the shadowed side) rather than Auto-Trim.</td>
              <td class="p-3">Gray shadows darker than <code>#f5f5f5</code> look like "content" to automatic pixel detection.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Two-Column Academic Papers</td>
              <td class="p-3">Check the widest page (tables/figures) first, then apply uniformly.</td>
              <td class="p-3">A single wide equation or chart can extend beyond regular text column edges.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Print-Ready Office Handouts</td>
              <td class="p-3"><strong>Light (3%)</strong> max—most office printers cannot print true edge-to-edge.</td>
              <td class="p-3">Always test-print page 1 first or pair with <a href="/tool/pdf-2-up-handout">PDF 2-Up Handout Maker</a>.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>7. Pair Margin Trimming With the Right Companion Workflow</h2>
      <ul>
        <li><strong>Fix sideways scans before cropping:</strong> Always straighten rotated scans first in <a href="/tool/rotate-pdf">Rotate PDF</a> (see our <a href="/blog/rotate-upside-down-scanned-pdf-pages-and-save-permanently-free">scanned page rotation guide</a>) so Top/Bottom/Left/Right sliders correspond to upright reading edges.</li>
        <li><strong>Remove blank sheets or reorder packets:</strong> Drop accidental blank back pages with <a href="/tool/delete-pdf-pages">Delete PDF Pages</a> or rearrange chapters visually in <a href="/tool/pdf-organizer">PDF Organizer</a> before setting uniform trim margins.</li>
        <li><strong>Handle PDFs longer than 30 pages:</strong> Because previews display up to 30 sheets per load, verify later chapters by splitting sections with <a href="/tool/split-pdf">Split PDF</a>, trimming, and reassembling with <a href="/merge-pdf">Merge PDF</a>.</li>
        <li><strong>Cut ink costs and file size after trimming:</strong> Convert heavy color packets to grayscale in <a href="/tool/pdf-grayscale">PDF Grayscale</a>, print two trimmed sheets per landscape page via <a href="/tool/pdf-2-up-handout">PDF 2-Up Handout Maker</a> (<a href="/blog/pdf-2-up-handout-maker-print-two-pages-per-sheet-guide">2-up handout guide</a>), or compress scanned attachments in <a href="/tool/pdf-compress">PDF Compressor</a>.</li>
        <li><strong>Finish forms &amp; page numbering last:</strong> Apply sequential footers via <a href="/tool/pdf-page-numberer">PDF Page Numbering</a>, correct digital typos in <a href="/edit-pdf-text">Edit PDF Text</a>, or add a visual autograph in <a href="/tool/fill-and-sign-pdf">Fill &amp; Sign PDF</a> (<a href="/blog/fill-and-sign-pdf-online-free-visual-signature-guide">Fill &amp; Sign PDF guide</a>) <em>after</em> cropping so new stamps never get clipped.</li>
      </ul>

      <h2>8. Common Mistakes &amp; Privacy Transparency</h2>
      <ul>
        <li><strong>Cropping based only on page 1:</strong> Title pages and abstracts frequently sit narrower than later body tables. Always flip through a dense middle page before choosing <em>Apply to All Pages</em>.</li>
        <li><strong>Assuming Auto-Trim ignores scanner lid shadows:</strong> Because pixels darker than <code>#f5f5f5</code> trigger detection, even faint gray scan edges stop Auto-Trim short. Use manual sliders when trimming dark photocopy borders.</li>
        <li><strong>Using cropping to "redact" private text:</strong> Changing <code>CropBox</code> and <code>MediaBox</code> hides content visually only. Sensitive data outside the visible box remains inside the file structure.</li>
        <li><strong>Misreading local processing vs. surrounding site loading:</strong> PDF thumbnail rendering and box rewriting run locally in browser memory via PDF.js and pdf-lib with zero document upload to a conversion server. The surrounding webpage still loads configured fonts, Consent Mode v2 / analytics tags, and verification scripts as disclosed in the <a href="/privacy-center">Privacy Center</a>.</li>
      </ul>

      <h2>9. Troubleshooting Table</h2>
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
              <td class="p-3 font-semibold text-white">Auto-Trim stops far short of text</td>
              <td class="p-3">Stray scanner speck, dark lid shadow, or page header/footer pixel darker than <code>#f5f5f5</code></td>
              <td class="p-3">Inspect outer borders of the active preview page closely for gray streaks or page numbers</td>
              <td class="p-3">Switch to manual sliders (or test Light/Medium/Tight presets) and align the dashed green box visually.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Headers, charts, or wide tables got clipped on page 8</td>
              <td class="p-3">Margins calculated from a narrower page were applied to all pages uniformly</td>
              <td class="p-3">Compare the narrowest and widest pages inside the exported <code>-cropped.pdf</code></td>
              <td class="p-3">Re-open your untouched original, inspect the widest page before cropping, or crop outlier pages individually.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Cannot preview page 35 of a textbook</td>
              <td class="p-3">Preview renderer loads up to 30 pages per session for browser memory stability</td>
              <td class="p-3">Check total page count of the source PDF</td>
              <td class="p-3">Extract chapters with <a href="/tool/split-pdf">Split PDF</a>, crop each section cleanly, and rejoin with <a href="/merge-pdf">Merge PDF</a>.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">PDF fails to load with an error banner</td>
              <td class="p-3">Password-protected/encrypted PDF, corrupted stream, or unsupported XFA form</td>
              <td class="p-3">Check whether the PDF prompts for a password in Chrome, Preview, or Acrobat</td>
              <td class="p-3">Request an unlocked standard PDF copy (with owner permission) before opening in the crop studio.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Cropped PDF looks unchanged in a legacy viewer or print dialog</td>
              <td class="p-3">Cached preview, "Fit to Printable Area" printer scaling, or odd viewer handling</td>
              <td class="p-3">Check <em>Document Properties</em> page dimensions inside a second PDF viewer</td>
              <td class="p-3">Open the fresh <code>-cropped.pdf</code> file (not the original) and set print scaling to <em>Actual Size</em> or <em>Fit</em> as needed.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Text outside the crop border can still be copied or found</td>
              <td class="p-3">Box cropping hides regions visually without deleting PDF content-stream objects</td>
              <td class="p-3">Test pressing Ctrl/Cmd+F or Ctrl/Cmd+A inside the exported file</td>
              <td class="p-3">Do not rely on cropping for privacy; use true permanent redaction tools for confidential text.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>10. Pre-Export Cropped PDF Checklist</h2>
      <ul>
        <li>Keep an uncropped backup copy of the original PDF before exporting.</li>
        <li>Straighten rotated scans first so Top/Bottom/Left/Right sliders match reading order.</li>
        <li>Inspect at least one dense text page and the widest table/figure page before selecting <em>Apply to All Pages</em>.</li>
        <li>Confirm headers, footnotes, citations, and page numbers sit safely inside the green dashed box.</li>
        <li>Open the downloaded <code>-cropped.pdf</code> in a separate viewer (and test-print one sheet if preparing paper handouts).</li>
        <li>Confirm you are not relying on margin cropping to hide confidential data that requires permanent redaction.</li>
      </ul>

      <h2>11. Conclusion &amp; Next Step</h2>
      <p>Trimming excess white margins locally with <code>CropBox</code> and <code>MediaBox</code> adjustments turns wide desktop PDFs and shadowed scans into comfortable e-reader, tablet, and handout layouts—while keeping every font and vector graphic intact and keeping the boundary between cropping and permanent redaction completely clear.</p>
      <p>Open <a href="/tool/crop-pdf-margins">fixpdf Crop PDF Margins</a> to trim your next PDF directly in your browser. If you also publish PDFs or landing pages online and want practical crawlability and site-speed documentation, explore <a href="https://naviseo.org/" target="_blank" rel="noopener noreferrer">naviseo.org</a>—or generate dedicated scannable QR codes for printed handouts at <a href="https://2qrcode.com/" target="_blank" rel="noopener noreferrer">2qrcode.com</a>.</p>
    `,
    internalLinks: [
      {
        anchor: 'Crop PDF Margins',
        url: '/tool/crop-pdf-margins',
        description: 'Trim white borders and scanner edges using percentage sliders or Auto-Trim locally.'
      },
      {
        anchor: 'Rotate PDF',
        url: '/tool/rotate-pdf',
        description: 'Straighten sideways or upside-down scans before trimming outer margins.'
      },
      {
        anchor: 'PDF Organizer',
        url: '/tool/pdf-organizer',
        description: 'Reorder, inspect, and clean document packets prior to uniform cropping.'
      },
      {
        anchor: 'Delete PDF Pages',
        url: '/tool/delete-pdf-pages',
        description: 'Remove accidental blank pages before preparing compact reading copies.'
      },
      {
        anchor: 'Split PDF',
        url: '/tool/split-pdf',
        description: 'Break textbooks longer than 30 pages into sections for accurate previewing.'
      },
      {
        anchor: 'Merge PDF',
        url: '/merge-pdf',
        description: 'Reassemble trimmed chapters or packets into one cohesive PDF.'
      },
      {
        anchor: 'PDF 2-Up Handout Maker',
        url: '/tool/pdf-2-up-handout',
        description: 'Place two trimmed pages side by side per landscape sheet to save paper.'
      },
      {
        anchor: 'PDF Grayscale',
        url: '/tool/pdf-grayscale',
        description: 'Strip heavy color layers after trimming to cut office toner usage.'
      },
      {
        anchor: 'PDF Compressor',
        url: '/tool/pdf-compress',
        description: 'Shrink large scanned PDF attachments for email or upload portals.'
      },
      {
        anchor: 'Fill & Sign PDF',
        url: '/tool/fill-and-sign-pdf',
        description: 'Place a visual signature and date stamp after finishing final page trims.'
      },
      {
        anchor: 'Edit PDF Text',
        url: '/edit-pdf-text',
        description: 'Fix typos inside digital PDFs before trimming and exporting.'
      },
      {
        anchor: 'Privacy Center',
        url: '/privacy-center',
        description: 'Review browser-local file processing versus surrounding site asset loading.'
      }
    ],
    externalSources: [
      {
        title: 'ISO 32000-2:2020 — Document Management: Portable Document Format (PDF 2.0)',
        url: 'https://www.iso.org/standard/75839.html',
        authority: 'International Organization for Standardization (ISO)'
      },
      {
        title: 'pdf-lib — Create and Modify PDF Documents in JavaScript',
        url: 'https://pdf-lib.js.org/',
        authority: 'pdf-lib Official Documentation'
      },
      {
        title: 'Mozilla PDF.js — A General-Purpose Web Standards-Based PDF Parser & Renderer',
        url: 'https://mozilla.github.io/pdf.js/',
        authority: 'Mozilla Official Project'
      },
      {
        title: 'naviseo.org — Technical SEO, Crawlability & Site-Speed Guides',
        url: 'https://naviseo.org/',
        authority: 'naviseo.org (Companion Platform)'
      },
      {
        title: '2qrcode.com — Dedicated QR Code Generator',
        url: 'https://2qrcode.com/',
        authority: '2qrcode.com (Companion Platform)'
      }
    ],
    faq: [
      {
        question: 'Does cropping PDF margins reduce text sharpness or blur vector charts?',
        answer: 'No. fixpdf updates each page’s CropBox and MediaBox coordinates via pdf-lib instead of re-rendering pages into flat bitmaps. Selectable text, fonts, and vector linework remain at their original resolution.'
      },
      {
        question: 'Is cropping a PDF safe for hiding confidential information?',
        answer: 'No. Box cropping only hides regions outside the visible frame. Underlying text, images, and metadata outside the trimmed area remain inside the PDF binary and can still be searched or extracted. Use true permanent redaction for sensitive information.'
      },
      {
        question: 'Why did Auto-Trim White Margins stop before removing the gray border on my scan?',
        answer: 'The detector treats any pixel darker than RGB #f5f5f5 (with alpha ≥ 30) as content and preserves a 1.5% breathing buffer. Faint gray flatbed scanner shadows, dust specks, or page numbers stop automatic trimming early—adjust the manual percentage sliders to clear them.'
      },
      {
        question: 'Can I preview and crop PDFs with more than 30 pages?',
        answer: 'The visual preview renders up to 30 pages per session to keep browser memory responsive. To preview pages past 30 before cropping, split the PDF into smaller sections with Split PDF, crop each section, and merge them back together with Merge PDF.'
      },
      {
        question: 'Do the sliders trim in millimeters or percentages?',
        answer: 'In the current implementation, all four sliders (Top, Bottom, Left, Right) operate in percentages from 0% to 40% in 0.5% steps, with Light (3%), Medium (6%), Tight (12%), and Reset (0%) presets.'
      },
      {
        question: 'Does fixpdf upload my PDF to a remote server when trimming margins?',
        answer: 'PDF rendering (PDF.js) and box rewriting (pdf-lib) run locally inside your browser memory without uploading document files to a conversion server. The surrounding page still loads configured fonts, Consent Mode v2 / analytics tags, and verification scripts as described in the Privacy Center.'
      }
    ],
    ctaText: 'Crop PDF Margins Free',
    ctaLink: '/tool/crop-pdf-margins'
  }
];
