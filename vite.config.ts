import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';
import { build as esbuild } from 'esbuild';
import { defineConfig, type Plugin } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const nodeRequire = createRequire(import.meta.url);

function createAssetPathMap(rootDir: string): Map<string, string> {
  const map = new Map<string, string>();
  const distDir = path.resolve(rootDir, 'dist');
  const manifestPath = path.join(distDir, '.vite', 'manifest.json');

  if (fs.existsSync(manifestPath)) {
    try {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as Record<string, { file?: string }>;
      for (const [srcKey, entry] of Object.entries(manifest)) {
        if (entry?.file) {
          map.set(srcKey.replace(/\\/g, '/'), `/${entry.file.replace(/^\/+/, '')}`);
        }
      }
    } catch {
      // ignore malformed manifest and fall back to dist/assets scan
    }
  }

  const distAssetsDir = path.join(distDir, 'assets');
  if (fs.existsSync(distAssetsDir)) {
    const builtFiles = fs.readdirSync(distAssetsDir);
    const byBasename = new Map<string, string>();
    for (const file of builtFiles) {
      const ext = path.extname(file);
      const rawBase = path.basename(file, ext);
      // Strip trailing Vite content hash segment `-xxxxxxxx` when present
      const stripped = rawBase.replace(/-[A-Za-z0-9_-]{6,16}$/, '');
      byBasename.set(`${stripped}${ext}`.toLowerCase(), `/assets/${file}`);
      byBasename.set(file.toLowerCase(), `/assets/${file}`);
    }
    const srcImagesDir = path.resolve(rootDir, 'src/assets/images');
    if (fs.existsSync(srcImagesDir)) {
      for (const imgFile of fs.readdirSync(srcImagesDir)) {
        const relKey = `src/assets/images/${imgFile}`;
        if (!map.has(relKey)) {
          const matched = byBasename.get(imgFile.toLowerCase());
          if (matched) {
            map.set(relKey, matched);
          }
        }
      }
    }
  }

  return map;
}

async function buildMultiLocaleSitemapsInNode(rootDir: string, baseUrl?: string) {
  const entryPath = path.resolve(rootDir, 'src/utils/sitemapGenerator.ts');
  const assetPathMap = createAssetPathMap(rootDir);

  const bundled = await esbuild({
    entryPoints: [entryPath],
    bundle: true,
    write: false,
    format: 'cjs',
    platform: 'node',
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
              const rel = path.relative(rootDir, args.path).replace(/\\/g, '/');
              const resolved = assetPathMap.get(rel) || `/${rel}`;
              return { contents: `module.exports = ${JSON.stringify(resolved)};`, loader: 'js' };
            }
          );
        }
      }
    ]
  });

  const compiledCode = bundled.outputFiles[0].text;
  const mod = { exports: {} as any };
  const fn = new Function('exports', 'require', 'module', compiledCode);
  fn(mod.exports, nodeRequire, mod);

  return {
    bundle: mod.exports.generateMultiLocaleSitemaps(baseUrl ? { baseUrl } : {}),
    llmsFullTxt: mod.exports.generateLlmsFullTxt(baseUrl)
  };
}

function writeMultiLocaleSitemapsToDir(targetDir: string, generated: any) {
  const { bundle, llmsFullTxt } = generated;
  const perLocaleDir = path.join(targetDir, 'sitemaps');
  fs.mkdirSync(perLocaleDir, { recursive: true });
  for (const existing of fs.readdirSync(perLocaleDir)) {
    if (existing.startsWith('sitemap-') && existing.endsWith('.xml')) {
      fs.unlinkSync(path.join(perLocaleDir, existing));
    }
  }
  fs.writeFileSync(path.join(targetDir, 'sitemap.xml'), bundle.indexXml, 'utf8');
  if (llmsFullTxt) {
    fs.writeFileSync(path.join(targetDir, 'llms-full.txt'), llmsFullTxt, 'utf8');
  }
  for (const item of bundle.locales) {
    fs.writeFileSync(path.join(targetDir, item.filename), item.xml, 'utf8');
  }
}

function matchLocaleSitemapPath(pathname: string): string | null {
  const m = /^\/sitemaps\/sitemap-([a-z]{2,8})\.xml$/i.exec(pathname);
  return m ? m[1].toLowerCase() : null;
}

function fixpdfDynamicSitemapPlugin(): Plugin {
  return {
    name: 'fixpdf-dynamic-sitemap',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url || '/';
        const pathname = rawUrl.split('?')[0];
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          return next();
        }
        if (pathname === '/__download-master-prompt.pdf') {
          const pdfPath = path.resolve(
            __dirname,
            '.aistudio/artifacts/brain/26eb1c36-6923-484e-a182-645a56f92dec/fixpdf_master_blog_prompt_playbook.pdf'
          );
          if (fs.existsSync(pdfPath)) {
            const pdfBuf = fs.readFileSync(pdfPath);
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader(
              'Content-Disposition',
              'attachment; filename="fixpdf_master_blog_prompt_playbook.pdf"'
            );
            res.setHeader('Content-Length', String(pdfBuf.length));
            res.setHeader('Cache-Control', 'no-store');
            res.end(req.method === 'HEAD' ? undefined : pdfBuf);
            return;
          }
        }
        const localeCode = matchLocaleSitemapPath(pathname);
        if (pathname !== '/sitemap.xml' && pathname !== '/llms-full.txt' && !localeCode) {
          return next();
        }
        try {
          const parsedUrl = new URL(rawUrl, 'http://localhost');
          const customBase = parsedUrl.searchParams.get('baseUrl') || undefined;
          const mod = await server.ssrLoadModule('/src/utils/sitemapGenerator.ts');
          if (pathname === '/llms-full.txt') {
            const txtPayload = mod.generateLlmsFullTxt(customBase);
            res.statusCode = 200;
            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            res.setHeader('Cache-Control', 'no-store');
            res.end(req.method === 'HEAD' ? undefined : txtPayload);
            return;
          }
          let xmlPayload: string | undefined;
          if (pathname === '/sitemap.xml') {
            xmlPayload = mod.generateMultiLocaleSitemaps(customBase ? { baseUrl: customBase } : {}).indexXml;
          } else if (localeCode) {
            const generated = mod.generateDynamicSitemap({
              ...(customBase ? { baseUrl: customBase } : {}),
              locale: localeCode
            });
            xmlPayload = generated.xml;
          }
          if (!xmlPayload) return next();
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/xml; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(req.method === 'HEAD' ? undefined : xmlPayload);
        } catch (err) {
          next(err);
        }
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url || '/';
        const pathname = rawUrl.split('?')[0];
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          return next();
        }
        const localeCode = matchLocaleSitemapPath(pathname);
        if (pathname !== '/sitemap.xml' && pathname !== '/llms-full.txt' && !localeCode) {
          return next();
        }
        try {
          const parsedUrl = new URL(rawUrl, 'http://localhost');
          const customBase = parsedUrl.searchParams.get('baseUrl') || undefined;
          const { bundle, llmsFullTxt } = await buildMultiLocaleSitemapsInNode(__dirname, customBase);
          if (pathname === '/llms-full.txt') {
            res.statusCode = 200;
            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            res.end(req.method === 'HEAD' ? undefined : llmsFullTxt);
            return;
          }
          const xmlPayload =
            pathname === '/sitemap.xml'
              ? bundle.indexXml
              : bundle.locales.find((l: any) => l.locale.code === localeCode)?.xml;
          if (!xmlPayload) return next();
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/xml; charset=utf-8');
          res.end(req.method === 'HEAD' ? undefined : xmlPayload);
        } catch (err) {
          next(err);
        }
      });
    },
    async closeBundle() {
      try {
        const generated = await buildMultiLocaleSitemapsInNode(__dirname);
        const publicDir = path.resolve(__dirname, 'public');
        const distDir = path.resolve(__dirname, 'dist');
        writeMultiLocaleSitemapsToDir(publicDir, generated);
        if (fs.existsSync(distDir)) {
          writeMultiLocaleSitemapsToDir(distDir, generated);
          const { prerenderToolPages } = await import('./scripts/prerender-tool-pages.mjs');
          const { written } = await prerenderToolPages(__dirname, distDir);
          console.log(`[fixpdf-prerender] Generated ${written} static tool HTML pages in dist/`);
        }
      } catch (err) {
        console.warn('[fixpdf-dynamic-sitemap] Build-time generation skipped:', err);
      }
    }
  };
}

export default defineConfig(() => {
  return {
    base: '/',
    plugins: [react(), tailwindcss(), fixpdfDynamicSitemapPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      manifest: true,
      chunkSizeWarningLimit: 2000,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('/lucide-react/')) {
                return 'vendor-icons';
              }
              if (
                id.includes('/react/') ||
                id.includes('/react-dom/') ||
                id.includes('/scheduler/')
              ) {
                return 'vendor-react';
              }
            }
          }
        }
      }
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
