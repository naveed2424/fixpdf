import type { PDFFont, StandardFonts as StandardFontsType } from 'pdf-lib';
// @ts-ignore
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

export type MappedFontFamily = 'sans' | 'serif' | 'mono';

export interface FontStyleSpec {
  family: MappedFontFamily;
  bold: boolean;
  italic: boolean;
  standardFontKey: keyof typeof StandardFontsType;
  cssFamily: string;
  label: string;
}

export interface ExtractedTextRun {
  id: string;
  pageNumber: number; // 1-indexed
  originalText: string;
  text: string;
  /** Original font string reported by pdfjs (may be g_d0_f1 or embedded name) */
  rawFontName: string;
  /** Style hint from pdfjs textContent.styles[fontName].fontFamily */
  styleFamilyHint: string;
  /** Auto-matched font spec */
  matchedFont: FontStyleSpec;
  /** User-overridden font family (null = use matchedFont) */
  overrideFamily: MappedFontFamily | null;
  overrideBold: boolean | null;
  overrideItalic: boolean | null;
  /** Sampled ink color hex (e.g. #111827) */
  originalColorHex: string;
  colorHex: string;
  /** Sampled background fill hex used to cover original text seamlessly */
  backgroundColorHex: string;
  /** Unscaled PDF user-space coordinates (matches pdf-lib page coordinate system) */
  pdfX: number;
  pdfY: number;
  pdfWidth: number;
  pdfHeight: number;
  pdfFontSize: number;
  /** Override font size in PDF points (null = auto pdfFontSize) */
  overrideFontSize: number | null;
  /** Text baseline rotation in degrees (CCW, matches pdf-lib degrees()) */
  pdfAngleDeg: number;
  /** Normalized visual geometry relative to rendered page dimensions (0..100%) */
  leftPercent: number;
  topPercent: number;
  widthPercent: number;
  heightPercent: number;
  /** Baseline Y relative to top of rendered page (0..100%) */
  baselineTopPercent: number;
  /** Ascent ratio from pdfjs font metrics (approx 0.72 - 0.92) */
  ascentRatio: number;
  /** Descent ratio from pdfjs font metrics (negative, approx -0.32 - -0.14) */
  descentRatio: number;
  /** User nudge offsets in PDF points */
  offsetXPt: number;
  offsetYPt: number;
  /** If true, automatically shrinks fontSize on export so text never overflows slot */
  autoFitWidth: boolean;
  /** Marks run as deleted (covered with background fill, no new text drawn) */
  deleted: boolean;
  /** Live overflow status calculated in UI or export */
  fitStatus?: 'fit' | 'shrunk' | 'overflow';
}

export interface RenderedPdfPageData {
  pageNumber: number;
  dataUrl: string;
  /** Canvas pixel dimensions at render scale */
  canvasWidth: number;
  canvasHeight: number;
  /** PDF user-space point dimensions (unscaled) */
  pdfWidthPt: number;
  pdfHeightPt: number;
  rotation: number;
  /** Scale used when rendering preview bitmap */
  renderScale: number;
  /** Total extracted text characters (detects scanned / image-only pages) */
  extractedCharCount: number;
  isLikelyScanned: boolean;
  textRuns: ExtractedTextRun[];
}

export type EditorOverlayKind =
  | 'text'
  | 'image'
  | 'highlight'
  | 'whiteout'
  | 'rect'
  | 'circle'
  | 'line'
  | 'link'
  | 'check'
  | 'cross'
  | 'dot'
  | 'strikethrough'
  | 'underline';

export interface EditorOverlayItem {
  id: string;
  pageNumber: number; // matches source pageNumber (or negative / blank pageKey via pageKey)
  pageKey?: string;
  kind: EditorOverlayKind;
  xPercent: number;
  yPercent: number;
  widthPercent: number;
  heightPercent: number;
  text?: string;
  fontSize?: number;
  fontFamily?: MappedFontFamily;
  bold?: boolean;
  italic?: boolean;
  colorHex?: string;
  strokeColorHex?: string;
  fillColorHex?: string;
  strokeWidth?: number;
  linkUrl?: string;
  imageDataUrl?: string;
}

export interface EditorPageDescriptor {
  key: string;
  kind: 'source' | 'blank';
  sourcePageNumber?: number; // 1-indexed original PDF page number
  rotationDeltaDeg: number; // 0, 90, 180, 270
  widthPt: number;
  heightPt: number;
  deleted?: boolean;
}

export interface ExportTextEditResult {
  blob: Blob;
  byteSize: number;
  editedRunsCount: number;
  deletedRunsCount: number;
  addedOverlaysCount: number;
  insertedPagesCount: number;
  deletedPagesCount: number;
  rotatedPagesCount: number;
  overflowWarnings: string[];
  nonWinAnsiCharacters: number;
}

export const FONT_FAMILY_OPTIONS: { value: MappedFontFamily; label: string; sampleCss: string }[] = [
  { value: 'sans', label: 'Sans-Serif (Helvetica / Arial)', sampleCss: 'Helvetica, Arial, sans-serif' },
  { value: 'serif', label: 'Serif (Times / Georgia)', sampleCss: '"Times New Roman", Georgia, serif' },
  { value: 'mono', label: 'Monospace (Courier)', sampleCss: '"Courier New", Courier, monospace' }
];

const CSS_FONT_MAP: Record<MappedFontFamily, string> = {
  sans: 'Helvetica, Arial, "Liberation Sans", sans-serif',
  serif: '"Times New Roman", Times, Georgia, serif',
  mono: '"Courier New", Courier, monospace'
};

export function resolveStandardFontKey(
  family: MappedFontFamily,
  bold: boolean,
  italic: boolean
): keyof typeof StandardFontsType {
  if (family === 'serif') {
    if (bold && italic) return 'TimesRomanBoldItalic';
    if (bold) return 'TimesRomanBold';
    if (italic) return 'TimesRomanItalic';
    return 'TimesRoman';
  }
  if (family === 'mono') {
    if (bold && italic) return 'CourierBoldOblique';
    if (bold) return 'CourierBold';
    if (italic) return 'CourierOblique';
    return 'Courier';
  }
  if (bold && italic) return 'HelveticaBoldOblique';
  if (bold) return 'HelveticaBold';
  if (italic) return 'HelveticaOblique';
  return 'Helvetica';
}

export function matchPdfFont(rawFontName: string, styleFamilyHint = ''): FontStyleSpec {
  const combined = `${rawFontName || ''} ${styleFamilyHint || ''}`.toLowerCase();

  let family: MappedFontFamily = 'sans';
  if (
    /courier|consolas|menlo|monaco|mono|code|fixed|inconsolata|jetbrains|sourcecode/.test(combined)
  ) {
    family = 'mono';
  } else if (
    /times|georgia|garamond|palatino|cambria|baskerville|bookman|century|minion|caslon|merriweather|lora|\bserif\b/.test(
      combined
    ) &&
    !/sans[\s-]?serif/.test(combined)
  ) {
    family = 'serif';
  }

  const bold = /bold|black|heavy|semibold|demi|extrabold|medi(?:um)?\b|\b700\b|\b800\b|\b900\b|-bd\b|\bbd\b/.test(
    combined
  );
  const italic = /italic|oblique|slanted|-it\b|\bit\b/.test(combined);
  const standardFontKey = resolveStandardFontKey(family, bold, italic);

  const familyLabel = family === 'serif' ? 'Times' : family === 'mono' ? 'Courier' : 'Helvetica';
  const variantLabel = [bold ? 'Bold' : '', italic ? 'Italic' : ''].filter(Boolean).join(' ');

  return {
    family,
    bold,
    italic,
    standardFontKey,
    cssFamily: CSS_FONT_MAP[family],
    label: variantLabel ? `${familyLabel} ${variantLabel}` : familyLabel
  };
}

export function getEffectiveFontSpec(run: ExtractedTextRun): FontStyleSpec {
  const family = run.overrideFamily ?? run.matchedFont.family;
  const bold = run.overrideBold ?? run.matchedFont.bold;
  const italic = run.overrideItalic ?? run.matchedFont.italic;
  const standardFontKey = resolveStandardFontKey(family, bold, italic);
  const familyLabel = family === 'serif' ? 'Times' : family === 'mono' ? 'Courier' : 'Helvetica';
  const variantLabel = [bold ? 'Bold' : '', italic ? 'Italic' : ''].filter(Boolean).join(' ');
  return {
    family,
    bold,
    italic,
    standardFontKey,
    cssFamily: CSS_FONT_MAP[family],
    label: variantLabel ? `${familyLabel} ${variantLabel}` : familyLabel
  };
}

export function getEffectiveFontSize(run: ExtractedTextRun): number {
  return Math.max(4, Math.min(144, run.overrideFontSize ?? run.pdfFontSize));
}

export function isRunModified(run: ExtractedTextRun): boolean {
  if (run.deleted) return true;
  if (run.text !== run.originalText) return true;
  if (run.colorHex.toLowerCase() !== run.originalColorHex.toLowerCase()) return true;
  if (run.overrideFamily !== null || run.overrideBold !== null || run.overrideItalic !== null) return true;
  if (run.overrideFontSize !== null && Math.abs(run.overrideFontSize - run.pdfFontSize) > 0.15) return true;
  if (Math.abs(run.offsetXPt) > 0.05 || Math.abs(run.offsetYPt) > 0.05) return true;
  return false;
}

/**
 * Replaces common Unicode punctuation with WinAnsi-safe equivalents so
 * pdf-lib StandardFonts won't crash on pasted smart quotes or dashes.
 */
export function sanitizeForWinAnsi(input: string): { text: string; unsupportedCount: number } {
  const replacements: Record<string, string> = {
    '\u2018': "'",
    '\u2019': "'",
    '\u201A': "'",
    '\u201C': '"',
    '\u201D': '"',
    '\u201E': '"',
    '\u2013': '-',
    '\u2014': '-',
    '\u2015': '-',
    '\u2026': '...',
    '\u00A0': ' ',
    '\u200B': '',
    '\u200C': '',
    '\u200D': '',
    '\uFEFF': '',
    '\u2022': '*',
    '\u25CF': '*',
    '\u2212': '-',
    '\u2032': "'",
    '\u2033': '"'
  };

  let out = '';
  let unsupportedCount = 0;
  for (const ch of input) {
    if (Object.prototype.hasOwnProperty.call(replacements, ch)) {
      out += replacements[ch];
      continue;
    }
    const code = ch.charCodeAt(0);
    // WinAnsi printable range covers ASCII 0x20-0x7E and Latin-1 Supplement 0xA0-0xFF (plus common Euro/symbols)
    if (
      (code >= 0x20 && code <= 0x7e) ||
      (code >= 0xa0 && code <= 0xff) ||
      ch === '\n' ||
      ch === '\r' ||
      ch === '\t' ||
      code === 0x20ac
    ) {
      out += ch;
    } else {
      out += '?';
      unsupportedCount += 1;
    }
  }
  return { text: out, unsupportedCount };
}

export function hexToPdfRgbTuple(hex: string): [number, number, number] {
  const clean = (hex || '#111827').replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const r = parseInt(full.slice(0, 2) || '11', 16) / 255;
  const g = parseInt(full.slice(2, 4) || '18', 16) / 255;
  const b = parseInt(full.slice(4, 6) || '27', 16) / 255;
  return [
    Number.isFinite(r) ? Math.min(1, Math.max(0, r)) : 0,
    Number.isFinite(g) ? Math.min(1, Math.max(0, g)) : 0,
    Number.isFinite(b) ? Math.min(1, Math.max(0, b)) : 0
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Samples local background fill color (from box perimeter) and dominant ink
 * color (pixels furthest from background) directly from the rendered canvas.
 */
function sampleBoxColors(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  x: number,
  y: number,
  w: number,
  h: number
): { inkHex: string; bgHex: string } {
  try {
    const pad = 2;
    const sx = Math.max(0, Math.floor(x - pad));
    const sy = Math.max(0, Math.floor(y - pad));
    const ex = Math.min(canvasW, Math.ceil(x + w + pad));
    const ey = Math.min(canvasH, Math.ceil(y + h + pad));
    const sw = ex - sx;
    const sh = ey - sy;
    if (sw < 3 || sh < 3) return { inkHex: '#111827', bgHex: '#ffffff' };

    const data = ctx.getImageData(sx, sy, sw, sh).data;
    const bgRs: number[] = [];
    const bgGs: number[] = [];
    const bgBs: number[] = [];

    const pushPixel = (px: number, py: number) => {
      const idx = (py * sw + px) * 4;
      bgRs.push(data[idx]);
      bgGs.push(data[idx + 1]);
      bgBs.push(data[idx + 2]);
    };

    const stepX = Math.max(1, Math.floor(sw / 12));
    for (let px = 0; px < sw; px += stepX) {
      pushPixel(px, 0);
      pushPixel(px, sh - 1);
    }
    const stepY = Math.max(1, Math.floor(sh / 6));
    for (let py = 0; py < sh; py += stepY) {
      pushPixel(0, py);
      pushPixel(sw - 1, py);
    }

    const median = (arr: number[]) => {
      if (!arr.length) return 255;
      const sorted = [...arr].sort((a, b) => a - b);
      return sorted[Math.floor(sorted.length / 2)];
    };

    const bgR = median(bgRs);
    const bgG = median(bgGs);
    const bgB = median(bgBs);

    // Find highest-contrast pixels inside the box to estimate ink color
    const candidates: { dist: number; r: number; g: number; b: number }[] = [];
    const innerStepX = Math.max(1, Math.floor(sw / 28));
    const innerStepY = Math.max(1, Math.floor(sh / 14));
    for (let py = 1; py < sh - 1; py += innerStepY) {
      for (let px = 1; px < sw - 1; px += innerStepX) {
        const idx = (py * sw + px) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const dist = Math.hypot(r - bgR, g - bgG, b - bgB);
        if (dist > 36) {
          candidates.push({ dist, r, g, b });
        }
      }
    }

    let inkHex = bgR + bgG + bgB < 380 ? '#f8fafc' : '#111827';
    if (candidates.length >= 2) {
      candidates.sort((a, b) => b.dist - a.dist);
      const topSlice = candidates.slice(0, Math.max(2, Math.floor(candidates.length * 0.35)));
      const inkR = median(topSlice.map((c) => c.r));
      const inkG = median(topSlice.map((c) => c.g));
      const inkB = median(topSlice.map((c) => c.b));
      inkHex = rgbToHex(inkR, inkG, inkB);
    }

    return { inkHex, bgHex: rgbToHex(bgR, bgG, bgB) };
  } catch {
    return { inkHex: '#111827', bgHex: '#ffffff' };
  }
}

let cachedPdfjs: any = null;
async function loadPdfjs() {
  if (cachedPdfjs) return cachedPdfjs;
  // @ts-ignore
  const mod = await import('pdfjs-dist/build/pdf.mjs');
  cachedPdfjs = mod;
  if (cachedPdfjs?.GlobalWorkerOptions) {
    cachedPdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  }
  return cachedPdfjs;
}

interface RawTextPiece {
  str: string;
  transform: number[];
  width: number;
  height: number;
  fontName: string;
  styleFamilyHint: string;
  ascentRatio: number;
  descentRatio: number;
  hasEOL: boolean;
}

/**
 * Groups contiguous same-line PDF text items into editable phrases/lines
 * so users can edit full names, prices, dates, or sentences cleanly in one box.
 */
function groupTextPieces(pieces: RawTextPiece[]): RawTextPiece[] {
  if (pieces.length === 0) return [];
  const merged: RawTextPiece[] = [];

  for (const piece of pieces) {
    if (!piece.str) continue;
    const prev = merged[merged.length - 1];
    if (!prev) {
      merged.push({ ...piece });
      continue;
    }

    const prevFontSize = Math.hypot(prev.transform[2], prev.transform[3]) || Math.hypot(prev.transform[0], prev.transform[1]) || 10;
    const currFontSize = Math.hypot(piece.transform[2], piece.transform[3]) || Math.hypot(piece.transform[0], piece.transform[1]) || 10;
    const prevAngle = Math.atan2(prev.transform[1], prev.transform[0]);
    const currAngle = Math.atan2(piece.transform[1], piece.transform[0]);

    const sameAngle = Math.abs(prevAngle - currAngle) < 0.03;
    const isHorizontal = Math.abs(prevAngle) < 0.03;
    const sameFont = prev.fontName === piece.fontName;
    const sameSize = Math.abs(prevFontSize - currFontSize) <= Math.max(0.8, prevFontSize * 0.1);
    const sameLine = Math.abs(prev.transform[5] - piece.transform[5]) <= Math.max(1.8, prevFontSize * 0.28);

    const prevEndX = prev.transform[4] + prev.width;
    const gap = piece.transform[4] - prevEndX;

    // Merge when items sit on the same horizontal line with a word-space gap or smaller
    if (
      !prev.hasEOL &&
      isHorizontal &&
      sameAngle &&
      sameFont &&
      sameSize &&
      sameLine &&
      gap > -currFontSize * 0.35 &&
      gap < currFontSize * 1.15 &&
      prev.str.length + piece.str.length < 180
    ) {
      const needsSpace =
        gap > currFontSize * 0.16 &&
        !prev.str.endsWith(' ') &&
        !piece.str.startsWith(' ');
      prev.str = prev.str + (needsSpace ? ' ' : '') + piece.str;
      prev.width = Math.max(prev.width, piece.transform[4] + piece.width - prev.transform[4]);
      prev.height = Math.max(prev.height, piece.height);
      prev.hasEOL = piece.hasEOL;
    } else {
      merged.push({ ...piece });
    }
  }

  return merged.filter((p) => p.str.trim().length > 0);
}

/**
 * Estimates whether edited text fits inside its original PDF bounding slot.
 * Uses browser Canvas measureText scaled to match PDF point proportions.
 */
let measureCtx: CanvasRenderingContext2D | null = null;
export function measureTextFitStatus(run: ExtractedTextRun): {
  status: 'fit' | 'shrunk' | 'overflow';
  measuredWidthPt: number;
  ratio: number;
  suggestedFontSizePt: number;
} {
  if (run.deleted || run.pdfWidth <= 0) {
    return { status: 'fit', measuredWidthPt: 0, ratio: 0, suggestedFontSizePt: getEffectiveFontSize(run) };
  }
  const fontSize = getEffectiveFontSize(run);
  const spec = getEffectiveFontSpec(run);
  if (typeof document === 'undefined') {
    const est = run.text.length * fontSize * 0.52;
    const ratio = est / Math.max(1, run.pdfWidth);
    return {
      status: ratio > 1.06 ? (run.autoFitWidth ? 'shrunk' : 'overflow') : 'fit',
      measuredWidthPt: est,
      ratio,
      suggestedFontSizePt: ratio > 1 ? Math.max(6, Number((fontSize / ratio).toFixed(1))) : fontSize
    };
  }
  if (!measureCtx) {
    const c = document.createElement('canvas');
    measureCtx = c.getContext('2d');
  }
  if (!measureCtx) {
    return { status: 'fit', measuredWidthPt: run.pdfWidth, ratio: 1, suggestedFontSizePt: fontSize };
  }
  measureCtx.font = `${spec.italic ? 'italic ' : ''}${spec.bold ? 'bold ' : ''}${fontSize}px ${spec.cssFamily}`;
  const measured = measureCtx.measureText(run.text || '').width;
  const ratio = measured / Math.max(4, run.pdfWidth);
  const suggested = ratio > 1.02 ? Math.max(5.5, Number((fontSize / ratio).toFixed(1))) : fontSize;
  const status: 'fit' | 'shrunk' | 'overflow' =
    ratio > 1.05 ? (run.autoFitWidth ? 'shrunk' : 'overflow') : 'fit';
  return { status, measuredWidthPt: measured, ratio, suggestedFontSizePt: suggested };
}

export interface PdfTextSession {
  totalPdfPages: number;
  pageLimit: number;
  truncated: boolean;
  loadPage: (pageNum: number) => Promise<RenderedPdfPageData>;
  destroy: () => void;
}

/**
 * Opens a PDF document in browser RAM with zero eager page rendering so
 * even 100+ page documents display Page 1 instantaneously.
 * Pages render on demand as lightweight JPEG previews (~6-10x less RAM than PNG).
 */
export async function openPdfTextSession(
  file: File,
  options: { maxPages?: number; renderScale?: number } = {}
): Promise<PdfTextSession> {
  const lib = await loadPdfjs();
  const maxPages = options.maxPages ?? 200;
  const renderScale = options.renderScale ?? 1.45;

  const buffer = await file.arrayBuffer();
  const doc = await lib.getDocument({ data: buffer }).promise;
  const totalPdfPages: number = doc.numPages;
  const pageLimit = Math.min(totalPdfPages, maxPages);
  const pageCache = new Map<number, RenderedPdfPageData>();

  const loadPage = async (pageNum: number): Promise<RenderedPdfPageData> => {
    const cached = pageCache.get(pageNum);
    if (cached) return cached;

    const page = await doc.getPage(pageNum);
    const baseViewport = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: renderScale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      throw new Error('Browser canvas context unavailable.');
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport }).promise;

    const textContent = await page.getTextContent({ includeMarkedContent: false });
    const styles: Record<string, { fontFamily?: string; ascent?: number; descent?: number }> =
      textContent?.styles || {};

    const rawPieces: RawTextPiece[] = [];
    let extractedCharCount = 0;

    for (const item of textContent?.items || []) {
      if (!('str' in item) || typeof item.str !== 'string') continue;
      extractedCharCount += item.str.trim().length;
      if (!item.str) continue;

      const style = styles[item.fontName] || {};
      const ascentRatio =
        typeof style.ascent === 'number' && style.ascent > 0.45 && style.ascent < 1.25
          ? style.ascent
          : 0.82;
      const descentRatio =
        typeof style.descent === 'number' && style.descent < 0 && style.descent > -0.6
          ? style.descent
          : -0.22;

      rawPieces.push({
        str: item.str,
        transform: item.transform || [12, 0, 0, 12, 0, 0],
        width: Math.max(0, Number(item.width) || 0),
        height: Math.max(0, Number(item.height) || 0),
        fontName: item.fontName || '',
        styleFamilyHint: style.fontFamily || '',
        ascentRatio,
        descentRatio,
        hasEOL: Boolean(item.hasEOL)
      });
    }

    const grouped = groupTextPieces(rawPieces).slice(0, 600);
    const textRuns: ExtractedTextRun[] = grouped.map((piece, idx) => {
      const m = piece.transform;
      const pdfFontSize = Math.max(
        4,
        Math.hypot(m[2], m[3]) || Math.hypot(m[0], m[1]) || piece.height || 12
      );
      const pdfAngleDeg = (Math.atan2(m[1], m[0]) * 180) / Math.PI;
      const pdfWidth = Math.max(6, piece.width || piece.str.length * pdfFontSize * 0.5);
      const pdfHeight = Math.max(pdfFontSize * (piece.ascentRatio - piece.descentRatio), pdfFontSize);

      const tx = lib.Util.transform(viewport.transform, m);
      const fontHeightPx = Math.max(
        4,
        Math.hypot(tx[2], tx[3]) || Math.hypot(tx[0], tx[1]) || pdfFontSize * renderScale
      );
      const widthPx = Math.max(8, pdfWidth * renderScale);
      const ascentPx = fontHeightPx * piece.ascentRatio;
      const descentPx = Math.abs(fontHeightPx * piece.descentRatio);
      const baselineX = tx[4];
      const baselineY = tx[5];
      const topPx = baselineY - ascentPx;
      const boxHeightPx = ascentPx + descentPx;

      const { inkHex, bgHex } =
        Math.abs(pdfAngleDeg) < 2
          ? sampleBoxColors(ctx, canvas.width, canvas.height, baselineX, topPx, widthPx, boxHeightPx)
          : { inkHex: '#111827', bgHex: '#ffffff' };

      const matchedFont = matchPdfFont(piece.fontName, piece.styleFamilyHint);

      return {
        id: `p${pageNum}-r${idx}`,
        pageNumber: pageNum,
        originalText: piece.str,
        text: piece.str,
        rawFontName: piece.fontName,
        styleFamilyHint: piece.styleFamilyHint,
        matchedFont,
        overrideFamily: null,
        overrideBold: null,
        overrideItalic: null,
        originalColorHex: inkHex,
        colorHex: inkHex,
        backgroundColorHex: bgHex,
        pdfX: m[4],
        pdfY: m[5],
        pdfWidth,
        pdfHeight,
        pdfFontSize,
        overrideFontSize: null,
        pdfAngleDeg,
        leftPercent: (baselineX / canvas.width) * 100,
        topPercent: (topPx / canvas.height) * 100,
        widthPercent: (widthPx / canvas.width) * 100,
        heightPercent: (boxHeightPx / canvas.height) * 100,
        baselineTopPercent: (baselineY / canvas.height) * 100,
        ascentRatio: piece.ascentRatio,
        descentRatio: piece.descentRatio,
        offsetXPt: 0,
        offsetYPt: 0,
        autoFitWidth: true,
        deleted: false
      };
    });

    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    // Free backing bitmap immediately
    canvas.width = 0;
    canvas.height = 0;

    const rendered: RenderedPdfPageData = {
      pageNumber: pageNum,
      dataUrl,
      canvasWidth: Math.max(1, Math.round(viewport.width)),
      canvasHeight: Math.max(1, Math.round(viewport.height)),
      pdfWidthPt: baseViewport.width,
      pdfHeightPt: baseViewport.height,
      rotation: page.rotate || 0,
      renderScale,
      extractedCharCount,
      isLikelyScanned: extractedCharCount < 8,
      textRuns
    };
    pageCache.set(pageNum, rendered);
    return rendered;
  };

  return {
    totalPdfPages,
    pageLimit,
    truncated: totalPdfPages > maxPages,
    loadPage,
    destroy: () => {
      pageCache.clear();
      try {
        doc.destroy?.();
      } catch {
        // ignore cleanup error
      }
    }
  };
}

/**
 * Writes modified text runs (in-place cover + redraw preserving position, font,
 * size, color, rotation) plus user-added overlay elements back to a clean PDF.
 */
export async function exportEditedPdfDocument(
  sourceFile: File,
  textRuns: ExtractedTextRun[],
  overlays: EditorOverlayItem[],
  pageOps?: EditorPageDescriptor[]
): Promise<ExportTextEditResult> {
  const { PDFDocument, PDFName, PDFString, rgb, degrees, StandardFonts } = await import('pdf-lib');
  const hexToPdfRgb = (hex: string) => {
    const [r, g, b] = hexToPdfRgbTuple(hex);
    return rgb(r, g, b);
  };
  const sourceBytes = await sourceFile.arrayBuffer();
  const srcDoc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });

  // Use a fresh target document when page insertions/deletions/reorders exist so structure is clean
  const hasPageStructureChanges = Boolean(
    pageOps &&
      pageOps.length > 0 &&
      (pageOps.some((p) => p.kind === 'blank' || p.deleted || p.rotationDeltaDeg % 360 !== 0) ||
        pageOps.length !== srcDoc.getPageCount())
  );

  let pdfDoc = srcDoc;
  let insertedPagesCount = 0;
  let deletedPagesCount = 0;
  let rotatedPagesCount = 0;
  const pageBySourceNumber = new Map<number, any>();
  const pageByKey = new Map<string, any>();

  if (hasPageStructureChanges && pageOps) {
    pdfDoc = await PDFDocument.create();
    const activeOps = pageOps.filter((p) => !p.deleted);
    deletedPagesCount = pageOps.filter((p) => p.deleted && p.kind === 'source').length;

    const sourceIndicesToCopy = activeOps
      .filter((p) => p.kind === 'source' && typeof p.sourcePageNumber === 'number')
      .map((p) => (p.sourcePageNumber as number) - 1);

    const copiedPages =
      sourceIndicesToCopy.length > 0 ? await pdfDoc.copyPages(srcDoc, sourceIndicesToCopy) : [];
    let copyCursor = 0;

    for (const op of activeOps) {
      let targetPage: any;
      if (op.kind === 'blank') {
        targetPage = pdfDoc.addPage([op.widthPt || 612, op.heightPt || 792]);
        insertedPagesCount += 1;
      } else {
        targetPage = copiedPages[copyCursor++];
        pdfDoc.addPage(targetPage);
        if (typeof op.sourcePageNumber === 'number') {
          pageBySourceNumber.set(op.sourcePageNumber, targetPage);
        }
      }
      if (op.rotationDeltaDeg % 360 !== 0) {
        const baseRot = targetPage.getRotation?.()?.angle || 0;
        const nextRot = ((baseRot + op.rotationDeltaDeg) % 360 + 360) % 360;
        targetPage.setRotation(degrees(nextRot));
        rotatedPagesCount += 1;
      }
      pageByKey.set(op.key, targetPage);
    }

    // Preserve any source pages beyond pageOps list (e.g. PDFs > maxPagesFree loaded)
    const trackedSourceNums = new Set(
      pageOps
        .filter((p) => p.kind === 'source' && typeof p.sourcePageNumber === 'number')
        .map((p) => p.sourcePageNumber as number)
    );
    const totalSrc = srcDoc.getPageCount();
    const extraIndices: number[] = [];
    for (let i = 1; i <= totalSrc; i++) {
      if (!trackedSourceNums.has(i)) extraIndices.push(i - 1);
    }
    if (extraIndices.length > 0) {
      const extraCopied = await pdfDoc.copyPages(srcDoc, extraIndices);
      extraCopied.forEach((pg, idx) => {
        pdfDoc.addPage(pg);
        pageBySourceNumber.set(extraIndices[idx] + 1, pg);
      });
    }
  } else {
    const srcPages = pdfDoc.getPages();
    srcPages.forEach((pg, idx) => {
      pageBySourceNumber.set(idx + 1, pg);
      pageByKey.set(`src-${idx + 1}`, pg);
    });
  }

  const fontCache = new Map<keyof typeof StandardFonts, PDFFont>();
  const getFont = async (key: keyof typeof StandardFonts) => {
    const existing = fontCache.get(key);
    if (existing) return existing;
    const embedded = await pdfDoc.embedFont(StandardFonts[key]);
    fontCache.set(key, embedded);
    return embedded;
  };

  let editedRunsCount = 0;
  let deletedRunsCount = 0;
  let nonWinAnsiCharacters = 0;
  const overflowWarnings: string[] = [];

  for (const run of textRuns) {
    if (!isRunModified(run)) continue;
    const page = pageBySourceNumber.get(run.pageNumber);
    if (!page) continue;

    // 1. Cover original text tightly using sampled background fill
    const padX = Math.max(0.8, run.pdfFontSize * 0.08);
    const padTop = Math.max(1, run.pdfFontSize * 0.14);
    const padBottom = Math.max(1, run.pdfFontSize * 0.12);
    const coverH = run.pdfFontSize * (run.ascentRatio - run.descentRatio) + padTop + padBottom;
    const coverW = run.pdfWidth + padX * 2;
    const angleRad = (run.pdfAngleDeg * Math.PI) / 180;
    const localYOffset = run.pdfFontSize * run.descentRatio - padBottom;

    // Rotate rectangle origin around baseline origin so tilted lines cover cleanly
    const rx = run.pdfX - padX * Math.cos(angleRad) - localYOffset * Math.sin(angleRad);
    const ry = run.pdfY - padX * Math.sin(angleRad) + localYOffset * Math.cos(angleRad);

    page.drawRectangle({
      x: rx,
      y: ry,
      width: coverW,
      height: coverH,
      color: hexToPdfRgb(run.backgroundColorHex || '#ffffff'),
      rotate: Math.abs(run.pdfAngleDeg) > 0.25 ? degrees(run.pdfAngleDeg) : undefined
    });

    if (run.deleted || run.text.length === 0) {
      deletedRunsCount += 1;
      continue;
    }

    // 2. Embed mapped or user-chosen standard font & sanitize encoding
    const spec = getEffectiveFontSpec(run);
    const font = await getFont(spec.standardFontKey);
    const sanitized = sanitizeForWinAnsi(run.text);
    nonWinAnsiCharacters += sanitized.unsupportedCount;

    let drawSize = getEffectiveFontSize(run);
    const textWidth = font.widthOfTextAtSize(sanitized.text, drawSize);

    if (run.pdfWidth > 0 && textWidth > run.pdfWidth * 1.04) {
      if (run.autoFitWidth) {
        const fitted = Math.max(5.5, drawSize * (run.pdfWidth / textWidth));
        if (fitted < drawSize - 0.5) {
          overflowWarnings.push(
            `Page ${run.pageNumber}: "${run.text.slice(0, 28)}" auto-shrunk from ${drawSize.toFixed(1)}pt to ${fitted.toFixed(1)}pt to prevent overlap.`
          );
        }
        drawSize = fitted;
      } else {
        overflowWarnings.push(
          `Page ${run.pageNumber}: "${run.text.slice(0, 28)}" exceeds original slot width by ${Math.round(textWidth - run.pdfWidth)}pt.`
        );
      }
    }

    // 3. Redraw replacement string at exact original baseline (+ optional nudge)
    page.drawText(sanitized.text, {
      x: run.pdfX + run.offsetXPt,
      y: run.pdfY + run.offsetYPt,
      size: drawSize,
      font,
      color: hexToPdfRgb(run.colorHex || '#111827'),
      rotate: Math.abs(run.pdfAngleDeg) > 0.25 ? degrees(run.pdfAngleDeg) : undefined
    });

    editedRunsCount += 1;
  }

  // 4. Write user-added overlay annotations (text, images, signatures, highlights, whiteout, shapes, links, form marks)
  let addedOverlaysCount = 0;
  for (const ov of overlays) {
    const page = (ov.pageKey && pageByKey.get(ov.pageKey)) || pageBySourceNumber.get(ov.pageNumber);
    if (!page) continue;
    const { width: pW, height: pH } = page.getSize();
    const boxX = (ov.xPercent / 100) * pW;
    const boxW = (ov.widthPercent / 100) * pW;
    const boxH = (ov.heightPercent / 100) * pH;
    const boxY = pH - (ov.yPercent / 100) * pH - boxH;

    if (ov.kind === 'whiteout') {
      page.drawRectangle({
        x: boxX,
        y: boxY,
        width: boxW,
        height: boxH,
        color: hexToPdfRgb(ov.fillColorHex || ov.colorHex || '#ffffff')
      });
      addedOverlaysCount += 1;
    } else if (ov.kind === 'highlight') {
      page.drawRectangle({
        x: boxX,
        y: boxY,
        width: boxW,
        height: boxH,
        color: hexToPdfRgb(ov.colorHex || '#facc15'),
        opacity: 0.36
      });
      addedOverlaysCount += 1;
    } else if (ov.kind === 'underline') {
      page.drawLine({
        start: { x: boxX, y: boxY + 2 },
        end: { x: boxX + boxW, y: boxY + 2 },
        thickness: Math.max(1.5, ov.strokeWidth || 2),
        color: hexToPdfRgb(ov.colorHex || '#0f766e')
      });
      addedOverlaysCount += 1;
    } else if (ov.kind === 'strikethrough') {
      page.drawLine({
        start: { x: boxX, y: boxY + boxH / 2 },
        end: { x: boxX + boxW, y: boxY + boxH / 2 },
        thickness: Math.max(1.5, ov.strokeWidth || 2),
        color: hexToPdfRgb(ov.colorHex || '#e11d48')
      });
      addedOverlaysCount += 1;
    } else if (ov.kind === 'rect') {
      page.drawRectangle({
        x: boxX,
        y: boxY,
        width: boxW,
        height: boxH,
        borderColor: hexToPdfRgb(ov.strokeColorHex || ov.colorHex || '#0f172a'),
        borderWidth: Math.max(1, ov.strokeWidth || 2),
        color: ov.fillColorHex ? hexToPdfRgb(ov.fillColorHex) : undefined,
        opacity: ov.fillColorHex ? 0.18 : undefined
      });
      addedOverlaysCount += 1;
    } else if (ov.kind === 'circle') {
      page.drawEllipse({
        x: boxX + boxW / 2,
        y: boxY + boxH / 2,
        xScale: Math.max(4, boxW / 2),
        yScale: Math.max(4, boxH / 2),
        borderColor: hexToPdfRgb(ov.strokeColorHex || ov.colorHex || '#0f172a'),
        borderWidth: Math.max(1, ov.strokeWidth || 2),
        color: ov.fillColorHex ? hexToPdfRgb(ov.fillColorHex) : undefined,
        opacity: ov.fillColorHex ? 0.18 : undefined
      });
      addedOverlaysCount += 1;
    } else if (ov.kind === 'line') {
      page.drawLine({
        start: { x: boxX, y: boxY + boxH / 2 },
        end: { x: boxX + boxW, y: boxY + boxH / 2 },
        thickness: Math.max(1, ov.strokeWidth || 2.5),
        color: hexToPdfRgb(ov.strokeColorHex || ov.colorHex || '#0f172a')
      });
      addedOverlaysCount += 1;
    } else if (ov.kind === 'check') {
      const c = hexToPdfRgb(ov.colorHex || '#0f172a');
      page.drawLine({
        start: { x: boxX + boxW * 0.16, y: boxY + boxH * 0.48 },
        end: { x: boxX + boxW * 0.42, y: boxY + boxH * 0.2 },
        thickness: 2.2,
        color: c
      });
      page.drawLine({
        start: { x: boxX + boxW * 0.42, y: boxY + boxH * 0.2 },
        end: { x: boxX + boxW * 0.85, y: boxY + boxH * 0.8 },
        thickness: 2.2,
        color: c
      });
      addedOverlaysCount += 1;
    } else if (ov.kind === 'cross') {
      const c = hexToPdfRgb(ov.colorHex || '#0f172a');
      page.drawLine({
        start: { x: boxX + boxW * 0.2, y: boxY + boxH * 0.2 },
        end: { x: boxX + boxW * 0.8, y: boxY + boxH * 0.8 },
        thickness: 2.2,
        color: c
      });
      page.drawLine({
        start: { x: boxX + boxW * 0.2, y: boxY + boxH * 0.8 },
        end: { x: boxX + boxW * 0.8, y: boxY + boxH * 0.2 },
        thickness: 2.2,
        color: c
      });
      addedOverlaysCount += 1;
    } else if (ov.kind === 'dot') {
      page.drawEllipse({
        x: boxX + boxW / 2,
        y: boxY + boxH / 2,
        xScale: Math.max(3, Math.min(boxW, boxH) * 0.34),
        yScale: Math.max(3, Math.min(boxW, boxH) * 0.34),
        color: hexToPdfRgb(ov.colorHex || '#0f172a')
      });
      addedOverlaysCount += 1;
    } else if (ov.kind === 'link' && ov.linkUrl) {
      const safeUrl = /^https?:\/\//i.test(ov.linkUrl.trim()) || /^mailto:/i.test(ov.linkUrl.trim())
        ? ov.linkUrl.trim()
        : `https://${ov.linkUrl.trim()}`;
      const linkAnnot = pdfDoc.context.obj({
        Type: PDFName.of('Annot'),
        Subtype: PDFName.of('Link'),
        Rect: [boxX, boxY, boxX + boxW, boxY + boxH],
        Border: [0, 0, 0],
        A: pdfDoc.context.obj({
          Type: PDFName.of('Action'),
          S: PDFName.of('URI'),
          URI: PDFString.of(safeUrl)
        })
      });
      page.node.addAnnot(pdfDoc.context.register(linkAnnot));
      if (ov.text) {
        const font = await getFont('Helvetica');
        const sanitized = sanitizeForWinAnsi(ov.text);
        nonWinAnsiCharacters += sanitized.unsupportedCount;
        const size = Math.max(8, ov.fontSize || 12);
        page.drawText(sanitized.text, {
          x: boxX + 2,
          y: boxY + Math.max(2, (boxH - size) / 2),
          size,
          font,
          color: hexToPdfRgb(ov.colorHex || '#0369a1')
        });
      }
      addedOverlaysCount += 1;
    } else if (ov.kind === 'text' && ov.text) {
      const fontKey = resolveStandardFontKey(
        ov.fontFamily || 'sans',
        Boolean(ov.bold),
        Boolean(ov.italic)
      );
      const font = await getFont(fontKey);
      const sanitized = sanitizeForWinAnsi(ov.text);
      nonWinAnsiCharacters += sanitized.unsupportedCount;
      const size = Math.max(6, ov.fontSize || 14);
      page.drawText(sanitized.text, {
        x: boxX + 2,
        y: boxY + Math.max(2, boxH - size - 2),
        size,
        font,
        color: hexToPdfRgb(ov.colorHex || '#0f172a'),
        maxWidth: Math.max(40, boxW)
      });
      addedOverlaysCount += 1;
    } else if (ov.kind === 'image' && ov.imageDataUrl) {
      const isPng = ov.imageDataUrl.startsWith('data:image/png');
      const b64 = ov.imageDataUrl.split(',')[1] || '';
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      const embedded = isPng ? await pdfDoc.embedPng(bytes) : await pdfDoc.embedJpg(bytes);
      page.drawImage(embedded, {
        x: Math.max(0, boxX),
        y: Math.max(0, boxY),
        width: Math.max(12, boxW),
        height: Math.max(12, boxH)
      });
      addedOverlaysCount += 1;
    }
  }

  const savedBytes = await pdfDoc.save();
  const ab = savedBytes.buffer.slice(
    savedBytes.byteOffset,
    savedBytes.byteOffset + savedBytes.byteLength
  ) as ArrayBuffer;
  const blob = new Blob([ab], { type: 'application/pdf' });

  return {
    blob,
    byteSize: blob.size,
    editedRunsCount,
    deletedRunsCount,
    addedOverlaysCount,
    insertedPagesCount,
    deletedPagesCount,
    rotatedPagesCount,
    overflowWarnings,
    nonWinAnsiCharacters
  };
}
