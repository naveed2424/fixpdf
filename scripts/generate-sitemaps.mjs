import fs from 'fs';
import os from 'os';
import path from 'path';
import { createRequire } from 'module';
import esbuild from 'esbuild';

const require = createRequire(import.meta.url);
const rootDir = process.cwd();
const outDir = path.join(rootDir, 'public');
const perLocaleDir = path.join(outDir, 'sitemaps');
const tmpBundle = path.join(os.tmpdir(), `fixpdf_sitemap_gen_${process.pid}.cjs`);

function createAssetPathMap() {
  const map = new Map();
  const distDir = path.join(rootDir, 'dist');
  const manifestPath = path.join(distDir, '.vite', 'manifest.json');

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

  const distAssetsDir = path.join(distDir, 'assets');
  if (fs.existsSync(distAssetsDir)) {
    const builtFiles = fs.readdirSync(distAssetsDir);
    const byBasename = new Map();
    for (const file of builtFiles) {
      const ext = path.extname(file);
      const rawBase = path.basename(file, ext);
      const stripped = rawBase.replace(/-[A-Za-z0-9_-]{6,16}$/, '');
      byBasename.set(`${stripped}${ext}`.toLowerCase(), `/assets/${file}`);
      byBasename.set(file.toLowerCase(), `/assets/${file}`);
    }
    const srcImagesDir = path.join(rootDir, 'src', 'assets', 'images');
    if (fs.existsSync(srcImagesDir)) {
      for (const imgFile of fs.readdirSync(srcImagesDir)) {
        const relKey = `src/assets/images/${imgFile}`;
        if (!map.has(relKey)) {
          const matched = byBasename.get(imgFile.toLowerCase());
          if (matched) map.set(relKey, matched);
        }
      }
    }
  }

  return map;
}

const entrySource = `
  import { generateMultiLocaleSitemaps, generateLlmsFullTxt, DEFAULT_SITE_URL } from './src/utils/sitemapGenerator';
  export { generateMultiLocaleSitemaps, generateLlmsFullTxt, DEFAULT_SITE_URL };
`;

try {
  const assetPathMap = createAssetPathMap();

  await esbuild.build({
    stdin: {
      contents: entrySource,
      resolveDir: rootDir,
      loader: 'ts'
    },
    bundle: true,
    platform: 'node',
    format: 'cjs',
    outfile: tmpBundle,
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
              const rel = path.relative(rootDir, args.path).replace(/\\/g, '/');
              const resolved = assetPathMap.get(rel) || `/${rel}`;
              return { contents: `module.exports = ${JSON.stringify(resolved)};`, loader: 'js' };
            }
          );
        }
      }
    ]
  });

  const { generateMultiLocaleSitemaps, generateLlmsFullTxt, DEFAULT_SITE_URL } = require(tmpBundle);
  const baseUrl = process.env.SITE_URL || DEFAULT_SITE_URL;
  const bundle = generateMultiLocaleSitemaps({
    baseUrl,
    includeCategories: true,
    includeLastMod: true,
    includeHreflang: true,
    includeImages: true
  });

  fs.mkdirSync(perLocaleDir, { recursive: true });

  for (const existing of fs.readdirSync(perLocaleDir)) {
    if (existing.startsWith('sitemap-') && existing.endsWith('.xml')) {
      fs.unlinkSync(path.join(perLocaleDir, existing));
    }
  }

  fs.writeFileSync(path.join(outDir, 'sitemap.xml'), bundle.indexXml, 'utf8');

  for (const item of bundle.locales) {
    fs.writeFileSync(path.join(outDir, item.filename), item.xml, 'utf8');
  }

  fs.writeFileSync(path.join(outDir, 'llms-full.txt'), generateLlmsFullTxt(baseUrl), 'utf8');

  console.log(
    `[sitemaps] Generated master sitemap.xml + ${bundle.localeCount} locale sitemaps + llms-full.txt (${bundle.perLocaleUrlCount} URLs/locale, ${bundle.locales[0]?.stats.imageCount ?? 0} images/locale, ${bundle.totalLocalizedUrls} total localized URLs) for ${bundle.baseUrl}`
  );
} finally {
  if (fs.existsSync(tmpBundle)) {
    fs.unlinkSync(tmpBundle);
  }
}
