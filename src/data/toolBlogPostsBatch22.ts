/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Batch 22 — Website Image Audit Guide (2026-12-24)
 * Author: Naveed Afzal
 * Tool Subject: /website-image-audit (verified against src/components/tools/WebsiteImageAuditTool.tsx)
 * Follows docs/BLOG_MASTER_PROMPT_FIXPDF.md
 */

import { BlogPost } from './blogData';
import { EDITORIAL_IMAGES } from './editorialAssets';

export const WORKFLOW_LONGTAIL_BLOG_POSTS_22: BlogPost[] = [
  {
    id: 'post-website-image-audit-guide-check-alt-text-dimensions-lcp-cls',
    slug: 'website-image-audit-guide-check-alt-text-dimensions-lcp-cls',
    title: 'Website Image Audit Guide: How to Check Alt Text, Dimensions, Formats, and Payload Risks',
    metaTitle: 'Website Image Audit Guide: Alt Text & Size | fixpdf',
    metaDescription:
      'Learn how to run a practical website image audit to spot missing alt text, CLS dimension gaps, legacy formats, and oversized files—plus CORS limits and fixes.',
    category: 'seo-performance',
    publishedDate: '2026-12-24',
    readTime: '10 min read',
    author: {
      name: 'Naveed Afzal',
      role: 'Founder, Software Engineer & Technical Writer at fixpdf',
      avatar: EDITORIAL_IMAGES.authorAvatar,
      bio: 'Software developer and technical writer based in France (Master’s in English) with web architecture experience, founder of fixpdf.org.'
    },
    primaryKeyword: 'website image audit',
    secondaryKeywords: [
      'check missing image alt text',
      'find oversized website images',
      'audit image width height cls',
      'website image payload audit',
      'cors error image audit html source',
      'legacy png jpg webp image check'
    ],
    heroImage: {
      url: EDITORIAL_IMAGES.batchStudio,
      alt: 'Illustration of a web image inspection workflow reviewing file formats, dimensions, and byte size reductions',
      caption: 'Figure 1: A focused page-level image audit separates markup issues you can read directly from byte measurements and format-savings estimates.'
    },
    keyTakeaways: [
      'A focused website image audit inspects HTML <img> tags for missing or empty alt attributes, absent width/height attributes, legacy raster formats, oversized dimensions, and heavy payloads.',
      'In fixpdf Website Image Audit, Public URL mode attempts a direct browser GET fetch (8-second timeout), while many public sites block cross-origin fetches via CORS—making Paste HTML Source the reliable fallback.',
      'The tool checks up to 60 <img> elements per run and clearly separates HTTP Content-Length measurements from rough format-savings estimates.',
      'It is a page-level image check rather than a full technical SEO crawl: JavaScript-injected images, CSS background images, and real-user Core Web Vitals scores still require browser dev tools, Lighthouse, or field data.',
      'Flagged images can be resized, metadata-stripped, and converted toward WebP or AVIF in Image Optimization Studio before re-uploading.'
    ],
    inContentImages: [
      {
        url: EDITORIAL_IMAGES.jpgWebpHero,
        alt: 'Comparison graphic illustrating raster image formats such as JPEG and WebP during web optimization',
        caption: 'Figure 2: Converting legacy PNG or JPEG assets toward WebP or AVIF can reduce payload weight, though actual savings depend on the image subject and quality target.',
        placement: 'After Section 3 (What the Audit Checks—and How to Read Each Label)'
      },
      {
        url: EDITORIAL_IMAGES.imgResizeHero,
        alt: 'Graphic representing proportional image dimension scaling for responsive website layouts',
        caption: 'Figure 3: Serving images close to their rendered display dimensions often cuts more transfer weight than aggressive recompression alone.',
        placement: 'After Section 5 (Step-by-Step Workflow to Fix Flagged Images)'
      }
    ],
    content: `
      <h2>1. What a Website Image Audit Actually Checks</h2>
      <p>A <strong>website image audit</strong> reviews the image assets referenced by a web page to find issues that hurt accessibility, layout stability, and loading speed—specifically missing <code>alt</code> attributes, missing <code>width</code> and <code>height</code> attributes, legacy file formats such as PNG, JPG, or BMP, oversized pixel dimensions, and heavy file weights.</p>
      <p>Images are frequently among the largest bytes transferred on a landing page, blog post, or product sheet. When they ship without explicit dimensions or alt text, visitors can experience shifting layouts, slower mobile rendering, and poor screen-reader support. This guide explains how to run a practical page-level check using <a href="/website-image-audit">fixpdf Website Image Audit</a>, what the tool can and cannot see due to browser security rules, how to fix the issues it flags, and where broader technical SEO checks fit in.</p>

      <h2>2. Two Ways to Run an Audit: Public URL vs. Paste HTML Source</h2>
      <p>Because <a href="/website-image-audit">fixpdf Website Image Audit</a> operates directly in your browser without routing pages through a remote scraping proxy, it offers two inspection modes:</p>
      <ul>
        <li><strong>Public URL mode:</strong> Sends a direct browser <code>GET</code> request (with credentials omitted and an 8-second timeout) for public <code>http://</code> or <code>https://</code> HTML pages, reading up to 1,500,000 characters of <code>text/html</code> or <code>application/xhtml</code> markup.</li>
        <li><strong>Paste HTML Source mode:</strong> Parses raw HTML markup locally using the browser's built-in <code>DOMParser</code>. An optional base URL lets you resolve relative image paths such as <code>/images/hero.png</code> so the inspector can evaluate them.</li>
      </ul>
      <p><strong>Why Public URL mode often switches to Paste HTML Source:</strong> Modern browsers enforce <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS" target="_blank" rel="noopener noreferrer">Cross-Origin Resource Sharing (CORS)</a>. Most public websites do not send <code>Access-Control-Allow-Origin</code> headers permitting arbitrary web apps to read their HTML response. When a site blocks that fetch, Website Image Audit displays a CORS notice and switches to Paste HTML Source mode so you can copy markup via <em>View Page Source</em> and inspect it directly.</p>
      <p><strong>Basic URL safety filtering:</strong> Before attempting a Public URL fetch, the tool blocks non-HTTP(S) protocols as well as common private or internal host patterns—including <code>localhost</code>, <code>.local</code>, <code>.internal</code>, <code>127.*</code>, <code>10.*</code>, <code>0.*</code>, <code>169.254.*</code>, <code>192.168.*</code>, <code>172.16.*–172.31.*</code>, <code>[::1]</code>, <code>[fe80:*</code>, <code>[fc00:*</code>, and <code>[fd*</code>. Client-side checks help prevent accidental internal requests, though server-enforced SSRF defenses remain the stronger boundary in any backend crawler.</p>
      <p><strong>Network transparency note:</strong> While HTML parsing in Paste HTML Source mode takes place locally inside your browser tab, any absolute <code>http://</code> or <code>https://</code> image URLs found in the pasted markup may trigger direct browser image probes (to read natural dimensions) and HTTP <code>HEAD</code> requests (with a 3.5-second timeout) to check <code>Content-Length</code>. Surrounding website shell resources (such as analytics, advertising, or fonts) are separate from the image parsing step itself.</p>

      <h2>3. What Each Audit Finding Means (Measured vs. Estimated)</h2>
      <p>Website Image Audit inspects up to <strong>60 <code>&lt;img&gt;</code> elements</strong> per run, reading each tag's <code>src</code> or <code>data-src</code> attribute. Understanding how each finding is computed helps you prioritize real issues instead of chasing noise:</p>

      <div class="overflow-x-auto my-6">
        <table class="w-full text-left border-collapse text-xs sm:text-sm border border-slate-700">
          <thead>
            <tr class="bg-slate-800/80 text-white border-b border-slate-700">
              <th class="p-3 font-bold">Audit Check</th>
              <th class="p-3 font-bold">What Triggers a Flag</th>
              <th class="p-3 font-bold">Why It Matters</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-700/70">
            <tr>
              <td class="p-3 font-semibold text-white">Missing ALT attribute</td>
              <td class="p-3"><code>&lt;img&gt;</code> has no <code>alt</code> attribute at all</td>
              <td class="p-3">Accessibility barrier and weaker image context for search engines per <a href="https://developers.google.com/search/docs/appearance/google-images" target="_blank" rel="noopener noreferrer">Google Images guidance</a>.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Empty <code>alt=""</code></td>
              <td class="p-3">Attribute exists with blank/whitespace text</td>
              <td class="p-3">Valid when an image is purely decorative, per the <a href="https://www.w3.org/WAI/tutorials/images/decorative/" target="_blank" rel="noopener noreferrer">W3C WAI Images Tutorial</a>; needs text if informative.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Missing <code>width</code> / <code>height</code></td>
              <td class="p-3">Either HTML dimension attribute is omitted</td>
              <td class="p-3">Raises Cumulative Layout Shift (CLS) risk when browsers cannot reserve aspect ratio space before download.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Legacy Format</td>
              <td class="p-3">Extension detected as <code>PNG</code>, <code>JPG</code>, or <code>BMP</code></td>
              <td class="p-3">Modern formats like WebP or AVIF can often store similar visual detail in fewer bytes, depending on content.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Oversized Dimensions</td>
              <td class="p-3">Probed <code>naturalWidth</code> or <code>naturalHeight</code> exceeds 1920 px</td>
              <td class="p-3">Shipping 3000–4000 px photos inside smaller layout slots wastes decode memory and download bandwidth.</td>
            </tr>
            <tr>
              <td class="p-3 font-semibold text-white">Heavy Payload</td>
              <td class="p-3">Readable <code>Content-Length</code> exceeds 250 KB</td>
              <td class="p-3">Can slow mobile loading and Largest Contentful Paint (LCP) when the image sits above the fold.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>How to read "Measured" vs. "Estimated" values</h3>
      <p>Honest audits distinguish hard values from heuristics:</p>
      <ul>
        <li><strong>Measured byte sizes:</strong> Shown when a remote server exposes an HTTP <code>Content-Length</code> header in response to a <code>HEAD</code> request. If the server blocks cross-origin header access via CORS, the tool displays <em>Size hidden by CORS</em> instead of guessing. For inline <code>data:image/</code> Base64 strings, it computes an approximate decoded byte size using <code>length × 0.75</code>.</li>
        <li><strong>Estimated format savings:</strong> Shown as rule-of-thumb heuristic percentages (<code>~60%</code> for PNG, <code>~35%</code> for JPG, <code>~85%</code> for BMP, and <code>~40%</code> for GIF). Treat these strictly as rough starting cues: a simple flat PNG icon might barely shrink or look cleaner as SVG, while a noisy photograph can behave very differently across quality settings.</li>
        <li><strong><code>UNKNOWN</code> formats:</strong> Because format detection inspects file extensions or <code>data:image/</code> prefixes, modern image CDNs that serve extensionless proxy URLs (for example <code>/img?id=42</code>) appear as <code>UNKNOWN</code> even when they already deliver WebP or AVIF via content negotiation.</li>
      </ul>

      <h2>4. How Image Hygiene Supports Core Web Vitals and SEO</h2>
      <p>Google evaluates user experience metrics including <strong>Largest Contentful Paint (LCP)</strong> and <strong>Cumulative Layout Shift (CLS)</strong>. As explained in <a href="https://web.dev/optimize-lcp/" target="_blank" rel="noopener noreferrer">web.dev's LCP guide</a> and <a href="https://web.dev/optimize-cls/" target="_blank" rel="noopener noreferrer">CLS optimization guide</a>, the hero image on a page is commonly the LCP element, and images without reserved dimensions are a frequent cause of sudden layout jumps while loading.</p>
      <p>That matters even more beyond traditional search results. For instance, when teams run print-to-mobile campaigns—putting scannable QR codes created with a dedicated platform like <a href="https://2qrcode.com/" target="_blank" rel="noopener noreferrer">2qrcode.com</a> (or quick direct codes via <a href="/tool/qr-code-generator">fixpdf QR Code Generator</a>) onto flyers, menus, or packaging—visitors scan them on mobile cellular connections. If the destination landing page serves unresized 3 MB PNG banners, the bounce happens seconds after the scan.</p>
      <p>Keep in mind that image checks represent just one slice of technical SEO. For broader site health—crawlability, XML sitemaps, internal linking structure, indexing diagnostics, and organic growth workflows—explore our companion SEO resource <a href="https://naviseo.org/" target="_blank" rel="noopener noreferrer">naviseo.org</a>.</p>

      <h2>5. Step-by-Step Workflow to Audit and Fix Flagged Images</h2>
      <ol>
        <li><strong>Capture the page markup:</strong> Try your public HTTPS URL in <a href="/website-image-audit">Website Image Audit</a>. If the site blocks cross-origin fetches, open the page in your browser, choose <em>View Page Source</em>, copy the HTML, and switch to <em>Paste HTML Source</em> (enter the site's origin as the optional base URL so relative paths resolve cleanly).</li>
        <li><strong>Separate real defects from valid choices:</strong> Ignore <code>empty alt=""</code> warnings on purely decorative dividers or background flourishes. Prioritize missing <code>alt</code> attributes on informative photos, missing <code>width</code>/<code>height</code> attributes above the fold, and assets over 250 KB or wider than 1920 px.</li>
        <li><strong>Fix dimensions and formats in batch:</strong> Open flagged raster files in <a href="/optimization-studio">Image Optimization Studio</a> to resize toward actual display dimensions, strip unneeded EXIF metadata (or inspect individual files with <a href="/remove-image-metadata">Remove Image Metadata</a>), and export modern WebP or AVIF variants. For single-format jobs, you can also use <a href="/tool/image-resize">Image Resizer</a>, <a href="/tool/png-to-webp">PNG to WebP</a>, <a href="/tool/jpg-to-webp">JPG to WebP</a>, or <a href="/compress-image-to-100kb">Compress Image to 100 KB</a> when hitting strict CMS upload limits.</li>
        <li><strong>Sanitize inline or standalone vector graphics:</strong> If an audit flags heavy decorative PNG icons that could be vector instead, consider SVG and strip unnecessary XML metadata using <a href="/tool/svg-optimizer">SVG Optimizer</a>.</li>
        <li><strong>Update HTML attributes explicitly:</strong> Add concise, descriptive <code>alt</code> text describing what the image shows in context (avoid keyword stuffing), and include intrinsic <code>width</code> and <code>height</code> attributes matching the image's natural aspect ratio—see the <a href="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img" target="_blank" rel="noopener noreferrer">MDN &lt;img&gt; reference</a> and <a href="https://web.dev/learn/images/" target="_blank" rel="noopener noreferrer">web.dev Learn Images</a> for responsive <code>srcset</code> patterns.</li>
        <li><strong>Re-verify after deployment:</strong> Run the updated page through Website Image Audit again, then confirm actual transfer sizes and LCP/CLS timings inside your browser's Network panel and Lighthouse.</li>
      </ol>

      <h2>6. Common Mistakes and Real Limitations to Watch Out For</h2>
      <ul>
        <li><strong>Treating an image audit as a full SEO audit:</strong> Website Image Audit evaluates image tags on a single HTML document. It does not crawl links, test canonical tags, verify structured data, or report server response errors across a site.</li>
        <li><strong>Missing JavaScript-rendered images:</strong> Static HTML fetches and <em>View Page Source</em> only contain initial server markup. Images injected dynamically after hydration or scroll appear only if you copy the rendered DOM from browser DevTools (<em>Elements → Copy outerHTML</em>).</li>
        <li><strong>Ignoring CSS background images and <code>&lt;picture&gt;</code> sources:</strong> The parser inspects <code>&lt;img&gt;</code> elements only. Large hero images delivered via CSS <code>background-image</code> or alternative MIME types inside <code>&lt;source&gt;</code> tags require manual inspection in DevTools.</li>
        <li><strong>Over-relying on estimated savings percentages:</strong> A <code>~35%</code> or <code>~60%</code> badge is an estimate, not a promise. Some crisp photos already compressed efficiently can gain little or even grow larger when re-encoded poorly. Compare visual clarity side by side before deploying.</li>
        <li><strong>Writing keyword-stuffed alt text:</strong> Google's documentation explicitly discourages packing search terms into <code>alt</code> attributes. Describe the image naturally for a reader who cannot see it.</li>
      </ul>

      <h2>7. Next Steps</h2>
      <p>Start with your highest-traffic landing page or any mobile destination page linked from print campaigns or search snippets. Run a quick pass in <a href="/website-image-audit">Website Image Audit</a>, clean up the heaviest assets inside <a href="/optimization-studio">Image Optimization Studio</a>, and validate final performance with real browser measurements. For ongoing technical SEO fundamentals beyond image files—including site architecture, crawl budgets, and speed optimization—visit <a href="https://naviseo.org/" target="_blank" rel="noopener noreferrer">naviseo.org</a>. You can also review how fixpdf separates browser-local processing from network-based tools in our <a href="/privacy-center">Privacy Center</a>.</p>
    `,
    internalLinks: [
      {
        anchor: 'Website Image Audit',
        url: '/website-image-audit',
        description: 'Inspect page-level <img> tags for alt attributes, dimensions, formats, and payload size.'
      },
      {
        anchor: 'Image Optimization Studio',
        url: '/optimization-studio',
        description: 'Batch resize, strip metadata, and convert flagged images to WebP or AVIF.'
      },
      {
        anchor: 'Compress Image to 100 KB',
        url: '/compress-image-to-100kb',
        description: 'Target strict upload ceilings for portals and CMS thumbnails.'
      },
      {
        anchor: 'Image Resizer',
        url: '/tool/image-resize',
        description: 'Scale oversized images closer to their rendered display dimensions.'
      },
      {
        anchor: 'SVG Optimizer',
        url: '/tool/svg-optimizer',
        description: 'Minify and sanitize vector graphics to cut XML clutter.'
      },
      {
        anchor: 'PNG to WebP',
        url: '/tool/png-to-webp',
        description: 'Convert heavy legacy PNG screenshots and graphics to WebP.'
      },
      {
        anchor: 'JPG to WebP',
        url: '/tool/jpg-to-webp',
        description: 'Convert JPEG photographs toward smaller WebP web payloads.'
      },
      {
        anchor: 'QR Code Generator',
        url: '/tool/qr-code-generator',
        description: 'Create direct SVG/PNG QR codes for print-to-mobile campaigns.'
      },
      {
        anchor: 'Privacy Center',
        url: '/privacy-center',
        description: 'Clarification of browser-local operations vs. network-fetch and CDN tools.'
      }
    ],
    externalSources: [
      {
        title: 'Google Images SEO Best Practices',
        url: 'https://developers.google.com/search/docs/appearance/google-images',
        authority: 'Google Search Central'
      },
      {
        title: 'WAI Images Tutorial — Decorative Images',
        url: 'https://www.w3.org/WAI/tutorials/images/decorative/',
        authority: 'W3C Web Accessibility Initiative (WAI)'
      },
      {
        title: 'Learn Images — Image Performance Fundamentals',
        url: 'https://web.dev/learn/images/',
        authority: 'web.dev'
      },
      {
        title: 'Optimize Largest Contentful Paint (LCP)',
        url: 'https://web.dev/optimize-lcp/',
        authority: 'web.dev'
      },
      {
        title: 'Optimize Cumulative Layout Shift (CLS)',
        url: 'https://web.dev/optimize-cls/',
        authority: 'web.dev'
      },
      {
        title: 'Cross-Origin Resource Sharing (CORS)',
        url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS',
        authority: 'MDN Web Docs'
      },
      {
        title: 'HTML <img> Element Reference',
        url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img',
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
        question: 'Why does Website Image Audit show a CORS notice on my site?',
        answer: 'Because the tool fetches URLs directly from your browser without a remote proxy server. Most websites do not include Access-Control-Allow-Origin headers allowing third-party pages to read their HTML. Switching to Paste HTML Source lets you audit copied markup directly.'
      },
      {
        question: 'Does Paste HTML Source mode make zero network requests?',
        answer: 'HTML parsing itself runs locally via DOMParser. However, if the pasted markup contains http:// or https:// image URLs, your browser may attempt to load those images to measure natural dimensions and send HTTP HEAD requests to check Content-Length headers.'
      },
      {
        question: 'Is an empty alt="" attribute always an SEO error?',
        answer: 'No. According to W3C WAI accessibility guidance, empty alt="" is appropriate for purely decorative images so screen readers skip them. Only omit text when the image conveys no meaningful information; informative images still need concise descriptions.'
      },
      {
        question: 'Are the WebP/AVIF savings percentages exact measurements?',
        answer: 'No. Values such as ~60% for PNG or ~35% for JPG are heuristic estimates shown for quick triage. Actual savings depend on image complexity, existing compression, transparency, and chosen quality settings.'
      },
      {
        question: 'Why does a site hosted behind an image CDN show format as UNKNOWN?',
        answer: 'Format detection reads file extensions or data:image/ prefixes in the src or data-src string. Extensionless CDN routes often negotiate WebP or AVIF via HTTP headers, so check the actual Content-Type in browser DevTools for those URLs.'
      },
      {
        question: 'Can this tool replace Google Lighthouse or a full SEO crawl?',
        answer: 'No. Website Image Audit is a focused check on up to 60 <img> elements in a single HTML snapshot. Use Lighthouse, CrUX field data, and technical SEO crawlers or guidance on naviseo.org for full Core Web Vitals, indexing, and multi-page diagnostics.'
      }
    ],
    ctaText: 'Run a Free Website Image Audit',
    ctaLink: '/website-image-audit'
  }
];
