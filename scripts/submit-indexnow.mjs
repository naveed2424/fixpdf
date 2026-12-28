/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Submit fixpdf.org URLs to IndexNow (Bing, Yandex, Naver, Seznam, Yep, etc.).
 *
 * Usage:
 *   npm run indexnow:dry-run
 *   npm run indexnow
 *   node scripts/submit-indexnow.mjs --url https://fixpdf.org/blog/my-post
 *   node scripts/submit-indexnow.mjs --all-locales
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const HOST = 'fixpdf.org';
const BASE_URL = `https://${HOST}`;
const INDEXNOW_KEY = 'dfc900989edd4a5fade150a6c845ab50';
const KEY_FILENAME = `${INDEXNOW_KEY}.txt`;
const KEY_LOCATION = `${BASE_URL}/${KEY_FILENAME}`;
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
const BATCH_SIZE = 10000;

function extractLocUrls(xmlText) {
  const matches = xmlText.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g);
  const urls = [];
  for (const m of matches) {
    const raw = m[1].trim().replace(/&amp;/g, '&');
    try {
      const parsed = new URL(raw);
      if (parsed.hostname === HOST) {
        urls.push(parsed.toString());
      }
    } catch {
      // skip malformed URLs
    }
  }
  return urls;
}

function collectUrls(args) {
  const explicitUrls = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--url' && args[i + 1]) {
      explicitUrls.push(args[i + 1]);
      i++;
    } else if (args[i].startsWith('--url=')) {
      explicitUrls.push(args[i].slice('--url='.length));
    }
  }

  if (explicitUrls.length > 0) {
    const valid = explicitUrls.filter((u) => {
      try {
        return new URL(u).hostname === HOST;
      } catch {
        return false;
      }
    });
    return [...new Set(valid)];
  }

  const allLocales = args.includes('--all-locales');
  const sitemapsDir = path.join(PUBLIC_DIR, 'sitemaps');
  const urls = new Set();

  if (allLocales && fs.existsSync(sitemapsDir)) {
    const files = fs
      .readdirSync(sitemapsDir)
      .filter((f) => f.startsWith('sitemap-') && f.endsWith('.xml'))
      .sort();
    for (const file of files) {
      const xml = fs.readFileSync(path.join(sitemapsDir, file), 'utf8');
      for (const u of extractLocUrls(xml)) urls.add(u);
    }
  } else {
    const enSitemap = path.join(sitemapsDir, 'sitemap-en.xml');
    if (!fs.existsSync(enSitemap)) {
      throw new Error(`Missing sitemap: ${enSitemap}. Run "npm run generate:sitemaps" first.`);
    }
    const xml = fs.readFileSync(enSitemap, 'utf8');
    for (const u of extractLocUrls(xml)) urls.add(u);
  }

  return [...urls];
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');

  const keyPath = path.join(PUBLIC_DIR, KEY_FILENAME);
  if (!fs.existsSync(keyPath)) {
    throw new Error(`IndexNow key file missing at ${keyPath}`);
  }
  const keyFileContent = fs.readFileSync(keyPath, 'utf8').trim();
  if (keyFileContent !== INDEXNOW_KEY) {
    throw new Error(`IndexNow key file content mismatch at ${keyPath}`);
  }

  const urlList = collectUrls(args);
  if (urlList.length === 0) {
    throw new Error('No valid fixpdf.org URLs found to submit.');
  }

  console.log(`[indexnow] Host: ${HOST}`);
  console.log(`[indexnow] Key location: ${KEY_LOCATION}`);
  console.log(`[indexnow] URLs prepared: ${urlList.length}`);
  console.log(`[indexnow] Sample: ${urlList.slice(0, 3).join(', ')}`);

  if (dryRun) {
    console.log('[indexnow] Dry run complete — no network request sent.');
    return;
  }

  for (let i = 0; i < urlList.length; i += BATCH_SIZE) {
    const batch = urlList.slice(i, i + BATCH_SIZE);
    const payload = {
      host: HOST,
      key: INDEXNOW_KEY,
      keyLocation: KEY_LOCATION,
      urlList: batch
    };

    const res = await fetch(INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload)
    });

    const text = await res.text().catch(() => '');
    console.log(
      `[indexnow] Batch ${Math.floor(i / BATCH_SIZE) + 1}: HTTP ${res.status} (${batch.length} URLs)${text ? ` — ${text}` : ''}`
    );

    if (!res.ok && res.status !== 202) {
      process.exitCode = 1;
    }
  }
}

main().catch((err) => {
  console.error('[indexnow] Error:', err.message || err);
  process.exit(1);
});
