/**
 * fixpdf Hybrid Automatic Translation Service
 * Synchronizes React i18n dictionaries + React-safe client-side DOM Text/Attribute Translator
 * across 30 international languages (all Home, Tool, Blog, Legal, and Studio pages).
 */

export interface SupportedLang {
  code: string;
  googleCode: string;
  name: string;
  nativeName: string;
  flag: string;
  dir?: 'ltr' | 'rtl';
}

export const AUTO_TRANSLATE_LANGUAGES: SupportedLang[] = [
  { code: 'en', googleCode: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
  { code: 'fr', googleCode: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'es', googleCode: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'de', googleCode: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
  { code: 'it', googleCode: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹' },
  { code: 'pt', googleCode: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹' },
  { code: 'ar', googleCode: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', dir: 'rtl' },
  { code: 'ur', googleCode: 'ur', name: 'Urdu', nativeName: 'اردو', flag: '🇵🇰', dir: 'rtl' },
  { code: 'nl', googleCode: 'nl', name: 'Dutch', nativeName: 'Nederlands', flag: '🇳🇱' },
  { code: 'ru', googleCode: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺' },
  { code: 'zh', googleCode: 'zh-CN', name: 'Chinese', nativeName: '简体中文', flag: '🇨🇳' },
  { code: 'ja', googleCode: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
  { code: 'hi', googleCode: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  { code: 'bn', googleCode: 'bn', name: 'Bengali', nativeName: 'বাংলা', flag: '🇧🇩' },
  { code: 'tr', googleCode: 'tr', name: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷' },
  { code: 'pl', googleCode: 'pl', name: 'Polish', nativeName: 'Polski', flag: '🇵🇱' },
  { code: 'ko', googleCode: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷' },
  { code: 'id', googleCode: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', flag: '🇮🇩' },
  { code: 'vi', googleCode: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', flag: '🇻🇳' },
  { code: 'th', googleCode: 'th', name: 'Thai', nativeName: 'ไทย', flag: '🇹🇭' },
  { code: 'uk', googleCode: 'uk', name: 'Ukrainian', nativeName: 'Українська', flag: '🇺🇦' },
  { code: 'fa', googleCode: 'fa', name: 'Persian', nativeName: 'فارسی', flag: '🇮🇷', dir: 'rtl' },
  { code: 'he', googleCode: 'iw', name: 'Hebrew', nativeName: 'עברית', flag: '🇮🇱', dir: 'rtl' },
  { code: 'ms', googleCode: 'ms', name: 'Malay', nativeName: 'Bahasa Melayu', flag: '🇲🇾' },
  { code: 'el', googleCode: 'el', name: 'Greek', nativeName: 'Ελληνικά', flag: '🇬🇷' },
  { code: 'sv', googleCode: 'sv', name: 'Swedish', nativeName: 'Svenska', flag: '🇸🇪' },
  { code: 'cs', googleCode: 'cs', name: 'Czech', nativeName: 'Čeština', flag: '🇨🇿' },
  { code: 'ro', googleCode: 'ro', name: 'Romanian', nativeName: 'Română', flag: '🇷🇴' },
  { code: 'tl', googleCode: 'tl', name: 'Filipino', nativeName: 'Filipino', flag: '🇵🇭' },
  { code: 'sw', googleCode: 'sw', name: 'Swahili', nativeName: 'Kiswahili', flag: '🇰🇪' }
];

declare global {
  interface Window {
    google: any;
    googleTranslateElementInit: () => void;
    __matrixAutoTranslateInit?: boolean;
  }
}

export function fromGoogleLangCode(raw: string | null | undefined): string {
  if (!raw) return 'en';
  const low = raw.toLowerCase();
  if (low === 'zh-cn' || low === 'zh-hans' || low.startsWith('zh')) return 'zh';
  if (low === 'iw' || low === 'he') return 'he';
  const primary = low.split('-')[0];
  const matched = AUTO_TRANSLATE_LANGUAGES.find(
    (l) => l.code.toLowerCase() === low || l.code.toLowerCase() === primary
  );
  return matched ? matched.code : 'en';
}

export function toGoogleLangCode(langCode: string): string {
  const normalized = fromGoogleLangCode(langCode);
  const entry = AUTO_TRANSLATE_LANGUAGES.find((l) => l.code === normalized);
  return entry ? entry.googleCode : 'en';
}

/**
 * Detect the browser's preferred language code
 */
export function detectBrowserLanguage(): string {
  try {
    const navLangs = navigator.languages || [navigator.language || 'en'];
    for (const rawLang of navLangs) {
      if (!rawLang) continue;
      const primary = rawLang.split('-')[0].toLowerCase();
      const match = AUTO_TRANSLATE_LANGUAGES.find(
        (l) =>
          l.code.toLowerCase() === rawLang.toLowerCase() ||
          l.code.toLowerCase() === primary ||
          (rawLang.toLowerCase().startsWith('zh') && l.code === 'zh')
      );
      if (match) return match.code;
    }
  } catch {
    // fallback
  }
  return 'en';
}

export const LANGUAGE_STORAGE_KEY = 'matrix_preferred_lang';
const LEGACY_LANGUAGE_STORAGE_KEY = 'fixpdf_site_lang';
export const LANGUAGE_MANUAL_FLAG_KEY = 'fixpdf_lang_manual';
const GEO_CACHE_KEY = 'fixpdf_geo_lang_v1';
const GEO_CACHE_TTL_MS = 10 * 60 * 1000;

const COUNTRY_TO_LANG: Record<string, string> = {
  FR: 'fr', MC: 'fr', BE: 'fr', LU: 'fr', SN: 'fr', CI: 'fr', CM: 'fr',
  DE: 'de', AT: 'de', CH: 'de', LI: 'de',
  ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es', EC: 'es',
  GT: 'es', CU: 'es', DO: 'es', BO: 'es', VE: 'es', UY: 'es', PY: 'es',
  CR: 'es', PA: 'es', HN: 'es', SV: 'es', NI: 'es', PR: 'es',
  IT: 'it', SM: 'it', VA: 'it',
  PT: 'pt', BR: 'pt', AO: 'pt', MZ: 'pt',
  SA: 'ar', AE: 'ar', EG: 'ar', MA: 'ar', DZ: 'ar', TN: 'ar', IQ: 'ar',
  JO: 'ar', KW: 'ar', QA: 'ar', BH: 'ar', OM: 'ar', LB: 'ar', SY: 'ar',
  YE: 'ar', LY: 'ar', SD: 'ar',
  PK: 'ur',
  NL: 'nl',
  RU: 'ru', BY: 'ru', KZ: 'ru', KG: 'ru',
  CN: 'zh', TW: 'zh', HK: 'zh', MO: 'zh', SG: 'zh',
  JP: 'ja',
  IN: 'hi',
  BD: 'bn',
  TR: 'tr',
  PL: 'pl',
  KR: 'ko',
  ID: 'id',
  VN: 'vi',
  TH: 'th',
  UA: 'uk',
  IR: 'fa', AF: 'fa',
  IL: 'he',
  MY: 'ms', BN: 'ms',
  GR: 'el', CY: 'el',
  SE: 'sv',
  CZ: 'cs',
  RO: 'ro', MD: 'ro',
  PH: 'tl',
  KE: 'sw', TZ: 'sw', UG: 'sw',
  US: 'en', GB: 'en', CA: 'en', AU: 'en', NZ: 'en', IE: 'en', ZA: 'en'
};

const TIMEZONE_PREFIX_TO_LANG: Array<[RegExp, string]> = [
  [/^Europe\/(Berlin|Busingen|Vienna|Zurich|Vaduz)$/i, 'de'],
  [/^Europe\/(Paris|Monaco|Brussels|Luxembourg)$/i, 'fr'],
  [/^Europe\/(Madrid|Ceuta|Canary)$/i, 'es'],
  [/^America\/(Mexico_City|Cancun|Merida|Monterrey|Tijuana|Bogota|Lima|Santiago|Argentina|Caracas|Guayaquil|La_Paz|Montevideo|Asuncion|Guatemala|Havana|Santo_Domingo|Costa_Rica|Panama|Tegucigalpa|El_Salvador|Managua)/i, 'es'],
  [/^Europe\/(Rome|San_Marino|Vatican)$/i, 'it'],
  [/^(Europe\/Lisbon|Atlantic\/(Azores|Madeira)|America\/(Sao_Paulo|Rio_Branco|Fortaleza|Recife|Bahia|Manaus|Belem|Cuiaba|Porto_Velho))/i, 'pt'],
  [/^Europe\/Amsterdam$/i, 'nl'],
  [/^Europe\/(Moscow|Kaliningrad|Samara|Yekaterinburg|Novosibirsk|Krasnoyarsk|Irkutsk|Vladivostok|Minsk)$/i, 'ru'],
  [/^Europe\/Warsaw$/i, 'pl'],
  [/^Europe\/Istanbul$/i, 'tr'],
  [/^Europe\/(Kyiv|Kiev)$/i, 'uk'],
  [/^Europe\/Athens$/i, 'el'],
  [/^Europe\/Stockholm$/i, 'sv'],
  [/^Europe\/Prague$/i, 'cs'],
  [/^Europe\/Bucharest$/i, 'ro'],
  [/^Asia\/Karachi$/i, 'ur'],
  [/^Asia\/(Riyadh|Dubai|Cairo|Baghdad|Kuwait|Qatar|Bahrain|Muscat|Amman|Beirut|Damascus|Aden|Jerusalem)/i, 'ar'],
  [/^Africa\/(Cairo|Casablanca|Algiers|Tunis|Tripoli|Khartoum)$/i, 'ar'],
  [/^Asia\/Jerusalem$/i, 'he'],
  [/^Asia\/(Tehran|Kabul)$/i, 'fa'],
  [/^Asia\/Tokyo$/i, 'ja'],
  [/^Asia\/Seoul$/i, 'ko'],
  [/^Asia\/(Shanghai|Chongqing|Urumqi|Hong_Kong|Macau|Taipei)$/i, 'zh'],
  [/^Asia\/(Kolkata|Calcutta)$/i, 'hi'],
  [/^Asia\/Dhaka$/i, 'bn'],
  [/^Asia\/(Jakarta|Pontianak|Makassar|Jayapura)$/i, 'id'],
  [/^Asia\/(Ho_Chi_Minh|Saigon)$/i, 'vi'],
  [/^Asia\/Bangkok$/i, 'th'],
  [/^Asia\/Kuala_Lumpur$/i, 'ms'],
  [/^Asia\/Manila$/i, 'tl'],
  [/^Africa\/(Nairobi|Dar_es_Salaam|Kampala)$/i, 'sw']
];

function isSearchCrawler(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /bot|crawl|spider|slurp|googlebot|bingbot|duckduckbot|yandex|baiduspider|facebookexternalhit|twitterbot/i.test(
    navigator.userAgent || ''
  );
}

export function detectTimezoneLanguage(): string | null {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!tz) return null;
    // Check Hebrew before generic Asia/Jerusalem Arabic rule
    if (/^Asia\/Jerusalem$/i.test(tz)) return 'he';
    for (const [pattern, code] of TIMEZONE_PREFIX_TO_LANG) {
      if (pattern.test(tz)) return code;
    }
  } catch {
    // ignore Intl errors
  }
  return null;
}

export function countryCodeToLanguage(countryCode: string | null | undefined): string | null {
  if (!countryCode) return null;
  const iso = countryCode.trim().toUpperCase();
  const mapped = COUNTRY_TO_LANG[iso];
  return mapped ? fromGoogleLangCode(mapped) : null;
}

function readCachedGeoLang(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(GEO_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { lang?: string; ts?: number };
    if (
      typeof parsed.lang === 'string' &&
      typeof parsed.ts === 'number' &&
      Date.now() - parsed.ts < GEO_CACHE_TTL_MS
    ) {
      return fromGoogleLangCode(parsed.lang);
    }
  } catch {
    // ignore sessionStorage errors
  }
  return null;
}

function writeCachedGeoLang(langCode: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(GEO_CACHE_KEY, JSON.stringify({ lang: langCode, ts: Date.now() }));
  } catch {
    // ignore sessionStorage errors
  }
}

async function detectGeoCountryLanguage(): Promise<string | null> {
  const cached = readCachedGeoLang();
  if (cached) return cached;

  const endpoints = [
    { url: 'https://get.geojs.io/v1/ip/country.json', field: 'country' },
    { url: 'https://api.country.is/', field: 'country' }
  ];

  for (const ep of endpoints) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 2500);
    try {
      const res = await fetch(ep.url, { signal: controller.signal, credentials: 'omit' });
      window.clearTimeout(timer);
      if (!res.ok) continue;
      const data = (await res.json()) as Record<string, unknown>;
      const iso = typeof data[ep.field] === 'string' ? (data[ep.field] as string) : null;
      const mapped = countryCodeToLanguage(iso);
      if (mapped) {
        writeCachedGeoLang(mapped);
        return mapped;
      }
    } catch {
      window.clearTimeout(timer);
    }
  }
  return null;
}

function readStoredLanguage(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const primary = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (primary) return primary;
    const legacy = window.localStorage.getItem(LEGACY_LANGUAGE_STORAGE_KEY);
    if (legacy) {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, legacy);
      return legacy;
    }
  } catch {
    // ignore storage access restrictions
  }
  return null;
}

export function hasManualLanguagePreference(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(LANGUAGE_MANUAL_FLAG_KEY) === '1' && readStoredLanguage() !== null;
  } catch {
    return false;
  }
}

function writeStoredLanguage(uiCode: string, isManual = true): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, uiCode);
    window.localStorage.setItem(LEGACY_LANGUAGE_STORAGE_KEY, uiCode);
    if (isManual) {
      window.localStorage.setItem(LANGUAGE_MANUAL_FLAG_KEY, '1');
    }
  } catch {
    // ignore quota / storage access errors
  }
}

export function hasSavedLanguagePreference(): boolean {
  return hasManualLanguagePreference();
}

export function applyDocumentLanguageMeta(langCode: string): string {
  const uiCode = fromGoogleLangCode(langCode);
  if (typeof document !== 'undefined') {
    const langObj = AUTO_TRANSLATE_LANGUAGES.find((l) => l.code === uiCode);
    document.documentElement.lang = uiCode;
    document.documentElement.dir = langObj?.dir || 'ltr';
  }
  return uiCode;
}

export function subscribeLanguageStorage(onChange: (langCode: string) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (event: StorageEvent) => {
    if (
      (event.key === LANGUAGE_STORAGE_KEY || event.key === LEGACY_LANGUAGE_STORAGE_KEY) &&
      event.newValue
    ) {
      const normalized = fromGoogleLangCode(event.newValue);
      applyDocumentLanguageMeta(normalized);
      currentTargetLang = normalized;
      if (normalized === 'en') {
        translationRunId += 1;
        restoreEnglishDomNodes();
      } else {
        rescanDomTranslation(normalized, 80);
      }
      onChange(normalized);
    }
  };
  window.addEventListener('storage', handler);
  return () => window.removeEventListener('storage', handler);
}

/**
 * Get current active translation language synchronously from URL override, localStorage, cookie, or browser locale
 */
export function getSavedLanguage(): string {
  if (typeof window === 'undefined') return 'en';

  // 1. Explicit URL query override (?lang=de, ?lang=fr, etc.)
  try {
    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get('lang');
    if (paramLang) {
      const normalized = fromGoogleLangCode(paramLang);
      const isSupported = AUTO_TRANSLATE_LANGUAGES.some(
        (l) => l.code === normalized || l.googleCode.toLowerCase() === paramLang.toLowerCase()
      );
      if (isSupported) {
        return normalized;
      }
    }
  } catch {
    // ignore URL parsing error
  }

  // 2. Explicit visitor-selected preference (stays locked until visitor changes it)
  if (hasManualLanguagePreference()) {
    const saved = readStoredLanguage();
    if (saved) return fromGoogleLangCode(saved);
  }

  // 3. Cached Geo-IP country language for current browsing session
  const cachedGeo = readCachedGeoLang();
  if (cachedGeo && !isSearchCrawler()) {
    return cachedGeo;
  }

  // 4. Region timezone match (catches Germany/France/etc. even on English OS browsers)
  if (!isSearchCrawler()) {
    const tzLang = detectTimezoneLanguage();
    if (tzLang && tzLang !== 'en') return tzLang;
  }

  // 5. Browser preferred language list
  return detectBrowserLanguage();
}

function setGoogleTransCookie(googleTargetLang: string) {
  const isEnglish = !googleTargetLang || googleTargetLang === 'en';
  const cookieVal = isEnglish ? '' : `/en/${googleTargetLang}`;
  const expires = isEnglish
    ? 'expires=Thu, 01 Jan 1970 00:00:00 UTC;'
    : 'max-age=31536000; SameSite=Lax;';

  document.cookie = `googtrans=${cookieVal}; path=/; ${expires}`;

  const host = window.location.hostname;
  if (host && host.includes('.')) {
    document.cookie = `googtrans=${cookieVal}; path=/; domain=${host}; ${expires}`;
    document.cookie = `googtrans=${cookieVal}; path=/; domain=.${host}; ${expires}`;
  }
}

// ============================================================================
// React-Safe Hybrid Client-Side DOM Translator (Text.nodeValue + Attribute Map)
// ============================================================================
const originalTextMap = new WeakMap<Text, string>();
const appliedTranslatedTextMap = new WeakMap<Text, string>();
const originalAttrMap = new WeakMap<Element, { placeholder?: string; title?: string; ariaLabel?: string }>();
const appliedAttrMap = new WeakMap<Element, { placeholder?: string; title?: string; ariaLabel?: string }>();

const memoryTranslationCache = new Map<string, Map<string, string>>();
let currentTargetLang = 'en';
let translationRunId = 0;
let activeRescanTimer: number | null = null;
let domObserver: MutationObserver | null = null;
let isMutatingDomForTranslation = false;

const SKIP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'CODE',
  'PRE',
  'SVG',
  'MATH',
  'TEXTAREA',
  'KBD',
  'SAMP'
]);

const BATCH_DELIM = '\n[[MIMG_BR_991]]\n';

function getLangCache(uiCode: string): Map<string, string> {
  let map = memoryTranslationCache.get(uiCode);
  if (map) return map;

  map = new Map<string, string>();
  try {
    const raw = sessionStorage.getItem(`fixpdf_tr_cache_v2_${uiCode}`);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, string>;
      Object.entries(parsed).forEach(([k, v]) => map!.set(k, v));
    }
  } catch {
    // ignore storage errors
  }
  memoryTranslationCache.set(uiCode, map);
  return map;
}

function persistLangCache(uiCode: string, map: Map<string, string>) {
  try {
    const obj: Record<string, string> = {};
    let count = 0;
    for (const [k, v] of map.entries()) {
      if (count > 800) break;
      obj[k] = v;
      count += 1;
    }
    sessionStorage.setItem(`fixpdf_tr_cache_v2_${uiCode}`, JSON.stringify(obj));
  } catch {
    // ignore quota errors
  }
}

function isSkippableElement(el: Element | null): boolean {
  if (!el) return true;
  if (SKIP_TAGS.has(el.tagName)) return true;
  if (
    el.closest(
      '.notranslate, [translate="no"], [data-adsense-helper-ui="true"], #google_translate_element, .skiptranslate, code, pre, svg'
    )
  ) {
    return true;
  }
  return false;
}

function shouldTranslateText(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.length < 2) return false;
  if (!/[a-zA-Z]{2,}/.test(trimmed)) return false;
  // Skip standalone URLs, emails, and short uppercase format pills
  if (/^(https?:\/\/|mailto:|www\.|[^\s@]+@[^\s@]+\.[^\s@]+$)/i.test(trimmed)) return false;
  if (/^[A-Z0-9.+_-]{1,8}(\s*(→|->|\/)\s*[A-Z0-9.+_-]{1,8})?$/.test(trimmed)) return false;
  return true;
}

async function fetchBatchTranslations(texts: string[], targetGoogleCode: string): Promise<string[]> {
  if (texts.length === 0) return [];
  const joined = texts.join(BATCH_DELIM);
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(
    targetGoogleCode
  )}&dt=t&q=${encodeURIComponent(joined)}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as unknown[];
  const segments = Array.isArray(data[0]) ? (data[0] as unknown[][]) : [];
  const translatedFull = segments.map((s) => (typeof s[0] === 'string' ? s[0] : '')).join('');
  const parts = translatedFull.split(/\n?\[\[\s*MIMG_BR_991\s*\]\]\n?/g);

  if (parts.length === texts.length) {
    return parts.map((p) => p.trim());
  }

  // Fallback per-string calls if delimiter shifted across script engines
  const fallbackResults: string[] = [];
  for (const single of texts) {
    try {
      const singleUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(
        targetGoogleCode
      )}&dt=t&q=${encodeURIComponent(single)}`;
      const r = await fetch(singleUrl);
      const d = (await r.json()) as unknown[];
      const segs = Array.isArray(d[0]) ? (d[0] as unknown[][]) : [];
      fallbackResults.push(segs.map((s) => (typeof s[0] === 'string' ? s[0] : '')).join('').trim() || single);
    } catch {
      fallbackResults.push(single);
    }
  }
  return fallbackResults;
}

function restoreEnglishDomNodes() {
  if (typeof document === 'undefined' || !document.body) return;
  isMutatingDomForTranslation = true;
  try {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const textNode = node as Text;
      const orig = originalTextMap.get(textNode);
      if (orig !== undefined && textNode.nodeValue !== orig) {
        textNode.nodeValue = orig;
      }
      appliedTranslatedTextMap.delete(textNode);
    }

    document.querySelectorAll('input[placeholder], [title], [aria-label]').forEach((el) => {
      const origAttr = originalAttrMap.get(el);
      if (!origAttr) return;
      if (origAttr.placeholder !== undefined && el.getAttribute('placeholder') !== origAttr.placeholder) {
        el.setAttribute('placeholder', origAttr.placeholder);
      }
      if (origAttr.title !== undefined && el.getAttribute('title') !== origAttr.title) {
        el.setAttribute('title', origAttr.title);
      }
      if (origAttr.ariaLabel !== undefined && el.getAttribute('aria-label') !== origAttr.ariaLabel) {
        el.setAttribute('aria-label', origAttr.ariaLabel);
      }
      appliedAttrMap.delete(el);
    });
  } finally {
    window.setTimeout(() => {
      isMutatingDomForTranslation = false;
    }, 30);
  }
}

async function translateDomTreeTo(uiCode: string) {
  if (typeof document === 'undefined' || !document.body || uiCode === 'en') return;
  const runId = ++translationRunId;
  const gCode = toGoogleLangCode(uiCode);
  const cache = getLangCache(uiCode);

  const textEntries: { node: Text; origCore: string; leadWs: string; trailWs: string }[] = [];
  const attrEntries: { el: Element; attr: 'placeholder' | 'title' | 'aria-label'; key: 'placeholder' | 'title' | 'ariaLabel'; orig: string }[] = [];

  // 1. Collect all eligible Text nodes in document.body
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let cur: Node | null;
  while ((cur = walker.nextNode())) {
    const textNode = cur as Text;
    const parent = textNode.parentElement;
    if (isSkippableElement(parent)) continue;

    const currentVal = textNode.nodeValue || '';
    const lastApplied = appliedTranslatedTextMap.get(textNode);

    let baseEnglish: string;
    if (originalTextMap.has(textNode) && lastApplied !== undefined && currentVal === lastApplied) {
      baseEnglish = originalTextMap.get(textNode)!;
    } else {
      // Newly mounted or updated by React
      baseEnglish = currentVal;
      originalTextMap.set(textNode, baseEnglish);
    }

    if (!shouldTranslateText(baseEnglish)) continue;

    const leadWsMatch = baseEnglish.match(/^\s*/);
    const trailWsMatch = baseEnglish.match(/\s*$/);
    const leadWs = leadWsMatch ? leadWsMatch[0] : '';
    const trailWs = trailWsMatch ? trailWsMatch[0] : '';
    const origCore = baseEnglish.trim();

    textEntries.push({ node: textNode, origCore, leadWs, trailWs });
  }

  // 2. Collect eligible attributes (placeholder, title, aria-label)
  document.querySelectorAll('input[placeholder], button[title], a[title]').forEach((el) => {
    if (isSkippableElement(el)) return;
    const storedOrig = originalAttrMap.get(el) || {};
    const storedApplied = appliedAttrMap.get(el) || {};

    (['placeholder', 'title'] as const).forEach((attrName) => {
      const mapKey = attrName;
      const val = el.getAttribute(attrName);
      if (!val) return;
      let baseVal = val;
      if (storedOrig[mapKey] !== undefined && storedApplied[mapKey] === val) {
        baseVal = storedOrig[mapKey]!;
      } else {
        storedOrig[mapKey] = baseVal;
        originalAttrMap.set(el, storedOrig);
      }
      if (shouldTranslateText(baseVal)) {
        attrEntries.push({ el, attr: attrName, key: mapKey, orig: baseVal.trim() });
      }
    });
  });

  // 3. Apply any already-cached translations synchronously
  const missingSet = new Set<string>();
  const applyCachedNow = () => {
    isMutatingDomForTranslation = true;
    try {
      for (const item of textEntries) {
        const hit = cache.get(item.origCore);
        if (hit) {
          const targetVal = `${item.leadWs}${hit}${item.trailWs}`;
          if (item.node.nodeValue !== targetVal) {
            item.node.nodeValue = targetVal;
          }
          appliedTranslatedTextMap.set(item.node, targetVal);
        } else {
          missingSet.add(item.origCore);
        }
      }
      for (const a of attrEntries) {
        const hit = cache.get(a.orig);
        if (hit) {
          if (a.el.getAttribute(a.attr) !== hit) {
            a.el.setAttribute(a.attr, hit);
          }
          const prev = appliedAttrMap.get(a.el) || {};
          prev[a.key] = hit;
          appliedAttrMap.set(a.el, prev);
        } else {
          missingSet.add(a.orig);
        }
      }
    } finally {
      window.setTimeout(() => {
        isMutatingDomForTranslation = false;
      }, 20);
    }
  };

  applyCachedNow();
  if (missingSet.size === 0) return;

  // 4. Chunk & fetch missing phrases cleanly in small batches
  const missingList = Array.from(missingSet);
  const chunks: string[][] = [];
  let currentChunk: string[] = [];
  let charBudget = 0;

  for (const phrase of missingList) {
    if (phrase.length > 1400) {
      if (currentChunk.length > 0) chunks.push(currentChunk);
      chunks.push([phrase]);
      currentChunk = [];
      charBudget = 0;
      continue;
    }
    if (currentChunk.length >= 16 || charBudget + phrase.length > 1400) {
      chunks.push(currentChunk);
      currentChunk = [];
      charBudget = 0;
    }
    currentChunk.push(phrase);
    charBudget += phrase.length + BATCH_DELIM.length;
  }
  if (currentChunk.length > 0) chunks.push(currentChunk);

  for (const chunk of chunks) {
    if (runId !== translationRunId || currentTargetLang !== uiCode) return;
    try {
      const results = await fetchBatchTranslations(chunk, gCode);
      if (runId !== translationRunId || currentTargetLang !== uiCode) return;

      chunk.forEach((src, i) => {
        const translated = results[i] || src;
        if (translated) cache.set(src, translated);
      });

      isMutatingDomForTranslation = true;
      try {
        for (const item of textEntries) {
          const hit = cache.get(item.origCore);
          if (hit && item.node.isConnected) {
            const targetVal = `${item.leadWs}${hit}${item.trailWs}`;
            if (item.node.nodeValue !== targetVal) {
              item.node.nodeValue = targetVal;
            }
            appliedTranslatedTextMap.set(item.node, targetVal);
          }
        }
        for (const a of attrEntries) {
          const hit = cache.get(a.orig);
          if (hit && a.el.isConnected) {
            if (a.el.getAttribute(a.attr) !== hit) {
              a.el.setAttribute(a.attr, hit);
            }
            const prev = appliedAttrMap.get(a.el) || {};
            prev[a.key] = hit;
            appliedAttrMap.set(a.el, prev);
          }
        }
      } finally {
        window.setTimeout(() => {
          isMutatingDomForTranslation = false;
        }, 20);
      }
    } catch {
      // Fail gracefully without interrupting interactive tools
    }
  }

  persistLangCache(uiCode, cache);
}

function ensureDomObserver() {
  if (typeof document === 'undefined' || !document.body || domObserver) return;

  domObserver = new MutationObserver((mutations) => {
    if (isMutatingDomForTranslation || currentTargetLang === 'en') return;

    let hasRelevantAddition = false;
    for (let i = 0; i < mutations.length; i++) {
      const m = mutations[i];
      if (m.type === 'childList' && m.addedNodes.length > 0) {
        hasRelevantAddition = true;
        break;
      }
    }
    if (hasRelevantAddition) {
      const isTouch =
        typeof window !== 'undefined' &&
        (window.innerWidth < 768 || Boolean(window.matchMedia?.('(pointer: coarse)').matches));
      rescanDomTranslation(currentTargetLang, isTouch ? 280 : 140);
    }
  });

  domObserver.observe(document.body, {
    childList: true,
    subtree: true
  });
}

/**
 * Apply a language change site-wide (React i18n dictionaries + Full DOM Text/Attr Translation)
 */
export function applySiteLanguage(langCode: string, isManual = true) {
  try {
    const uiCode = applyDocumentLanguageMeta(langCode);
    const gCode = toGoogleLangCode(uiCode);

    currentTargetLang = uiCode;
    if (isManual) {
      writeStoredLanguage(uiCode, true);
    }
    setGoogleTransCookie(gCode);

    if (activeRescanTimer !== null) {
      window.clearTimeout(activeRescanTimer);
      activeRescanTimer = null;
    }

    if (uiCode === 'en') {
      translationRunId += 1;
      restoreEnglishDomNodes();
    } else {
      ensureDomObserver();
      window.setTimeout(() => {
        if (currentTargetLang === uiCode) {
          void translateDomTreeTo(uiCode);
        }
      }, 90);
    }
  } catch (err) {
    console.error('Translation switch failed:', err);
  }
}

/**
 * Re-scan newly mounted SPA DOM views (e.g., BlogHub, BlogPostView, DedicatedToolPage, CompanyPages)
 */
export function rescanDomTranslation(langCode: string, delayMs = 140) {
  if (typeof window === 'undefined') return;
  const uiCode = fromGoogleLangCode(langCode);
  currentTargetLang = uiCode;
  if (uiCode === 'en') return;

  ensureDomObserver();

  if (activeRescanTimer !== null) {
    window.clearTimeout(activeRescanTimer);
  }

  activeRescanTimer = window.setTimeout(() => {
    if (currentTargetLang === uiCode) {
      void translateDomTreeTo(uiCode);
    }
  }, delayMs);
}

/**
 * Initialize Auto-translation engine on app mount.
 * Manual visitor selections stay locked until changed; otherwise auto-detects by
 * country (Geo-IP), region timezone, and browser language automatically.
 */
export function initAutoTranslate(onLanguageDetected?: (lang: string) => void) {
  if (typeof window === 'undefined' || window.__matrixAutoTranslateInit) return;
  window.__matrixAutoTranslateInit = true;

  let hasUrlLangParam = false;
  try {
    const params = new URLSearchParams(window.location.search);
    hasUrlLangParam = Boolean(params.get('lang'));
  } catch {
    // ignore
  }

  const targetInitialLang = getSavedLanguage();
  const hasManualPref = hasManualLanguagePreference();

  currentTargetLang = targetInitialLang;
  applyDocumentLanguageMeta(targetInitialLang);

  if (onLanguageDetected) {
    onLanguageDetected(targetInitialLang);
  }

  if (targetInitialLang !== 'en') {
    const gCode = toGoogleLangCode(targetInitialLang);
    setGoogleTransCookie(gCode);
    ensureDomObserver();
    window.setTimeout(() => {
      void translateDomTreeTo(targetInitialLang);
    }, 220);
  } else {
    setGoogleTransCookie('en');
  }

  // If visitor has NOT manually chosen a language (and no ?lang= URL param / crawler),
  // confirm visitor's actual country via fast Geo-IP so e.g. Germany -> German, France -> French
  // even when connecting on an English-OS browser or VPN.
  if (!hasManualPref && !hasUrlLangParam && !isSearchCrawler()) {
    void detectGeoCountryLanguage().then((geoLang) => {
      if (!geoLang || hasManualLanguagePreference()) return;
      if (geoLang !== currentTargetLang) {
        applySiteLanguage(geoLang, false);
        if (onLanguageDetected) {
          onLanguageDetected(geoLang);
        }
      }
    });
  }
}
