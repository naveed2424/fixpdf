/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Batch 25 — Compress Image to 100 KB Guide (2026-12-28)
 * Author: Naveed Afzal
 * Tool Subject: /compress-image-to-100kb (verified against src/components/tools/ImageCompressTargetTool.tsx
 * and compressImageToTargetSize in src/services/advancedToolsEngine.ts)
 * Follows docs/BLOG_MASTER_PROMPT_FIXPDF.md (22-Phase Standard)
 */

import { BlogPost } from './blogData';
import { EDITORIAL_IMAGES } from './editorialAssets';

export const WORKFLOW_LONGTAIL_BLOG_POSTS_25: BlogPost[] = [
  {
    id: 'post-compress-image-to-100kb-passport-visa-forms-guide',
    slug: 'compress-image-to-100kb-passport-visa-forms-guide',
    title: 'How to Compress an Image to 100 KB for Visa, Exam, and Government Forms Without Blurry Text',
    metaTitle: 'Compress Image to 100 KB Free (Exact Target) | fixpdf',
    metaDescription:
      'Compress JPG, PNG, or WebP photos to 100 KB, 200 KB, 500 KB, or any custom KB ceiling locally in your browser using binary-search quality and safe downscaling.',
    category: 'format-guides',
    publishedDate: '2026-12-28',
    readTime: '10 min read',
    author: {
      name: 'Naveed Afzal',
      role: 'Founder & Lead Writer at fixpdf',
      avatar: EDITORIAL_IMAGES.authorAvatar,
      bio: 'Multilingual creator and founder of fixpdf.org with 15 years of hands-on computer and web experience.'
    },
    primaryKeyword: 'compress image to 100kb',
    secondaryKeywords: [
      'compress jpg to 100kb online free',
      'compress image to 200kb',
      'reduce passport photo size in kb',
      'compress png to jpg under 100kb',
      'exact target kb image compressor',
      'compress photo without losing clarity'
    ],
    heroImage: {
      url: EDITORIAL_IMAGES.compression,
      alt: 'Editorial diagram showing iterative JPEG and WebP compression bringing a multi-megabyte photo beneath a 100 KB upload limit',
      caption: 'Figure 1: Binary-search quality tuning checks the highest acceptable quality at full resolution before falling back to proportional downscaling.'
    },
    keyTakeaways: [
      'To compress an image to 100 KB cleanly, reduce quality with binary search at original dimensions first, then scale dimensions down proportionally only when the quality floor is reached.',
      'fixpdf Compress Image to Exact Target Size (/compress-image-to-100kb) offers 100 KB, 200 KB, 500 KB, and Custom KB ceilings (5–20,000 KB) with JPG and WebP output.',
      'JPG output fills transparent pixels with solid white (#ffffff) before encoding so PNG screenshots or signatures do not turn black.',
      'The tool runs locally inside browser Web Workers, lets you compare results with a before/after slider, and displays a notice whenever a strict KB ceiling cannot be met cleanly.',
      'For multi-page ID scans or documents that require a PDF container, pair compressed images with PDF Compressor (/tool/pdf-compress).'
    ],
    inContentImages: [
      {
        url: EDITORIAL_IMAGES.dpiPrintHero,
        alt: 'Illustration comparing pixel dimensions and legibility thresholds on ID photos, signatures, and printed form scans',
        caption: 'Figure 2: Signatures and ID text hold legibility better when you crop unused background margins before targeting a low KB cap.',
        placement: 'After Section 3 (How Exact Target-KB Binary Search Works)'
      },
      {
        url: EDITORIAL_IMAGES.batchStudio,
        alt: 'Visual workflow showing a multi-file browser batch queue exporting compressed files into a single ZIP bundle',
        caption: 'Figure 3: When submitting multiple portal attachments, batch processing exports consistent filenames and optional ZIP bundles locally.',
        placement: 'After Section 5 (Practical Tips for Visa, Exam & Portal Submissions)'
      }
    ],
    content: `
      <h2>1. Direct Answer: How to Compress an Image to 100 KB Without Guesswork</h2>
      <p>To <strong>compress an image to 100 KB</strong> without guessing percentage sliders ten times, run a binary-search target compressor that tests JPG or WebP quality values at full dimensions first and scales pixel width and height down proportionally only if the file remains above the cap. You can do this locally in your browser using <a href="/compress-image-to-100kb">fixpdf Compress Image to Exact Target Size</a>, which supports <strong>100 KB</strong>, <strong>200 KB</strong>, <strong>500 KB</strong>, and custom limits from <strong>5 KB to 20,000 KB</strong> with no account or output watermark.</p>
      <p>Visa portals, exam registrations, scholarship applications, bank KYC forms, and job boards frequently enforce tight kilobyte ceilings (often 100 KB or 200 KB for headshots and 50 KB for scanned signatures). Trial-and-error exporting either leaves the image at 108 KB (rejected by the portal) or crushes it to 28 KB (turning eyes, ID numbers, and handwritten ink into blocky artifacts). This guide explains how the exact binary-search algorithm inside fixpdf works, when to pick JPG versus WebP, how transparent PNGs behave, and how to handle stubborn high-resolution photos.</p>

      <h2>2. Common Upload Caps &amp; Recommended Target Settings</h2>
      <p>Before compressing, check the exact rules listed on your target upload page. Requirements vary by country, agency, and form provider, so treat the table below as a practical starting guide rather than official agency rules:</p>

      <div class="overflow-x-auto my-6">
        <table class="w-full text-left border-collapse text-xs sm:text-sm border border-slate-700">
          <thead>
            <tr class="bg-slate-800/80 text-white border-b border-slate-700">
              <th class="p-3 font-bold">Typical Submission Type</th>
              <th class="p-3 font-bold">Preset / Custom KB</th>
              <th class="p-3 font-bold">Output Format</th>
              <th class="p-3 font-bold">Practical Prep Tip</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-700/70">
            <tr>
              <td class="p-3 font-semibold text-white">Passport / Visa Headshot</td>
              <td class="p-3 font-mono tabular-nums">100 KB (or 200 KB)</td>
              <td class="p-3 font-mono">JPG</td>
              <td class="p-3">Crop tight head-and-shoulders framing first in <a href="/tool/image-crop">Image Cropper</a>.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Handwritten Signature Scan</td>
              <td class="p-3 font-mono tabular-nums">Custom: 20–50 KB</td>
              <td class="p-3 font-mono">JPG</td>
              <td class="p-3">Trim excess white paper margins so ink pixels keep sharper edges.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Exam / Scholarship ID Card</td>
              <td class="p-3 font-mono tabular-nums">100 KB or 200 KB</td>
              <td class="p-3 font-mono">JPG</td>
              <td class="p-3">Inspect serial digits and birth date at 100% zoom before submitting.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Property / Marketplace Listing</td>
              <td class="p-3 font-mono tabular-nums">200 KB or 500 KB</td>
              <td class="p-3 font-mono">JPG / WebP</td>
              <td class="p-3">Use WebP if the CMS accepts it for sharper detail per kilobyte.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Web Thumbnail / Blog Inline Graphic</td>
              <td class="p-3 font-mono tabular-nums">Custom: 80–150 KB</td>
              <td class="p-3 font-mono">WebP</td>
              <td class="p-3">Check live payloads later using <a href="/website-image-audit">Website Image Audit</a>.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>3. How Exact Target-KB Binary Search Works Under the Hood</h2>
      <p>The compression engine (<code>compressImageToTargetSize</code> in <a href="/compress-image-to-100kb">Compress Image to Exact Target Size</a>) avoids blind guesswork using a two-stage search verified directly in source code:</p>
      <ol>
        <li><strong>Stage 1 — Full-resolution quality search (8 steps):</strong> Keeps your original pixel dimensions (<code>1.0x</code> scale) and runs an 8-iteration binary search using browser <a href="https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob" target="_blank" rel="noopener noreferrer">HTML5 Canvas <code>toBlob()</code></a> between quality <code>0.12</code> (12%) and <code>0.96</code> (96%) to find the highest quality that stays at or under your target byte count.</li>
        <li><strong>Stage 2 — Proportional downscaling fallback (optional, enabled by default):</strong> If the image still exceeds your KB target even near the quality floor and <em>Allow proportional dimension reduction</em> stays checked, the engine tries scale factors <code>0.85</code>, <code>0.70</code>, <code>0.55</code>, <code>0.40</code>, and <code>0.25</code>. At each step, it runs a 6-iteration binary search between quality <code>0.12</code> and <code>0.85</code> and stops at the first scale that fits cleanly under the limit.</li>
        <li><strong>Honest floor notice:</strong> If a very detailed multi-megapixel photo still exceeds an extreme target (such as 10 KB) even at <code>0.25x</code> scale and quality <code>0.15</code>, the tool returns the smallest result produced (enforcing a <code>16 px</code> minimum side length) and displays a clear warning instead of pretending the target was met.</li>
      </ol>
      <p><strong>Transparency detail verified in code:</strong> When <strong>JPG</strong> is selected, the Canvas engine paints a solid white (<code>#ffffff</code>) rectangle behind your image before drawing so transparent PNG signatures or icons turn clean white instead of solid black. When <strong>WebP</strong> is selected, transparency is preserved without painting a white backdrop.</p>

      <h2>4. Step-by-Step Workflow (Reproducible Example)</h2>
      <p>Suppose you have a <code>3.2 MB</code> smartphone portrait (<code>3024 × 4032 px</code>) or a PNG screenshot and an application portal requires a JPG under <strong>100 KB</strong>:</p>
      <ol>
        <li>Open <a href="/compress-image-to-100kb">fixpdf Compress Image to Exact Target Size</a>.</li>
        <li>Pick <strong>100 KB</strong> (or choose <strong>200 KB</strong>, <strong>500 KB</strong>, or <strong>Custom KB</strong> with any value from <code>5</code> to <code>20000</code>).</li>
        <li>Select output format: <strong>JPG (Portal Universal)</strong> for government, visa, and university forms, or <strong>WebP (Smallest Footprint)</strong> for web publishing.</li>
        <li>Leave <strong>Allow proportional dimension reduction if quality floor is reached</strong> enabled for multi-megapixel phone photos—keeping a 4000 px photo at 100 KB forces heavy compression artifacts, whereas scaling smoothly to e.g. 1200–1600 px looks noticeably cleaner.</li>
        <li>Drop one or multiple JPG, PNG, or WebP files (<code>accept="image/*"</code>). Click <strong>Compress Under 100 KB</strong>.</li>
        <li>Inspect the output dimensions, quality percentage, and final file size alongside the interactive before/after slider. Read any yellow warning banner if a tiny custom KB ceiling could not be reached.</li>
        <li>Click <strong>Download</strong> (named like <code>passport-100kb.jpg</code>) or click <strong>Download All ZIP</strong> when compressing two or more files together.</li>
      </ol>

      <h2>5. Practical Tips for Visa, Exam, and Web Submissions</h2>
      <ul>
        <li><strong>Convert iPhone HEIC files first if your browser rejects them:</strong> Desktop Chrome and Firefox vary in HEIC decoding support. Convert <code>.heic</code> originals in <a href="/heic-to-jpg">HEIC to JPG</a> before running target-KB compression.</li>
        <li><strong>Crop before compressing:</strong> A wide photo with empty walls wastes kilobytes on background texture. Trim tightly in <a href="/tool/image-crop">Image Cropper</a> or match exact portal ratios first in <a href="/resize-image-for-instagram">Social Media Image Resizer</a>.</li>
        <li><strong>Watch strict minimum pixel requirements:</strong> Some passport portals mandate both a maximum KB (e.g., 100 KB) <em>and</em> minimum dimensions (e.g., 600 × 600 px). Check the final <code>width × height px</code> readout above the before/after slider; if downscaling dropped dimensions too low, uncheck proportional reduction or start with a cleaner crop.</li>
        <li><strong>Strip GPS metadata intentionally when needed:</strong> Canvas re-encoding typically drops original EXIF segments, though if you want to inspect and scrub camera/GPS data explicitly before sending ID photos or home listings, run the source through <a href="/remove-image-metadata">Remove Image Metadata</a> first.</li>
        <li><strong>Web performance context:</strong> Smaller hero and card images help keep web pages lighter and faster to paint—see <a href="https://web.dev/learn/images/" target="_blank" rel="noopener noreferrer">web.dev Learn Images</a> for broader format trade-offs, and explore technical SEO crawlability and indexing diagnostics on our companion site <a href="https://naviseo.org/" target="_blank" rel="noopener noreferrer">naviseo.org</a>. For QR code assets added to application flyers or printed passes, <a href="https://2qrcode.com/" target="_blank" rel="noopener noreferrer">2qrcode.com</a> provides dedicated QR creation.</li>
      </ul>

      <h2>6. Common Mistakes to Avoid</h2>
      <ul>
        <li><strong>Uploading a lossless PNG to a 100 KB portal:</strong> Lossless PNG does not use a lossy quality slider, so detailed photographs stay far larger than 100 KB. Re-exporting as JPG or WebP solves this immediately.</li>
        <li><strong>Re-compressing an already degraded JPEG repeatedly:</strong> Each lossy save compounds blockiness and halos around text. Return to the original camera photo or scan whenever adjusting the target KB.</li>
        <li><strong>Ignoring exact KB vs. KiB wording:</strong> The tool computes <code>targetKb * 1024</code> bytes (binary KiB). If a strict upload form checks decimal 100,000 bytes (100 kB), aim for a safe buffer such as <strong>Custom: 95 KB</strong>.</li>
        <li><strong>Assuming zero surrounding site requests:</strong> While image decoding, resizing, and compression execute inside local browser Web Workers without uploading your photos to a file-processing server, the surrounding page shell still loads fonts and configured analytics/verification tags as documented in the <a href="/privacy-center">Privacy Center</a>.</li>
      </ul>

      <h2>7. Troubleshooting Table</h2>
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
              <td class="p-3 font-semibold text-white">Output stays above 100 KB with warning banner</td>
              <td class="p-3">High-resolution or heavily textured photo, or downscaling turned off</td>
              <td class="p-3">Check whether proportional dimension reduction is checked and inspect original pixel size</td>
              <td class="p-3">Enable proportional reduction, crop unused background first, or switch to <strong>WebP</strong> if the portal accepts it.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Portal rejects 99 KB file as "over 100 KB"</td>
              <td class="p-3">Portal uses decimal 100,000 bytes instead of 102,400 bytes</td>
              <td class="p-3">Check exact file size in bytes in OS file properties</td>
              <td class="p-3">Re-run using <strong>Custom KB: 94</strong> or <strong>95</strong> to stay safely beneath both 100,000 and 102,400 bytes.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">ID card numbers or signature look blurry</td>
              <td class="p-3">Too much background noise forced low quality or aggressive downscaling</td>
              <td class="p-3">Inspect <code>width × height px</code> and <code>quality %</code> in the result bar</td>
              <td class="p-3">Crop tightly around the card or signature first in <a href="/tool/image-crop">Image Cropper</a>, then compress again from the original file.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Downscaled photo fails minimum pixel rule</td>
              <td class="p-3">Automatic fallback shrank dimensions below the form's required width/height</td>
              <td class="p-3">Compare exported <code>width × height px</code> against portal minimums</td>
              <td class="p-3">Uncheck downscaling or resize explicitly in <a href="/tool/image-resize">Image Resizer</a> first, then retry at a higher quality balance.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Browser cannot open an iPhone photo</td>
              <td class="p-3">Unsupported HEIC codec in the current browser</td>
              <td class="p-3">Verify file extension (<code>.heic</code> / <code>.heif</code>)</td>
              <td class="p-3">Convert to JPG first via <a href="/heic-to-jpg">HEIC to JPG</a>, then target 100 KB.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Portal asks for a PDF instead of JPG</td>
              <td class="p-3">Multi-page document or strict PDF upload requirement</td>
              <td class="p-3">Check accepted extensions listed beside the upload button</td>
              <td class="p-3">Convert/bundle images into PDF, then trim weight in <a href="/tool/pdf-compress">PDF Compressor</a>.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>8. Pre-Submission Checklist</h2>
      <ul>
        <li>Keep an untouched copy of the original camera photo or scan before compressing.</li>
        <li>Verify both <strong>maximum file size</strong> (decimal kB vs. binary KiB—use 95 KB if unsure) and <strong>minimum pixel dimensions</strong>.</li>
        <li>Zoom to 100% in the preview or after downloading to confirm faces, dates, ID numbers, and signatures stay sharp.</li>
        <li>Confirm the accepted file format (<strong>JPG</strong> is safest for strict portals; <strong>WebP</strong> is ideal for modern websites).</li>
        <li>Check transparency handling if compressing a logo or PNG signature (JPG fills transparent regions with solid white).</li>
      </ul>

      <h2>9. Conclusion &amp; Next Step</h2>
      <p>Binary-search compression removes the repetitive guesswork from hitting 100 KB, 200 KB, or 500 KB upload limits while disclosing clearly whenever an aggressive ceiling clashes with image resolution.</p>
      <p>Open <a href="/compress-image-to-100kb">fixpdf Compress Image to Exact Target Size</a> to shrink single photos or batch queues locally in your browser. If you need format conversion and EXIF cleanup across larger website folders, continue in <a href="/optimization-studio">Image Optimization Studio</a> or <a href="/bulk-image-converter">Bulk Image Converter</a>.</p>
    `,
    internalLinks: [
      {
        anchor: 'Compress Image to Exact Target Size',
        url: '/compress-image-to-100kb',
        description: 'Hit 100 KB, 200 KB, 500 KB, or custom KB ceilings using binary-search quality tuning locally.'
      },
      {
        anchor: 'Image Cropper',
        url: '/tool/image-crop',
        description: 'Trim unused background margins around ID cards, portraits, and signatures before compressing.'
      },
      {
        anchor: 'Image Resizer',
        url: '/tool/image-resize',
        description: 'Set exact minimum or maximum pixel widths and heights before final KB compression.'
      },
      {
        anchor: 'HEIC to JPG',
        url: '/heic-to-jpg',
        description: 'Convert iPhone HEIC photos before running target-KB compression on browsers without native HEIC decode.'
      },
      {
        anchor: 'Remove Image Metadata',
        url: '/remove-image-metadata',
        description: 'Inspect and scrub embedded EXIF GPS and camera tags explicitly before submitting photos.'
      },
      {
        anchor: 'Social Media Image Resizer',
        url: '/resize-image-for-instagram',
        description: 'Export exact Instagram, YouTube, LinkedIn, Facebook, TikTok, and Pinterest presets.'
      },
      {
        anchor: 'Image Optimization Studio',
        url: '/optimization-studio',
        description: 'Batch resize, strip metadata, and convert folders into WebP or AVIF for web performance.'
      },
      {
        anchor: 'Bulk Image Converter',
        url: '/bulk-image-converter',
        description: 'Convert multiple image files at once and download as a ZIP archive.'
      },
      {
        anchor: 'PDF Compressor',
        url: '/tool/pdf-compress',
        description: 'Shrink PDF document scans when upload portals require a PDF file instead of JPG.'
      },
      {
        anchor: 'Website Image Audit',
        url: '/website-image-audit',
        description: 'Inspect live web pages for oversized images, missing alt text, and dimension attributes.'
      }
    ],
    externalSources: [
      {
        title: 'HTMLCanvasElement.toBlob() API Reference',
        url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob',
        authority: 'MDN Web Docs'
      },
      {
        title: 'Learn Images — Image Performance & Compression Fundamentals',
        url: 'https://web.dev/learn/images/',
        authority: 'web.dev'
      },
      {
        title: 'naviseo.org — Technical SEO & Indexing Resources',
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
        question: 'How does the tool hit 100 KB without making the photo blurry?',
        answer: 'It runs an 8-step binary search on JPG or WebP quality at full dimensions first (0.12 to 0.96). Only if the file still exceeds the target byte ceiling does it optionally test proportional downscaling steps (0.85, 0.70, 0.55, 0.40, 0.25).'
      },
      {
        question: 'Why did a 99 KB file get rejected by a portal claiming a 100 KB limit?',
        answer: 'The compressor uses binary KiB (100 × 1024 = 102,400 bytes), whereas some portals enforce decimal 100,000 bytes. Setting Custom KB to 94 or 95 leaves a clean buffer beneath both limits.'
      },
      {
        question: 'What happens to transparent PNG signatures when exported as JPG?',
        answer: 'Before encoding JPG, the Canvas engine fills the background with solid white (#ffffff) so transparent areas appear white instead of black. Select WebP if you need transparency preserved.'
      },
      {
        question: 'What if a high-resolution photo cannot reach a tiny target like 15 KB?',
        answer: 'If even 0.25× scale at quality 0.15 exceeds the target, the tool exports the smallest file produced and displays a warning notice rather than claiming the target was met.'
      },
      {
        question: 'Can I compress multiple images to 100 KB at once?',
        answer: 'Yes. Drop multiple JPG, PNG, or WebP files into the batch queue to run them inside browser Web Workers, compare individual outputs with the slider, and download all completed files in a single ZIP archive.'
      },
      {
        question: 'Does fixpdf upload my passport photo or ID scan to a server?',
        answer: 'Image decoding, resizing, and compression execute inside local browser Web Workers without transmitting your photo contents to a file-upload server. Note that the surrounding web page loads configured fonts and analytics tags as explained in the Privacy Center.'
      }
    ],
    ctaText: 'Compress Image to 100 KB Free',
    ctaLink: '/compress-image-to-100kb'
  }
];
