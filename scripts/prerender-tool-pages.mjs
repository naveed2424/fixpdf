import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import esbuild from 'esbuild';

const require = createRequire(import.meta.url);
const rootDir = process.cwd();
const distDir = path.resolve(rootDir, 'dist');
const SITE_ORIGIN = 'https://fixpdf.org';
const BUILD_MODIFIED_DATE = '2026-12-30';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function createAssetPathMap(targetDistDir) {
  const map = new Map();
  const manifestPath = path.join(targetDistDir, '.vite', 'manifest.json');
  if (fs.existsSync(manifestPath)) {
    try {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      for (const [srcKey, entry] of Object.entries(manifest)) {
        if (entry?.file) {
          map.set(srcKey.replace(/\\/g, '/'), `/${entry.file.replace(/^\/+/, '')}`);
        }
      }
    } catch {
      // ignore malformed manifest
    }
  }
  return map;
}

async function bundlePrerenderData(targetRootDir, targetDistDir) {
  const assetPathMap = createAssetPathMap(targetDistDir);
  const entrySource = `
    export { TOOLS_DATA, TOOL_CATEGORIES } from './src/data/toolsData';
    export { PRE_SEEDED_BLOG_POSTS, BLOG_CATEGORIES } from './src/data/blogData';
    export { INDEXABLE_LANGUAGES as SUPPORTED_LANGUAGES } from './src/data/languages';
    export { DIRECT_TOOL_SLUGS } from './src/utils/sitemapGenerator';
    export { getEnrichedToolSpecs, getToolDeepGuide } from './src/data/toolContentEnrichment';
    export { getToolSeoTarget } from './src/data/toolSeoTargets';
    export { getToolClosestMedia, resolveAbsoluteMediaUrl } from './src/utils/toolMediaMapper';
  `;

  const result = await esbuild.build({
    stdin: {
      contents: entrySource,
      resolveDir: targetRootDir,
      loader: 'ts'
    },
    bundle: true,
    write: false,
    platform: 'node',
    format: 'cjs',
    logLevel: 'silent',
    plugins: [
      {
        name: 'resolve-static-assets',
        setup(pluginBuild) {
          pluginBuild.onLoad(
            { filter: /\.(jpg|jpeg|png|webp|gif|svg|css|woff2?|ttf|eot)$/i },
            (args) => {
              if (/\.(css|woff2?|ttf|eot)$/i.test(args.path)) {
                return { contents: 'module.exports = "";', loader: 'js' };
              }
              const rel = path.relative(targetRootDir, args.path).replace(/\\/g, '/');
              const resolved = assetPathMap.get(rel) || `/${rel}`;
              return { contents: `module.exports = ${JSON.stringify(resolved)};`, loader: 'js' };
            }
          );
        }
      }
    ]
  });

  const mod = { exports: {} };
  const fn = new Function('exports', 'require', 'module', result.outputFiles[0].text);
  fn(mod.exports, require, mod);
  return mod.exports;
}

function buildHreflangBlock(canonicalUrl, supportedLanguages) {
  return [
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(canonicalUrl)}" data-fixpdf-hreflang="true" />`,
    ...supportedLanguages.map((lang) => {
      const href =
        lang.code === 'en'
          ? canonicalUrl
          : `${canonicalUrl}?lang=${encodeURIComponent(lang.code)}`;
      return `<link rel="alternate" hreflang="${escapeHtml(lang.code)}" href="${escapeHtml(href)}" data-fixpdf-hreflang="true" />`;
    })
  ].join('\n    ');
}

function applyTemplate(baseTemplate, opts) {
  const {
    title,
    description,
    keywords,
    canonicalUrl,
    ogImage,
    ogType = 'website',
    robots = 'index, follow',
    hreflangTags = '',
    jsonLd,
    bodyHtml,
    omitCanonical = false
  } = opts;

  let html = baseTemplate;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(description)}" />`
  );
  if (keywords) {
    html = html.replace(
      /<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="keywords" content="${escapeHtml(keywords)}" />`
    );
  }
  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="${escapeHtml(robots)}" />`
  );
  html = html.replace(
    /<meta\s+name="googlebot"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="googlebot" content="${escapeHtml(robots)}" />`
  );
  if (omitCanonical) {
    html = html.replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>\s*/i, '');
  } else {
    html = html.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`
    );
  }
  if (hreflangTags) {
    html = html.replace(
      /<link\s+rel="alternate"\s+hreflang="en"[\s\S]*?<link\s+rel="alternate"\s+hreflang="x-default"[^>]*\/?>/i,
      hreflangTags
    );
  } else if (omitCanonical) {
    html = html.replace(
      /<link\s+rel="alternate"\s+hreflang="en"[\s\S]*?<link\s+rel="alternate"\s+hreflang="x-default"[^>]*\/?>\s*/i,
      ''
    );
  }
  html = html.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:type" content="${escapeHtml(ogType)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(description)}" />`
  );
  if (!omitCanonical && canonicalUrl) {
    html = html.replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`
    );
  }
  if (ogImage) {
    html = html.replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${escapeHtml(ogImage)}" />`
    );
    html = html.replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`
    );
  }
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`
  );
  if (jsonLd) {
    html = html.replace(
      /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
      `<script id="fixpdf-route-jsonld" type="application/ld+json">${safeJsonLd(jsonLd)}</script>`
    );
  } else {
    html = html.replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>\s*/i, '');
  }
  html = html.replace(
    /<div\s+id="root">[\s\S]*?<\/div>\s*(?=<script\s+type="module"|<\/body>)/i,
    `${bodyHtml}\n  `
  );
  return html;
}

/**
 * Write flat .html file (e.g. dist/edit-pdf-text.html, dist/tool/split-pdf.html, dist/blog/post.html)
 * so Netlify Pretty URLs serves canonical URLs WITHOUT trailing-slash 301 redirects.
 */
function writeFlatHtml(targetDistDir, routePath, html) {
  const cleanRel = routePath.replace(/^\/+/, '').replace(/\/+$/, '');
  const outFile = path.join(targetDistDir, `${cleanRel}.html`);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, html, 'utf8');
}

function buildToolHtml(baseTemplate, data, tool, allTools) {
  const {
    DIRECT_TOOL_SLUGS,
    SUPPORTED_LANGUAGES,
    getEnrichedToolSpecs,
    getToolDeepGuide,
    getToolSeoTarget,
    getToolClosestMedia,
    resolveAbsoluteMediaUrl
  } = data;

  const isDirect = DIRECT_TOOL_SLUGS.has(tool.slug) || DIRECT_TOOL_SLUGS.has(tool.id);
  const canonicalPath = isDirect ? `/${tool.slug}` : `/tool/${tool.slug}`;
  const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;
  const categoryPath = `/category/${tool.category}`;
  const categoryUrl = `${SITE_ORIGIN}${categoryPath}`;

  const seoTarget = getToolSeoTarget(tool);
  const specs = getEnrichedToolSpecs(tool);
  const deepGuide = getToolDeepGuide(tool);
  const ogImage = resolveAbsoluteMediaUrl(getToolClosestMedia(tool).imageUrl, SITE_ORIGIN);
  const keywords = Array.from(
    new Set([seoTarget.primaryKeyword, ...seoTarget.secondaryKeywords, ...specs.longTailKeywords])
  ).slice(0, 12);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: tool.categoryName, item: categoryUrl },
          { '@type': 'ListItem', position: 3, name: tool.name, item: canonicalUrl }
        ]
      },
      {
        '@type': 'WebApplication',
        '@id': `${canonicalUrl}#webapp`,
        name: tool.name,
        applicationCategory: tool.categoryName || 'UtilitiesApplication',
        operatingSystem: 'All',
        browserRequirements: 'Requires HTML5 Canvas and JavaScript enabled.',
        dateModified: BUILD_MODIFIED_DATE,
        url: canonicalUrl,
        image: ogImage,
        description: seoTarget.seoDescription,
        author: { '@type': 'Person', name: 'Naveed Afzal', url: `${SITE_ORIGIN}/portfolio` },
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@type': 'Organization', name: 'fixpdf', url: `${SITE_ORIGIN}/` }
      },
      {
        '@type': 'Article',
        '@id': `${canonicalUrl}#article`,
        headline: deepGuide.editorialTitle,
        description: seoTarget.directAnswer,
        datePublished: deepGuide.publishedDate,
        dateModified: BUILD_MODIFIED_DATE,
        mainEntityOfPage: canonicalUrl,
        image: [ogImage],
        author: {
          '@type': 'Person',
          name: 'Naveed Afzal',
          jobTitle: 'Founder & Lead Writer at fixpdf',
          url: `${SITE_ORIGIN}/portfolio`
        },
        publisher: {
          '@type': 'Organization',
          name: 'fixpdf',
          url: `${SITE_ORIGIN}/`,
          logo: { '@type': 'ImageObject', url: `${SITE_ORIGIN}/favicon.svg` }
        },
        keywords: keywords.join(', ')
      },
      {
        '@type': 'HowTo',
        '@id': `${canonicalUrl}#howto`,
        name: `How to Use ${tool.name} (${tool.fromFormat} to ${tool.toFormat})`,
        description: seoTarget.seoDescription,
        step: specs.steps.map((st) => ({
          '@type': 'HowToStep',
          position: st.step,
          name: st.title,
          text: st.description
        }))
      },
      {
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#faq`,
        url: canonicalUrl,
        mainEntity: specs.faq.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer }
        }))
      }
    ]
  };

  const relatedTools = allTools
    .filter((t) => t.id !== tool.id && t.category === tool.category)
    .slice(0, 6);

  const bodyHtml = `<div id="root">
      <main style="max-width:960px;margin:0 auto;padding:40px 20px;font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:#1f1b16;background:#f6efe2;line-height:1.6;">
        <nav aria-label="Breadcrumb" style="font-size:13px;margin-bottom:20px;color:#5c4f3d;">
          <a href="/" style="color:#047857;text-decoration:none;font-weight:600;">fixpdf Home</a>
          <span aria-hidden="true"> / </span>
          <a href="${escapeHtml(categoryPath)}" style="color:#047857;text-decoration:none;font-weight:600;">${escapeHtml(tool.categoryName)}</a>
          <span aria-hidden="true"> / </span>
          <span>${escapeHtml(tool.name)}</span>
        </nav>
        <header style="margin-bottom:24px;">
          <h1 style="font-size:32px;line-height:1.2;font-weight:800;margin:0 0 12px;color:#1f1b16;">${escapeHtml(seoTarget.h1)}</h1>
          <p style="font-size:16px;color:#3d3326;margin:0;">${escapeHtml(tool.shortDescription)}</p>
        </header>
        <section aria-label="Direct Answer" style="background:#fbf7ef;border:1px solid #dfd0b4;border-radius:14px;padding:18px 20px;margin-bottom:24px;">
          <h2 style="font-size:15px;font-weight:700;margin:0 0 6px;color:#065f46;text-transform:uppercase;letter-spacing:0.04em;">Direct Answer</h2>
          <p style="font-size:15px;margin:0;color:#1f1b16;">${escapeHtml(seoTarget.directAnswer)}</p>
        </section>
        <section aria-label="How To" style="background:#fbf7ef;border:1px solid #dfd0b4;border-radius:14px;padding:20px;margin-bottom:24px;">
          <h2 style="font-size:20px;font-weight:700;margin:0 0 12px;color:#1f1b16;">How to Use ${escapeHtml(tool.name)}</h2>
          <ol style="margin:0;padding-left:20px;">
            ${specs.steps.map((st) => `<li style="margin-bottom:10px;"><strong>${escapeHtml(st.title)}:</strong> ${escapeHtml(st.description)}</li>`).join('\n            ')}
          </ol>
        </section>
        <section aria-label="Frequently Asked Questions" style="background:#fbf7ef;border:1px solid #dfd0b4;border-radius:14px;padding:20px;margin-bottom:24px;">
          <h2 style="font-size:20px;font-weight:700;margin:0 0 12px;color:#1f1b16;">Frequently Asked Questions</h2>
          ${specs.faq.map((q) => `<article style="margin-bottom:14px;"><h3 style="font-size:16px;font-weight:700;margin:0 0 4px;color:#1f1b16;">${escapeHtml(q.question)}</h3><p style="font-size:14px;margin:0;color:#3d3326;">${escapeHtml(q.answer)}</p></article>`).join('\n          ')}
        </section>
        ${
          relatedTools.length > 0
            ? `<section aria-label="Related Tools" style="background:#fbf7ef;border:1px solid #dfd0b4;border-radius:14px;padding:20px;">
          <h2 style="font-size:18px;font-weight:700;margin:0 0 10px;color:#1f1b16;">Related ${escapeHtml(tool.categoryName)}</h2>
          <ul style="margin:0;padding-left:18px;">
            ${relatedTools
              .map((rt) => {
                const rtDirect = DIRECT_TOOL_SLUGS.has(rt.slug) || DIRECT_TOOL_SLUGS.has(rt.id);
                const rtHref = rtDirect ? `/${rt.slug}` : `/tool/${rt.slug}`;
                return `<li style="margin-bottom:6px;"><a href="${escapeHtml(rtHref)}" style="color:#047857;font-weight:600;text-decoration:none;">${escapeHtml(rt.name)}</a> — ${escapeHtml(rt.fromFormat)} to ${escapeHtml(rt.toFormat)}</li>`;
              })
              .join('\n            ')}
          </ul>
        </section>`
            : ''
        }
      </main>
    </div>`;

  const html = applyTemplate(baseTemplate, {
    title: seoTarget.seoTitle,
    description: seoTarget.seoDescription,
    keywords: keywords.join(', '),
    canonicalUrl,
    ogImage,
    hreflangTags: buildHreflangBlock(canonicalUrl, SUPPORTED_LANGUAGES),
    jsonLd,
    bodyHtml
  });

  return { canonicalPath, html };
}

function buildBlogPostHtml(baseTemplate, data, post) {
  const { SUPPORTED_LANGUAGES, resolveAbsoluteMediaUrl } = data;
  const canonicalPath = `/blog/${post.slug}`;
  const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;
  const ogImage = resolveAbsoluteMediaUrl(post.heroImage?.url, SITE_ORIGIN) || `${SITE_ORIGIN}/og-fixpdf.png`;
  const lastMod = post.publishedDate > BUILD_MODIFIED_DATE ? post.publishedDate : BUILD_MODIFIED_DATE;
  const title = post.metaTitle || `${post.title} | fixpdf`;
  const description = post.metaDescription || post.title;
  const keywords = [post.primaryKeyword, ...(post.secondaryKeywords || [])].filter(Boolean).join(', ');

  const graph = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog & Guides', item: `${SITE_ORIGIN}/blog` },
        { '@type': 'ListItem', position: 3, name: post.title, item: canonicalUrl }
      ]
    },
    {
      '@type': 'BlogPosting',
      '@id': `${canonicalUrl}#article`,
      isPartOf: { '@type': 'WebSite', '@id': `${SITE_ORIGIN}/#website`, name: 'fixpdf', url: `${SITE_ORIGIN}/` },
      headline: post.title,
      description,
      datePublished: post.publishedDate,
      dateModified: lastMod,
      mainEntityOfPage: canonicalUrl,
      image: [ogImage],
      author: {
        '@type': 'Person',
        name: post.author?.name || 'Naveed Afzal',
        jobTitle: post.author?.role || 'Founder & Lead Writer at fixpdf',
        url: `${SITE_ORIGIN}/portfolio`
      },
      publisher: {
        '@type': 'Organization',
        name: 'fixpdf',
        url: `${SITE_ORIGIN}/`,
        logo: { '@type': 'ImageObject', url: `${SITE_ORIGIN}/favicon.svg` }
      },
      keywords
    }
  ];

  if (post.faq && post.faq.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      url: canonicalUrl,
      mainEntity: post.faq.map((q) => ({
        '@type': 'Question',
        name: q.question,
        acceptedAnswer: { '@type': 'Answer', text: q.answer }
      }))
    });
  }

  const faqHtml =
    post.faq && post.faq.length > 0
      ? `<section aria-label="Frequently Asked Questions" style="margin-top:28px;">
          <h2>Frequently Asked Questions</h2>
          ${post.faq.map((q) => `<article style="margin-bottom:14px;"><h3>${escapeHtml(q.question)}</h3><p>${escapeHtml(q.answer)}</p></article>`).join('\n          ')}
        </section>`
      : '';

  const bodyHtml = `<div id="root">
      <main style="max-width:920px;margin:0 auto;padding:40px 20px;font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:#f1f5f3;background:#0f3d2e;line-height:1.7;">
        <nav aria-label="Breadcrumb" style="font-size:13px;margin-bottom:18px;color:#d1fae5;">
          <a href="/" style="color:#fde68a;text-decoration:none;">fixpdf Home</a> / <a href="/blog" style="color:#fde68a;text-decoration:none;">Blog</a> / <span>${escapeHtml(post.title)}</span>
        </nav>
        <article>
          <header style="margin-bottom:24px;">
            <h1 style="font-size:32px;line-height:1.25;font-weight:800;margin:0 0 10px;color:#1f1b16;">${escapeHtml(post.title)}</h1>
            <p style="font-size:14px;color:#5a4d3a;margin:0;">By ${escapeHtml(post.author?.name || 'Naveed Afzal')} · Published ${escapeHtml(post.publishedDate)} · ${escapeHtml(post.readTime || '8 min read')}</p>
          </header>
          <div>${post.content || ''}</div>
          ${faqHtml}
          <p style="margin-top:24px;"><a href="${escapeHtml(post.ctaLink || '/')}" style="color:#34d399;font-weight:700;">${escapeHtml(post.ctaText || 'Open Tool on fixpdf')}</a> · <a href="/blog" style="color:#94a3b8;">All guides on /blog</a></p>
          <section aria-label="Companion Sites" style="margin-top:24px;padding:16px;border:1px solid #1e293b;border-radius:12px;">
            <h2 style="font-size:16px;margin:0 0 8px;color:#ffffff;">Companion Sites by Naveed Afzal</h2>
            <p style="margin:0;font-size:14px;color:#cbd5e1;">
              <a href="https://naviseo.org/" target="_blank" rel="noopener noreferrer" style="color:#34d399;">naviseo.org</a> (technical SEO, crawlability &amp; site-speed guides) ·
              <a href="https://2qrcode.com/" target="_blank" rel="noopener noreferrer" style="color:#34d399;">2qrcode.com</a> (dedicated QR code creation for links, menus &amp; print)
            </p>
          </section>
        </article>
      </main>
    </div>`;

  const html = applyTemplate(baseTemplate, {
    title,
    description,
    keywords,
    canonicalUrl,
    ogImage,
    ogType: 'article',
    hreflangTags: buildHreflangBlock(canonicalUrl, SUPPORTED_LANGUAGES),
    jsonLd: { '@context': 'https://schema.org', '@graph': graph },
    bodyHtml
  });

  return { canonicalPath, html };
}

function buildBlogHubHtml(baseTemplate, data) {
  const { PRE_SEEDED_BLOG_POSTS, SUPPORTED_LANGUAGES } = data;
  const canonicalPath = '/blog';
  const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;
  const title = `Technical Guides & PDF/Image Tutorials (${PRE_SEEDED_BLOG_POSTS.length}) | fixpdf`;
  const description = `Explore ${PRE_SEEDED_BLOG_POSTS.length} practical browser-local PDF editing, image compression, format conversion, OCR, and privacy guides written by Naveed Afzal.`;

  const listItems = PRE_SEEDED_BLOG_POSTS
    .map((p) => `<li style="margin-bottom:8px;"><a href="/blog/${escapeHtml(p.slug)}" style="color:#34d399;">${escapeHtml(p.title)}</a> — ${escapeHtml(p.publishedDate)}</li>`)
    .join('\n          ');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog & Guides', item: canonicalUrl }
        ]
      },
      {
        '@type': 'CollectionPage',
        '@id': `${canonicalUrl}#collection`,
        name: 'fixpdf Technical Guides & Engineering Blog',
        url: canonicalUrl,
        description
      }
    ]
  };

  const bodyHtml = `<div id="root">
      <main style="max-width:960px;margin:0 auto;padding:40px 20px;font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:#f1f5f3;background:#0f3d2e;line-height:1.6;">
        <h1>fixpdf Technical Guides &amp; Tutorials (${PRE_SEEDED_BLOG_POSTS.length})</h1>
        <p>${escapeHtml(description)}</p>
        <ul style="padding-left:20px;">
          ${listItems}
        </ul>
      </main>
    </div>`;

  return {
    canonicalPath,
    html: applyTemplate(baseTemplate, {
      title,
      description,
      canonicalUrl,
      ogImage: `${SITE_ORIGIN}/og-fixpdf.png`,
      hreflangTags: buildHreflangBlock(canonicalUrl, SUPPORTED_LANGUAGES),
      jsonLd,
      bodyHtml
    })
  };
}

function buildCategoryHtml(baseTemplate, data, cat) {
  const { TOOLS_DATA, DIRECT_TOOL_SLUGS, SUPPORTED_LANGUAGES } = data;
  const canonicalPath = `/category/${cat.id}`;
  const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;
  const catTools = TOOLS_DATA.filter((t) => t.category === cat.id);
  const title = `${cat.name} – ${catTools.length} Free Browser Tools | fixpdf`;
  const description = `${cat.name}: ${catTools.length} free browser-local utilities on fixpdf.org with no sign-up and no output watermarks.`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: cat.name, item: canonicalUrl }
        ]
      },
      {
        '@type': 'CollectionPage',
        '@id': `${canonicalUrl}#collection`,
        name: cat.name,
        url: canonicalUrl,
        description
      }
    ]
  };

  const bodyHtml = `<div id="root">
      <main style="max-width:960px;margin:0 auto;padding:40px 20px;font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:#f1f5f3;background:#0f3d2e;line-height:1.6;">
        <nav aria-label="Breadcrumb"><a href="/" style="color:#fde68a;">fixpdf Home</a> / <span>${escapeHtml(cat.name)}</span></nav>
        <h1>${escapeHtml(cat.name)} (${catTools.length} Tools)</h1>
        <p>${escapeHtml(description)}</p>
        <ul style="padding-left:20px;">
          ${catTools
            .map((t) => {
              const href = DIRECT_TOOL_SLUGS.has(t.slug) ? `/${t.slug}` : `/tool/${t.slug}`;
              return `<li style="margin-bottom:8px;"><a href="${escapeHtml(href)}" style="color:#fde68a;font-weight:600;">${escapeHtml(t.name)}</a> — ${escapeHtml(t.shortDescription)}</li>`;
            })
            .join('\n          ')}
        </ul>
      </main>
    </div>`;

  return {
    canonicalPath,
    html: applyTemplate(baseTemplate, {
      title,
      description,
      canonicalUrl,
      ogImage: `${SITE_ORIGIN}/og-fixpdf.png`,
      hreflangTags: buildHreflangBlock(canonicalUrl, SUPPORTED_LANGUAGES),
      jsonLd,
      bodyHtml
    })
  };
}

function buildCompanyPages(baseTemplate, data) {
  const { SUPPORTED_LANGUAGES, TOOLS_DATA, PRE_SEEDED_BLOG_POSTS } = data;
  const pages = [
    {
      path: '/about',
      title: 'About fixpdf – Browser-Local File & PDF Tools',
      h1: 'About fixpdf & Founder Naveed Afzal',
      desc: `Learn how fixpdf.org delivers ${TOOLS_DATA.length} browser-local PDF, image, and developer tools built by Naveed Afzal, a multilingual creator with 15 years of hands-on computer and web experience.`
    },
    {
      path: '/portfolio',
      title: 'Naveed Afzal – Founder & Creator Portfolio | fixpdf',
      h1: 'Naveed Afzal — Founder of fixpdf',
      desc: 'Portfolio and projects by Naveed Afzal, multilingual creator of fixpdf.org with 15 years of hands-on computer and web experience.'
    },
    {
      path: '/privacy-center',
      title: 'Privacy Center – Local vs. Network Processing | fixpdf',
      h1: 'fixpdf Privacy Center',
      desc: 'Transparent breakdown of browser-local processing, Website Image Audit URL fetches, OCR CDN language packs, and surrounding site tags on fixpdf.org.'
    },
    {
      path: '/methodology',
      title: 'Methodology & Browser Diagnostics | fixpdf',
      h1: 'Testing Methodology & Diagnostics',
      desc: 'How fixpdf documents compression trade-offs, local WebAssembly processing modes, and reproducible browser file benchmarks.'
    },
    {
      path: '/privacy',
      title: 'Privacy Policy | fixpdf',
      h1: 'Privacy Policy',
      desc: 'Privacy policy covering local file handling, analytics consent controls (Consent Mode v2), and user rights on fixpdf.org.'
    },
    {
      path: '/terms',
      title: 'Terms of Service | fixpdf',
      h1: 'Terms of Service',
      desc: 'Terms governing use of fixpdf.org browser utilities, guides, and downloaded outputs.'
    },
    {
      path: '/cookies',
      title: 'Cookie Policy | fixpdf',
      h1: 'Cookie Policy',
      desc: 'How fixpdf.org handles browser localStorage preferences, language choices, and analytics consent settings.'
    },
    {
      path: '/disclaimer',
      title: 'Disclaimer | fixpdf',
      h1: 'Disclaimer',
      desc: `Important scope and accuracy notes covering fixpdf's ${TOOLS_DATA.length} utilities and ${PRE_SEEDED_BLOG_POSTS.length} technical guides.`
    },
    {
      path: '/contact',
      title: 'Contact & Support | fixpdf',
      h1: 'Contact fixpdf',
      desc: 'Reach Naveed Afzal at Afzal460@gmail.com for bug reports, tool feedback, or editorial corrections on fixpdf.org.'
    },
    {
      path: '/sitemap',
      title: 'HTML & XML Sitemap Directory | fixpdf',
      h1: 'fixpdf Sitemap Directory',
      desc: `Browse all ${TOOLS_DATA.length} tools, 7 categories, ${PRE_SEEDED_BLOG_POSTS.length} guides, and the English XML sitemap on fixpdf.org (the UI language switcher remains available).`
    }
  ];

  return pages.map((page) => {
    const canonicalUrl = `${SITE_ORIGIN}${page.path}`;
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: page.h1, item: canonicalUrl }
      ]
    };
    const bodyHtml = `<div id="root">
      <main style="max-width:900px;margin:0 auto;padding:40px 20px;font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:#f1f5f3;background:#0f3d2e;line-height:1.6;">
        <nav aria-label="Breadcrumb"><a href="/" style="color:#fde68a;">fixpdf Home</a> / <span>${escapeHtml(page.h1)}</span></nav>
        <h1>${escapeHtml(page.h1)}</h1>
        <p>${escapeHtml(page.desc)}</p>
      </main>
    </div>`;
    return {
      canonicalPath: page.path,
      html: applyTemplate(baseTemplate, {
        title: page.title,
        description: page.desc,
        canonicalUrl,
        ogImage: `${SITE_ORIGIN}/og-fixpdf.png`,
        hreflangTags: buildHreflangBlock(canonicalUrl, SUPPORTED_LANGUAGES),
        jsonLd,
        bodyHtml
      })
    };
  });
}

function buildNotFoundHtml(baseTemplate) {
  return applyTemplate(baseTemplate, {
    title: 'Page Not Found (404) | fixpdf',
    description: 'The requested page could not be found on fixpdf.org. Browse free browser-local PDF and image tools from the homepage.',
    robots: 'noindex, follow',
    omitCanonical: true,
    jsonLd: null,
    bodyHtml: `<div id="root">
      <main style="max-width:760px;margin:0 auto;padding:64px 20px;font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:#f1f5f3;background:#0f3d2e;line-height:1.6;">
        <h1>404 — Page Not Found</h1>
        <p>The page you requested does not exist on fixpdf.org.</p>
        <p><a href="/" style="color:#fde68a;font-weight:700;">Browse all fixpdf tools</a> · <a href="/blog" style="color:#fde68a;font-weight:700;">Read guides</a></p>
      </main>
    </div>`
  });
}

export async function prerenderToolPages(targetRootDir = rootDir, targetDistDir = distDir) {
  const templatePath = path.join(targetDistDir, 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Missing built template at ${templatePath}. Run vite build first.`);
  }
  const baseTemplate = fs.readFileSync(templatePath, 'utf8');
  const data = await bundlePrerenderData(targetRootDir, targetDistDir);
  const tools = data.TOOLS_DATA || [];
  const posts = data.PRE_SEEDED_BLOG_POSTS || [];
  const categories = (data.TOOL_CATEGORIES || []).filter((c) => c.id !== 'all');

  let written = 0;

  // 1. All 119 tool pages (flat .html prevents Netlify trailing-slash 301 redirects)
  for (const tool of tools) {
    const { canonicalPath, html } = buildToolHtml(baseTemplate, data, tool, tools);
    writeFlatHtml(targetDistDir, canonicalPath, html);
    written += 1;
  }

  // 2. /blog hub + all blog post pages
  const blogHub = buildBlogHubHtml(baseTemplate, data);
  writeFlatHtml(targetDistDir, blogHub.canonicalPath, blogHub.html);
  written += 1;

  for (const post of posts) {
    const { canonicalPath, html } = buildBlogPostHtml(baseTemplate, data, post);
    writeFlatHtml(targetDistDir, canonicalPath, html);
    written += 1;
  }

  // 3. All 7 category pages
  for (const cat of categories) {
    const { canonicalPath, html } = buildCategoryHtml(baseTemplate, data, cat);
    writeFlatHtml(targetDistDir, canonicalPath, html);
    written += 1;
  }

  // 4. All 10 company/legal pages
  for (const page of buildCompanyPages(baseTemplate, data)) {
    writeFlatHtml(targetDistDir, page.canonicalPath, page.html);
    written += 1;
  }

  // 5. Private admin shell (noindex) so direct /admin still loads with real-404 handling
  fs.writeFileSync(
    path.join(targetDistDir, 'admin.html'),
      applyTemplate(baseTemplate, {
      title: 'Admin Panel & AI Growth Center | fixpdf',
      description: 'Private administration workspace for fixpdf.',
      robots: 'noindex, nofollow',
      omitCanonical: true,
      jsonLd: null,
      bodyHtml: '<div id="root"></div>'
      }),
    'utf8'
  );

  // 6. Explicit noindex 404.html (never inherits homepage canonical)
  fs.writeFileSync(path.join(targetDistDir, '404.html'), buildNotFoundHtml(baseTemplate), 'utf8');

  return { written, toolCount: tools.length, blogCount: posts.length, categoryCount: categories.length };
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);

if (isDirectRun) {
  prerenderToolPages()
    .then(({ written, toolCount, blogCount, categoryCount }) => {
      console.log(
        `[prerender] Generated ${written} flat static HTML pages in dist/ (${toolCount} tools, ${blogCount} blog posts, ${categoryCount} categories, blog hub, 10 company pages) + 404.html`
      );
    })
    .catch((err) => {
      console.error('[prerender] Failed:', err);
      process.exit(1);
    });
}
