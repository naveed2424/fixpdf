import crypto from 'crypto';
import dns from 'dns/promises';
import fs from 'fs';
import net from 'net';
import path from 'path';
import type { AuditFinding, AuditRun } from './types.ts';

const WORKSPACE_ROOT = path.resolve(process.cwd());
const ALLOWED_LIVE_HOST = 'fixpdf.org';
const LIVE_ORIGIN = 'https://fixpdf.org';
const LIVE_TIMEOUT_MS = 6000;

function safeReadWorkspaceFile(relativePath: string): string | null {
  const resolved = path.resolve(WORKSPACE_ROOT, relativePath);
  if (!resolved.startsWith(WORKSPACE_ROOT + path.sep)) {
    throw new Error('Disallowed path access outside workspace root');
  }
  if (!fs.existsSync(resolved)) return null;
  return fs.readFileSync(resolved, 'utf8');
}

function safeListDir(relativePath: string): string[] {
  const resolved = path.resolve(WORKSPACE_ROOT, relativePath);
  if (!resolved.startsWith(WORKSPACE_ROOT + path.sep)) {
    throw new Error('Disallowed directory access outside workspace root');
  }
  if (!fs.existsSync(resolved)) return [];
  return fs.readdirSync(resolved);
}

function isPrivateOrReservedIp(address: string): boolean {
  if (net.isIPv4(address)) {
    const parts = address.split('.').map(Number);
    const [a, b] = parts;
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    return false;
  }
  if (net.isIPv6(address)) {
    const lower = address.toLowerCase();
    return (
      lower === '::1' ||
      lower.startsWith('fe80:') ||
      lower.startsWith('fc') ||
      lower.startsWith('fd')
    );
  }
  return true;
}

async function safeFetchLiveFixpdf(pathname: string): Promise<{
  status: number;
  location: string | null;
  bodySample: string;
}> {
  if (!pathname.startsWith('/') || pathname.startsWith('//')) {
    throw new Error('Invalid live audit pathname');
  }
  const target = new URL(pathname, LIVE_ORIGIN);
  if (target.protocol !== 'https:' || target.hostname !== ALLOWED_LIVE_HOST) {
    throw new Error('Live audit host not allowed');
  }

  // Resolve DNS and block private/loopback/metadata addresses before fetching
  const resolved = await dns.lookup(target.hostname, { all: true });
  if (!resolved.length || resolved.some((r) => isPrivateOrReservedIp(r.address))) {
    throw new Error('Live audit destination resolved to a restricted IP range');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), LIVE_TIMEOUT_MS);
  try {
    const res = await fetch(target.toString(), {
      method: 'GET',
      redirect: 'manual',
      signal: controller.signal,
      headers: {
        'User-Agent': 'fixpdf-growth-audit/1.0 (+https://fixpdf.org)',
      },
    });
    const text = res.status >= 200 && res.status < 300 ? await res.text() : '';
    return {
      status: res.status,
      location: res.headers.get('location'),
      bodySample: text.slice(0, 4000),
    };
  } finally {
    clearTimeout(timer);
  }
}

function countLocs(xml: string | null): number {
  if (!xml) return 0;
  const matches = xml.match(/<loc>/g);
  return matches ? matches.length : 0;
}

function extractDirectToolSlugs(sitemapGenSource: string): string[] {
  const blockMatch = /export\s+const\s+DIRECT_TOOL_SLUGS\s*=\s*new\s+Set\(\[([\s\S]*?)\]\)/.exec(
    sitemapGenSource
  );
  if (!blockMatch) return [];
  const slugs: string[] = [];
  const itemRe = /'([a-z0-9-]+)'/g;
  let m: RegExpExecArray | null;
  while ((m = itemRe.exec(blockMatch[1])) !== null) {
    slugs.push(m[1]);
  }
  return slugs;
}

function parseNetlifyRedirects(toml: string): Array<{ from: string; to: string; status: number }> {
  const rules: Array<{ from: string; to: string; status: number }> = [];
  const blocks = toml.split('[[redirects]]').slice(1);
  for (const block of blocks) {
    const fromMatch = /from\s*=\s*"([^"]+)"/.exec(block);
    const toMatch = /to\s*=\s*"([^"]+)"/.exec(block);
    const statusMatch = /status\s*=\s*(\d+)/.exec(block);
    if (fromMatch && toMatch) {
      rules.push({
        from: fromMatch[1],
        to: toMatch[1],
        status: statusMatch ? Number(statusMatch[1]) : 301,
      });
    }
  }
  return rules;
}

function parsePublicRedirects(raw: string): Array<{ from: string; to: string; status: string }> {
  const rules: Array<{ from: string; to: string; status: string }> = [];
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const parts = trimmed.split(/\s+/);
    if (parts.length >= 3) {
      rules.push({ from: parts[0], to: parts[1], status: parts[2] });
    }
  }
  return rules;
}

const TOOL_DATA_FILE_RE = /^(toolsData|newToolsData|extraConverterToolsData|toolsEditPdfData|toolsBatch.*Data)\.ts$/;
const BLOG_DATA_FILE_RE = /^(blogData|newBlogPosts|pngToIcoSeoPost|qrBlogPosts|toolBlogPosts|toolBlogPostsBatch.*)\.ts$/;

async function countToolsFromData(): Promise<number> {
  try {
    const mod = (await import('../src/data/toolsData.ts')) as { TOOLS_DATA?: unknown[] };
    if (Array.isArray(mod.TOOLS_DATA)) {
      return mod.TOOLS_DATA.length;
    }
  } catch {
    // Fallback to static text count
  }
  const files = safeListDir('src/data').filter((f) => TOOL_DATA_FILE_RE.test(f));
  let total = 0;
  for (const file of files) {
    const src = safeReadWorkspaceFile(path.join('src/data', file));
    if (!src) continue;
    const matches = src.match(/\bfromFormat\s*:/g);
    total += matches ? matches.length : 0;
  }
  return total;
}

function countBlogsFromData(): number {
  const files = safeListDir('src/data').filter((f) => BLOG_DATA_FILE_RE.test(f));
  const slugs = new Set<string>();
  const slugRe = /\bslug\s*:\s*['"]([a-z0-9-]+)['"]/g;
  for (const file of files) {
    const src = safeReadWorkspaceFile(path.join('src/data', file));
    if (!src) continue;
    let m: RegExpExecArray | null;
    while ((m = slugRe.exec(src)) !== null) {
      slugs.add(m[1]);
    }
  }
  return slugs.size;
}

function detectDuplicateBlogSlugs(): string[] {
  const files = safeListDir('src/data').filter((f) => BLOG_DATA_FILE_RE.test(f));
  const seen = new Set<string>();
  const dups = new Set<string>();
  const slugRe = /\bslug\s*:\s*['"]([a-z0-9-]+)['"]/g;
  for (const file of files) {
    const src = safeReadWorkspaceFile(path.join('src/data', file));
    if (!src) continue;
    let m: RegExpExecArray | null;
    while ((m = slugRe.exec(src)) !== null) {
      if (seen.has(m[1])) dups.add(m[1]);
      seen.add(m[1]);
    }
  }
  return Array.from(dups);
}

function pushFinding(
  findings: AuditFinding[],
  input: Omit<AuditFinding, 'id' | 'evidenceType'>
): void {
  findings.push({
    id: crypto.randomUUID(),
    evidenceType: 'confirmed',
    ...input,
  });
}

export async function runDeterministicSeoAudit(options: {
  includeLiveCheck?: boolean;
}): Promise<AuditRun> {
  const startedAt = new Date().toISOString();
  const findings: AuditFinding[] = [];

  // 1. Sitemap parity (public vs dist)
  const publicSitemaps = safeListDir('public/sitemaps').filter(
    (f) => f.startsWith('sitemap-') && f.endsWith('.xml')
  );
  const publicEnXml = safeReadWorkspaceFile('public/sitemaps/sitemap-en.xml');
  const distEnXml = safeReadWorkspaceFile('dist/sitemaps/sitemap-en.xml');
  const publicEnUrls = countLocs(publicEnXml);
  const distEnUrls = distEnXml ? countLocs(distEnXml) : null;

  if (publicSitemaps.length !== 30) {
    pushFinding(findings, {
      checkKey: 'sitemap_locale_count',
      scope: 'repo',
      severity: 'medium',
      title: `Expected 30 locale sitemaps in public/sitemaps/, found ${publicSitemaps.length}`,
      summary: 'Locale sitemap coverage should match the 30 supported languages.',
      targetPath: 'public/sitemaps/',
      recommendation: 'Run npm run generate:sitemaps to rebuild all 30 locale sitemaps.',
      measuredValue: String(publicSitemaps.length),
      expectedValue: '30',
    });
  }

  if (publicEnXml && !publicEnXml.includes('https://fixpdf.org/edit-pdf-text')) {
    pushFinding(findings, {
      checkKey: 'sitemap_missing_edit_pdf_text',
      scope: 'repo',
      severity: 'high',
      title: 'public/sitemaps/sitemap-en.xml is missing /edit-pdf-text',
      summary: 'The flagship homepage PDF text editor route is not indexed in the committed English sitemap.',
      targetPath: 'public/sitemaps/sitemap-en.xml',
      recommendation: 'Run npm run generate:sitemaps and commit the updated public/sitemaps/ directory.',
      measuredValue: 'missing',
      expectedValue: 'https://fixpdf.org/edit-pdf-text',
    });
  }

  if (distEnUrls !== null && publicEnUrls !== distEnUrls) {
    pushFinding(findings, {
      checkKey: 'sitemap_public_dist_parity',
      scope: 'repo',
      severity: 'high',
      title: `Sitemap mismatch: public (${publicEnUrls} URLs) vs dist (${distEnUrls} URLs)`,
      summary: 'Committed public sitemaps are out of sync with the latest Vite build output.',
      targetPath: 'public/sitemaps/sitemap-en.xml',
      recommendation: 'Run npm run generate:sitemaps to align public/ and dist/ sitemaps.',
      measuredValue: String(publicEnUrls),
      expectedValue: String(distEnUrls),
    });
  }

  // 2. Canonical redirect integrity (netlify.toml & public/_redirects vs DIRECT_TOOL_SLUGS)
  const sitemapGenSource = safeReadWorkspaceFile('src/utils/sitemapGenerator.ts') ?? '';
  const directSlugs = extractDirectToolSlugs(sitemapGenSource);
  const netlifyToml = safeReadWorkspaceFile('netlify.toml') ?? '';
  const publicRedirectsRaw = safeReadWorkspaceFile('public/_redirects') ?? '';
  const netlifyRules = parseNetlifyRedirects(netlifyToml);
  const publicRules = parsePublicRedirects(publicRedirectsRaw);

  const missingNetlifyToolRedirects: string[] = [];
  const missingNetlifyToolsPluralRedirects: string[] = [];
  const missingPublicToolRedirects: string[] = [];

  for (const slug of directSlugs) {
    const hasNetlifyTool = netlifyRules.some((r) => r.from === `/tool/${slug}` && r.to === `/${slug}`);
    const hasNetlifyPlural = netlifyRules.some((r) => r.from === `/tools/${slug}` && r.to === `/${slug}`);
    const hasPublicTool = publicRules.some((r) => r.from === `/tool/${slug}` && r.to === `/${slug}`);
    if (!hasNetlifyTool) missingNetlifyToolRedirects.push(slug);
    if (!hasNetlifyPlural) missingNetlifyToolsPluralRedirects.push(slug);
    if (!hasPublicTool) missingPublicToolRedirects.push(slug);
  }

  if (missingNetlifyToolRedirects.length > 0) {
    pushFinding(findings, {
      checkKey: 'netlify_missing_direct_tool_redirect',
      scope: 'repo',
      severity: 'high',
      title: `netlify.toml missing /tool/<slug> 301 redirect(s): ${missingNetlifyToolRedirects.join(', ')}`,
      summary: 'Direct-tool canonical URLs without /tool/<slug> 301 rules risk duplicate indexing.',
      targetPath: 'netlify.toml',
      recommendation: 'Add matching 301 redirects from /tool/<slug> to /<slug> in netlify.toml.',
      measuredValue: `${missingNetlifyToolRedirects.length} missing`,
      expectedValue: '0 missing',
    });
  }

  if (missingNetlifyToolsPluralRedirects.length > 0) {
    pushFinding(findings, {
      checkKey: 'netlify_tools_double_hop',
      scope: 'repo',
      severity: 'medium',
      title: `netlify.toml /tools/<slug> creates double-hop redirects for: ${missingNetlifyToolsPluralRedirects.join(', ')}`,
      summary: 'Requests to /tools/<direct-slug> hit /tool/<slug> first instead of the canonical /<slug>.',
      targetPath: 'netlify.toml',
      recommendation: 'Add direct /tools/<slug> -> /<slug> 301 rules before the /tools/* wildcard.',
      measuredValue: `${missingNetlifyToolsPluralRedirects.length} double-hop`,
      expectedValue: '0 double-hop',
    });
  }

  if (missingPublicToolRedirects.length > 0) {
    pushFinding(findings, {
      checkKey: 'public_redirects_missing',
      scope: 'repo',
      severity: 'high',
      title: `public/_redirects missing /tool/<slug> 301 rule(s): ${missingPublicToolRedirects.join(', ')}`,
      summary: 'public/_redirects should stay aligned with netlify.toml canonical redirect rules.',
      targetPath: 'public/_redirects',
      recommendation: 'Mirror the missing 301 rules in public/_redirects.',
      measuredValue: `${missingPublicToolRedirects.length} missing`,
      expectedValue: '0 missing',
    });
  }

  // 3. llms.txt & robots.txt & ads.txt checks
  const toolCount = await countToolsFromData();
  const blogCount = countBlogsFromData();
  const llmsTxt = safeReadWorkspaceFile('public/llms.txt') ?? '';
  const robotsTxt = safeReadWorkspaceFile('public/robots.txt') ?? '';
  const adsTxt = safeReadWorkspaceFile('public/ads.txt');

  if (!llmsTxt.includes(`${toolCount} browser-local`)) {
    pushFinding(findings, {
      checkKey: 'llms_tool_count_drift',
      scope: 'repo',
      severity: 'low',
      title: `Verify tool count in public/llms.txt (detected ~${toolCount} tools)`,
      summary: 'Keep machine-readable AI discovery counts aligned with actual tools in src/data/.',
      targetPath: 'public/llms.txt',
      recommendation: 'Update public/llms.txt summary counts if new tools were added.',
      measuredValue: `${toolCount} tools detected`,
    });
  }

  if (!robotsTxt.includes('Sitemap: https://fixpdf.org/sitemap.xml')) {
    pushFinding(findings, {
      checkKey: 'robots_missing_sitemap',
      scope: 'repo',
      severity: 'medium',
      title: 'public/robots.txt is missing master Sitemap directive',
      summary: 'Search crawlers rely on the explicit Sitemap URL in robots.txt.',
      targetPath: 'public/robots.txt',
      recommendation: 'Add Sitemap: https://fixpdf.org/sitemap.xml to public/robots.txt.',
    });
  }

  if (!adsTxt || adsTxt.trim().length === 0) {
    pushFinding(findings, {
      checkKey: 'ads_txt_missing',
      scope: 'repo',
      severity: 'medium',
      title: 'public/ads.txt is missing or empty',
      summary: 'AdSense requires a valid ads.txt at the domain root.',
      targetPath: 'public/ads.txt',
      recommendation: 'Restore the authorized seller line in public/ads.txt.',
    });
  }

  // 4. index.html single-script sanity check (no duplicate GA4/AdSense)
  const indexHtml = safeReadWorkspaceFile('index.html') ?? '';
  const gtagMatches = indexHtml.match(/googletagmanager\.com\/gtag\/js/g) ?? [];
  const adsenseMatches = indexHtml.match(/adsbygoogle\.js/g) ?? [];
  if (gtagMatches.length > 1) {
    pushFinding(findings, {
      checkKey: 'index_duplicate_gtag',
      scope: 'repo',
      severity: 'medium',
      title: `Duplicate Google Analytics scripts detected in index.html (${gtagMatches.length})`,
      summary: 'Multiple gtag.js loads inflate page weight and skew event counts.',
      targetPath: 'index.html',
      recommendation: 'Keep exactly one gtag.js script in index.html.',
    });
  }
  if (adsenseMatches.length > 1) {
    pushFinding(findings, {
      checkKey: 'index_duplicate_adsense',
      scope: 'repo',
      severity: 'medium',
      title: `Duplicate AdSense scripts detected in index.html (${adsenseMatches.length})`,
      summary: 'Multiple adsbygoogle.js loads hurt mobile speed and policy compliance.',
      targetPath: 'index.html',
      recommendation: 'Keep exactly one AdSense script in index.html.',
    });
  }

  // 5. Duplicate blog slugs check
  const dupSlugs = detectDuplicateBlogSlugs();
  if (dupSlugs.length > 0) {
    pushFinding(findings, {
      checkKey: 'blog_duplicate_slugs',
      scope: 'repo',
      severity: 'medium',
      title: `Duplicate blog slug(s) detected: ${dupSlugs.slice(0, 5).join(', ')}`,
      summary: 'Duplicate slugs cause routing collisions and duplicate canonicals.',
      targetPath: 'src/data/',
      recommendation: 'Ensure every blog post slug in src/data/ is globally unique.',
      measuredValue: String(dupSlugs.length),
      expectedValue: '0',
    });
  }

  // 6. Dist bundle hygiene & secret/admin leakage guard
  let distJsAssetsCount = 0;
  let largestDistChunkKb: number | null = null;
  let largestDistChunkName: string | null = null;
  const distAssetsDir = path.resolve(WORKSPACE_ROOT, 'dist', 'assets');
  if (fs.existsSync(distAssetsDir)) {
    const jsFiles = fs.readdirSync(distAssetsDir).filter((f) => f.endsWith('.js'));
    distJsAssetsCount = jsFiles.length;
    for (const file of jsFiles) {
      const fullPath = path.join(distAssetsDir, file);
      const stat = fs.statSync(fullPath);
      const kb = Math.round(stat.size / 1024);
      if (largestDistChunkKb === null || kb > largestDistChunkKb) {
        largestDistChunkKb = kb;
        largestDistChunkName = file;
      }
      // Verify private server env identifiers never leaked into public dist bundle
      const content = fs.readFileSync(fullPath, 'utf8');
      if (
        content.includes('GROWTH_ADMIN_PASSCODE') ||
        content.includes('GROWTH_SESSION_SECRET') ||
        content.includes('GEMINI_API_KEY')
      ) {
        pushFinding(findings, {
          checkKey: 'dist_admin_leakage',
          scope: 'repo',
          severity: 'high',
          title: `Private server secret identifier detected in public asset ${file}`,
          summary: 'Server secrets and environment variable names must never ship in the public dist/ bundle.',
          targetPath: `dist/assets/${file}`,
          recommendation: 'Remove any src/ imports referencing growth-agent/ and rebuild dist/.',
        });
      }
    }
    if (largestDistChunkKb !== null && largestDistChunkKb > 1500) {
      pushFinding(findings, {
        checkKey: 'bundle_large_chunk',
        scope: 'repo',
        severity: 'info',
        title: `Largest JS chunk is ${largestDistChunkKb} KB (${largestDistChunkName})`,
        summary: 'Monitor lazy-loaded content chunks (like blogData) so tool pages stay fast on mobile.',
        targetPath: `dist/assets/${largestDistChunkName}`,
        recommendation: 'Keep blogData dynamically imported only inside blog views.',
        measuredValue: `${largestDistChunkKb} KB`,
        expectedValue: '<= 1500 KB recommended',
      });
    }
  }

  // 7. Optional metadata.json awareness (info only)
  const metadataRaw = safeReadWorkspaceFile('metadata.json') ?? '';
  if (metadataRaw.includes('Mimage')) {
    pushFinding(findings, {
      checkKey: 'metadata_legacy_name',
      scope: 'repo',
      severity: 'low',
      title: 'metadata.json still uses legacy workspace name "Mimage"',
      summary: 'AI Studio workspace metadata keeps the original name; public HTML/SEO uses fixpdf.',
      targetPath: 'metadata.json',
      recommendation: 'No action needed unless explicitly renaming workspace metadata.',
    });
  }

  // 8. Optional SSRF-safe live check against https://fixpdf.org
  const liveStatus: AuditRun['liveStatus'] = { checked: false };
  if (options.includeLiveCheck) {
    liveStatus.checked = true;
    try {
      const [home, robots, sitemap, llms, ads, editRedirect] = await Promise.all([
        safeFetchLiveFixpdf('/'),
        safeFetchLiveFixpdf('/robots.txt'),
        safeFetchLiveFixpdf('/sitemap.xml'),
        safeFetchLiveFixpdf('/llms.txt'),
        safeFetchLiveFixpdf('/ads.txt'),
        safeFetchLiveFixpdf('/tool/edit-pdf-text'),
      ]);
      liveStatus.homeStatus = home.status;
      liveStatus.robotsStatus = robots.status;
      liveStatus.sitemapStatus = sitemap.status;
      liveStatus.llmsStatus = llms.status;
      liveStatus.adsTxtStatus = ads.status;
      liveStatus.editPdfRedirectStatus = editRedirect.status;
      liveStatus.editPdfRedirectLocation = editRedirect.location;

      if (home.status !== 200) {
        pushFinding(findings, {
          checkKey: 'live_home_status',
          scope: 'live',
          severity: 'high',
          title: `Live homepage returned HTTP ${home.status}`,
          summary: 'https://fixpdf.org/ should return HTTP 200.',
          targetPath: 'https://fixpdf.org/',
          recommendation: 'Inspect Netlify deploy status immediately.',
          measuredValue: String(home.status),
          expectedValue: '200',
        });
      }
      if (editRedirect.status !== 301 || editRedirect.location !== '/edit-pdf-text') {
        pushFinding(findings, {
          checkKey: 'live_edit_pdf_redirect',
          scope: 'live',
          severity: 'medium',
          title: `Live /tool/edit-pdf-text returned ${editRedirect.status}${editRedirect.location ? ` -> ${editRedirect.location}` : ''}`,
          summary: 'Expected a direct 301 redirect to /edit-pdf-text once the latest netlify.toml is deployed.',
          targetPath: 'https://fixpdf.org/tool/edit-pdf-text',
          recommendation: 'Deploy the updated netlify.toml and public/_redirects to Netlify.',
          measuredValue: `${editRedirect.status} ${editRedirect.location ?? ''}`.trim(),
          expectedValue: '301 /edit-pdf-text',
        });
      }
      if (ads.status !== 200) {
        pushFinding(findings, {
          checkKey: 'live_ads_txt_status',
          scope: 'live',
          severity: 'high',
          title: `Live /ads.txt returned HTTP ${ads.status}`,
          summary: 'AdSense crawlers require HTTP 200 at https://fixpdf.org/ads.txt.',
          targetPath: 'https://fixpdf.org/ads.txt',
          recommendation: 'Verify public/ads.txt is published in the live Netlify deploy.',
        });
      }
    } catch (err) {
      liveStatus.error = err instanceof Error ? err.message : 'Unable to reach live domain';
      pushFinding(findings, {
        checkKey: 'live_check_unreachable',
        scope: 'live',
        severity: 'info',
        title: 'Live https://fixpdf.org check skipped or unreachable',
        summary: liveStatus.error,
        targetPath: 'https://fixpdf.org/',
        recommendation: 'Re-run the live check when outbound network access is available.',
      });
    }
  }

  const findingsCount = {
    high: findings.filter((f) => f.severity === 'high').length,
    medium: findings.filter((f) => f.severity === 'medium').length,
    low: findings.filter((f) => f.severity === 'low').length,
    info: findings.filter((f) => f.severity === 'info').length,
  };

  return {
    id: crypto.randomUUID(),
    startedAt,
    finishedAt: new Date().toISOString(),
    includeLiveCheck: Boolean(options.includeLiveCheck),
    repoMetrics: {
      toolCount,
      blogCount,
      localeSitemapCount: publicSitemaps.length,
      publicEnSitemapUrls: publicEnUrls,
      distEnSitemapUrls: distEnUrls,
      directSlugCount: directSlugs.length,
      netlifyRedirectCount: netlifyRules.length,
      publicRedirectsCount: publicRules.length,
      distJsAssetsCount,
      largestDistChunkKb,
      largestDistChunkName,
    },
    liveStatus,
    findingsCount,
    findings,
  };
}
