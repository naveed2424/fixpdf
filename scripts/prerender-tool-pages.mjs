import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import esbuild from 'esbuild';

const require = createRequire(import.meta.url);
const rootDir = process.cwd();
const distDir = path.resolve(rootDir, 'dist');
const SITE_ORIGIN = 'https://fixpdf.org';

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
    export { SUPPORTED_LANGUAGES } from './src/data/languages';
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

  const hreflangTags = [
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(canonicalUrl)}" data-fixpdf-hreflang="true" />`,
    ...SUPPORTED_LANGUAGES.map((lang) => {
      const href =
        lang.code === 'en'
          ? canonicalUrl
          : `${canonicalUrl}?lang=${encodeURIComponent(lang.code)}`;
      return `<link rel="alternate" hreflang="${escapeHtml(lang.code)}" href="${escapeHtml(href)}" data-fixpdf-hreflang="true" />`;
    })
  ].join('\n    ');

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
        dateModified: '2026-12-24',
        url: canonicalUrl,
        image: ogImage,
        description: seoTarget.seoDescription,
        author: {
          '@type': 'Person',
          name: 'Naveed Afzal',
          url: `${SITE_ORIGIN}/portfolio`
        },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD'
        },
        publisher: {
          '@type': 'Organization',
          name: 'fixpdf',
          url: `${SITE_ORIGIN}/`
        }
      },
      {
        '@type': 'Article',
        '@id': `${canonicalUrl}#article`,
        headline: deepGuide.editorialTitle,
        description: seoTarget.directAnswer,
        datePublished: deepGuide.publishedDate,
        dateModified: '2026-12-24',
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
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer
          }
        }))
      }
    ]
  };

  const relatedTools = allTools
    .filter((t) => t.id !== tool.id && t.category === tool.category)
    .slice(0, 6);

  const prerenderBody = `<div id="root">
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
            ${specs.steps
              .map(
                (st) =>
                  `<li style="margin-bottom:10px;"><strong>${escapeHtml(st.title)}:</strong> ${escapeHtml(st.description)}</li>`
              )
              .join('\n            ')}
          </ol>
        </section>
        <section aria-label="Frequently Asked Questions" style="background:#fbf7ef;border:1px solid #dfd0b4;border-radius:14px;padding:20px;margin-bottom:24px;">
          <h2 style="font-size:20px;font-weight:700;margin:0 0 12px;color:#1f1b16;">Frequently Asked Questions</h2>
          ${specs.faq
            .map(
              (q) =>
                `<article style="margin-bottom:14px;"><h3 style="font-size:16px;font-weight:700;margin:0 0 4px;color:#1f1b16;">${escapeHtml(q.question)}</h3><p style="font-size:14px;margin:0;color:#3d3326;">${escapeHtml(q.answer)}</p></article>`
            )
            .join('\n          ')}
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

  let html = baseTemplate;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(seoTarget.seoTitle)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(seoTarget.seoDescription)}" />`
  );
  html = html.replace(
    /<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="keywords" content="${escapeHtml(keywords.join(', '))}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`
  );
  // Replace the 3 static homepage hreflang links with all 30 tool-specific hreflang links
  html = html.replace(
    /<link\s+rel="alternate"\s+hreflang="en"[\s\S]*?<link\s+rel="alternate"\s+hreflang="x-default"[^>]*\/?>/i,
    hreflangTags
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(seoTarget.seoTitle)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(seoTarget.seoDescription)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${escapeHtml(ogImage)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(seoTarget.seoTitle)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(seoTarget.seoDescription)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`
  );
  // Replace the homepage JSON-LD block with the tool-specific @graph (incl. HowTo + FAQPage)
  html = html.replace(
    /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script id="fixpdf-route-jsonld" type="application/ld+json">${safeJsonLd(jsonLd)}</script>`
  );
  // Replace the static homepage <div id="root">...</div> fallback with unique tool HTML
  html = html.replace(
    /<div\s+id="root">[\s\S]*?<\/div>\s*(?=<script\s+type="module"|<\/body>)/i,
    `${prerenderBody}\n  `
  );

  return { canonicalPath, html };
}

export async function prerenderToolPages(targetRootDir = rootDir, targetDistDir = distDir) {
  const templatePath = path.join(targetDistDir, 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Missing built template at ${templatePath}. Run vite build first.`);
  }
  const baseTemplate = fs.readFileSync(templatePath, 'utf8');
  const data = await bundlePrerenderData(targetRootDir, targetDistDir);
  const tools = data.TOOLS_DATA || [];

  let written = 0;
  for (const tool of tools) {
    const { canonicalPath, html } = buildToolHtml(baseTemplate, data, tool, tools);
    const outFile = path.join(targetDistDir, canonicalPath.replace(/^\/+/, ''), 'index.html');
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, html, 'utf8');
    written += 1;
  }

  return { written, toolCount: tools.length };
}

// Allow running directly via `node scripts/prerender-tool-pages.mjs`
const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);

if (isDirectRun) {
  prerenderToolPages()
    .then(({ written }) => {
      console.log(`[prerender] Generated ${written} independent static tool HTML pages in dist/`);
    })
    .catch((err) => {
      console.error('[prerender] Failed:', err);
      process.exit(1);
    });
}
