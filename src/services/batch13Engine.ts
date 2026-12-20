import { PDFDocument } from 'pdf-lib';
import { ConvertedFile } from '../types';
import { loadImageFromFile } from './converterEngine';
import { makeDocumentBadgePreview } from './extraConvertersEngine';

/**
 * -----------------------------------------------------------------------------
 * FIXPDF BATCH 13 ENGINE
 * 10 Real Browser-Local Image, Privacy, Design, PDF & Developer Utilities
 * Zero uploads — runs entirely in client RAM via Canvas 2D, pdf-lib & pure TS.
 * -----------------------------------------------------------------------------
 */

function canvasToConvertedFile(
  canvas: HTMLCanvasElement,
  file: File,
  suffix: string,
  ext: 'png' | 'jpg',
  mime: 'image/png' | 'image/jpeg',
  quality: number | undefined,
  note: string
): Promise<ConvertedFile> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error(`Browser failed to encode ${ext.toUpperCase()} output.`));
          return;
        }
        const baseName = file.name.replace(/\.[^/.]+$/, '');
        const convertedName = `${baseName}-${suffix}.${ext}`;
        const dataUrl = URL.createObjectURL(blob);
        resolve({
          id: `${suffix}-${file.name}-${Date.now()}`,
          originalName: file.name,
          convertedName,
          originalSize: file.size,
          convertedSize: blob.size,
          dataUrl,
          blob,
          previewUrl: dataUrl,
          width: canvas.width,
          height: canvas.height,
          note
        });
      },
      mime,
      quality
    );
  });
}

function buildTextFile(
  file: File,
  suffix: string,
  newExt: string,
  mimeType: string,
  content: string,
  badgeLabel: string,
  subtitle: string,
  note: string
): ConvertedFile {
  const baseName = file.name.replace(/\.[^/.]+$/, '');
  const blob = new Blob([content], { type: mimeType });
  const dataUrl = URL.createObjectURL(blob);
  const convertedName = `${baseName}-${suffix}.${newExt}`;
  return {
    id: `${suffix}-${file.name}-${Date.now()}`,
    originalName: file.name,
    convertedName,
    originalSize: file.size,
    convertedSize: blob.size,
    dataUrl,
    blob,
    previewUrl: makeDocumentBadgePreview(badgeLabel, convertedName, subtitle),
    textContent: content,
    note
  };
}

/**
 * 1. Circle Avatar Cropper (transparent PNG square avatar with crisp anti-aliased circular mask)
 */
export async function cropCircleAvatar(file: File): Promise<ConvertedFile> {
  const img = await loadImageFromFile(file);
  const side = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
  const outSize = Math.max(1, Math.min(side, 2048));
  const sx = ((img.naturalWidth || img.width) - side) / 2;
  const sy = ((img.naturalHeight || img.height) - side) / 2;

  const canvas = document.createElement('canvas');
  canvas.width = outSize;
  canvas.height = outSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  ctx.clearRect(0, 0, outSize, outSize);
  ctx.save();
  ctx.beginPath();
  ctx.arc(outSize / 2, outSize / 2, outSize / 2, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(img, sx, sy, side, side, 0, 0, outSize, outSize);
  ctx.restore();

  return canvasToConvertedFile(
    canvas,
    file,
    'circle-avatar',
    'png',
    'image/png',
    undefined,
    `Cropped center ${outSize}×${outSize} px circular avatar with transparent corners.`
  );
}

/**
 * 2. Image Pixelate & Mosaic Censor (retro block quantization to hide faces, plates & text)
 */
export async function applyMosaicPixelate(file: File): Promise<ConvertedFile> {
  const img = await loadImageFromFile(file);
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  const blockSize = Math.max(10, Math.round(Math.min(w, h) / 36));
  const sw = Math.max(1, Math.floor(w / blockSize));
  const sh = Math.max(1, Math.floor(h / blockSize));

  const temp = document.createElement('canvas');
  temp.width = sw;
  temp.height = sh;
  const tctx = temp.getContext('2d');
  if (!tctx) throw new Error('Canvas 2D context unavailable.');

  tctx.imageSmoothingEnabled = true;
  tctx.drawImage(img, 0, 0, sw, sh);

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(temp, 0, 0, sw, sh, 0, 0, w, h);

  return canvasToConvertedFile(
    canvas,
    file,
    'pixelated',
    'png',
    'image/png',
    undefined,
    `Applied irreversible ${blockSize} px mosaic pixelation across ${w}×${h} px.`
  );
}

/**
 * 3. Photo Auto-Enhance & Color Fix (percentile histogram contrast stretch + gentle gamma lift)
 */
export async function applyAutoEnhance(file: File): Promise<ConvertedFile> {
  const img = await loadImageFromFile(file);
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');
  ctx.drawImage(img, 0, 0, w, h);

  const imageData = ctx.getImageData(0, 0, w, h);
  const d = imageData.data;

  // Build luminance histogram (sample evenly if huge image for mobile smoothness)
  const hist = new Uint32Array(256);
  const pixelCount = w * h;
  const step = Math.max(1, Math.floor(pixelCount / 150000));
  let sampled = 0;
  for (let p = 0; p < pixelCount; p += step) {
    const idx = p * 4;
    const lum = Math.min(255, Math.round(0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2]));
    hist[lum]++;
    sampled++;
  }

  // 1% low / 99% high percentile stretch prevents single outlier pixels from ruining exposure
  const lowTarget = sampled * 0.01;
  const highTarget = sampled * 0.99;
  let acc = 0;
  let low = 0;
  let high = 255;
  for (let i = 0; i < 256; i++) {
    acc += hist[i];
    if (acc >= lowTarget) {
      low = i;
      break;
    }
  }
  acc = 0;
  for (let i = 255; i >= 0; i--) {
    acc += hist[i];
    if (acc >= sampled - highTarget) {
      high = i;
      break;
    }
  }
  const range = Math.max(32, high - low);

  // Precompute LUT (fast O(1) per channel, zero float math inside pixel loop)
  const lut = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) {
    const stretched = Math.max(0, Math.min(1, (i - low) / range));
    const lifted = Math.pow(stretched, 0.92); // subtle shadow lift
    lut[i] = Math.round(lifted * 255);
  }

  for (let i = 0; i < d.length; i += 4) {
    d[i] = lut[d[i]];
    d[i + 1] = lut[d[i + 1]];
    d[i + 2] = lut[d[i + 2]];
  }
  ctx.putImageData(imageData, 0, 0);

  return canvasToConvertedFile(
    canvas,
    file,
    'auto-enhanced',
    'png',
    'image/png',
    undefined,
    `Balanced luminance using 1%–99% histogram stretch (${low}–${high} → 0–255) with gentle shadow lift.`
  );
}

/**
 * 4. Photo Vignette & Focus Frame (radial edge darkening for thumbnails & portraits)
 */
export async function applyVignetteEffect(file: File): Promise<ConvertedFile> {
  const img = await loadImageFromFile(file);
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  ctx.drawImage(img, 0, 0, w, h);

  const cx = w / 2;
  const cy = h / 2;
  const innerRadius = Math.min(w, h) * 0.28;
  const outerRadius = Math.hypot(cx, cy) * 1.05;
  const gradient = ctx.createRadialGradient(cx, cy, innerRadius, cx, cy, outerRadius);
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
  gradient.addColorStop(0.55, 'rgba(0, 0, 0, 0.16)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0.68)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  return canvasToConvertedFile(
    canvas,
    file,
    'vignette',
    'jpg',
    'image/jpeg',
    0.92,
    'Applied smooth radial edge vignette to emphasize the center subject.'
  );
}

/**
 * 5. Image Posterize & Flat Art Tool (quantizes RGB channels into bold flat color bands)
 */
export async function applyPosterizeEffect(file: File, levels = 5): Promise<ConvertedFile> {
  const img = await loadImageFromFile(file);
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');
  ctx.drawImage(img, 0, 0, w, h);

  const clampedLevels = Math.max(2, Math.min(12, Math.round(levels)));
  const stepSize = 255 / (clampedLevels - 1);
  const lut = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) {
    lut[i] = Math.round(Math.round(i / stepSize) * stepSize);
  }

  const imageData = ctx.getImageData(0, 0, w, h);
  const d = imageData.data;
  for (let i = 0; i < d.length; i += 4) {
    d[i] = lut[d[i]];
    d[i + 1] = lut[d[i + 1]];
    d[i + 2] = lut[d[i + 2]];
  }
  ctx.putImageData(imageData, 0, 0);

  return canvasToConvertedFile(
    canvas,
    file,
    'posterized',
    'png',
    'image/png',
    undefined,
    `Posterized into ${clampedLevels} flat color bands per RGB channel (screen-print & pop-art ready).`
  );
}

/**
 * 6. Reverse PDF Page Order (lossless vector pdf-lib copy in reverse sequence)
 */
export async function reversePdfPages(
  file: File,
  onProgress?: (pct: number, status: string) => void
): Promise<ConvertedFile> {
  onProgress?.(20, 'Reading PDF pages locally...');
  const srcBytes = await file.arrayBuffer();
  const srcDoc = await PDFDocument.load(srcBytes, { ignoreEncryption: true });
  const total = srcDoc.getPageCount();
  if (total === 0) throw new Error('PDF contains no readable pages.');

  onProgress?.(55, `Reversing ${total} pages without re-rasterizing...`);
  const outDoc = await PDFDocument.create();
  const indices = Array.from({ length: total }, (_, idx) => total - 1 - idx);
  const copied = await outDoc.copyPages(srcDoc, indices);
  for (const page of copied) outDoc.addPage(page);

  onProgress?.(85, 'Finalizing reversed PDF...');
  const outBytes = await outDoc.save();
  const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
  const dataUrl = URL.createObjectURL(blob);
  const baseName = file.name.replace(/\.[^/.]+$/, '');
  const convertedName = `${baseName}-reversed.pdf`;

  return {
    id: `pdf-reverse-${file.name}-${Date.now()}`,
    originalName: file.name,
    convertedName,
    originalSize: file.size,
    convertedSize: blob.size,
    dataUrl,
    blob,
    previewUrl: makeDocumentBadgePreview('PDF REVERSED', convertedName, `${total} pages flipped`),
    note: `Reversed all ${total} pages losslessly (page ${total} → page 1).`
  };
}

/**
 * 7. Extract Odd PDF Pages (lossless vector pdf-lib extraction of pages 1, 3, 5...)
 */
export async function extractOddPdfPages(
  file: File,
  onProgress?: (pct: number, status: string) => void
): Promise<ConvertedFile> {
  onProgress?.(20, 'Reading PDF pages locally...');
  const srcBytes = await file.arrayBuffer();
  const srcDoc = await PDFDocument.load(srcBytes, { ignoreEncryption: true });
  const total = srcDoc.getPageCount();
  if (total === 0) throw new Error('PDF contains no readable pages.');

  const oddIndices: number[] = [];
  for (let i = 0; i < total; i += 2) oddIndices.push(i);

  onProgress?.(55, `Extracting ${oddIndices.length} odd pages (1, 3, 5...)...`);
  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(srcDoc, oddIndices);
  for (const page of copied) outDoc.addPage(page);

  const outBytes = await outDoc.save();
  const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
  const dataUrl = URL.createObjectURL(blob);
  const baseName = file.name.replace(/\.[^/.]+$/, '');
  const convertedName = `${baseName}-odd-pages.pdf`;

  return {
    id: `pdf-odd-${file.name}-${Date.now()}`,
    originalName: file.name,
    convertedName,
    originalSize: file.size,
    convertedSize: blob.size,
    dataUrl,
    blob,
    previewUrl: makeDocumentBadgePreview(
      'ODD PAGES',
      convertedName,
      `${oddIndices.length} of ${total} pages`
    ),
    note: `Extracted ${oddIndices.length} odd-numbered pages (1, 3, 5…) losslessly for manual duplex printing.`
  };
}

/**
 * 8. JSON Pretty Formatter & Validator (validates syntax and outputs clean 2-space JSON)
 */
export async function formatAndValidateJson(file: File): Promise<ConvertedFile> {
  const raw = await file.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid JSON syntax';
    throw new Error(`JSON validation error: ${msg}`);
  }
  const formatted = JSON.stringify(parsed, null, 2);
  const topType = Array.isArray(parsed)
    ? `Array (${parsed.length} items)`
    : parsed && typeof parsed === 'object'
    ? `Object (${Object.keys(parsed as Record<string, unknown>).length} keys)`
    : typeof parsed;

  return buildTextFile(
    file,
    'formatted',
    'json',
    'application/json;charset=utf-8',
    formatted,
    'VALID JSON',
    topType,
    `Validated syntax and pretty-printed (${topType}, ${formatted.split('\n').length} lines).`
  );
}

/**
 * 9. CSV to Markdown Table Converter (RFC-4180 quoted cell parser -> GFM pipe table)
 */
function parseCsvRows(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  const text = input.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\n') {
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell.trim());
  if (row.some((c) => c.length > 0)) rows.push(row);
  return rows;
}

export async function convertCsvToMarkdownTable(file: File): Promise<ConvertedFile> {
  const raw = await file.text();
  const rows = parseCsvRows(raw);
  if (rows.length === 0) throw new Error('CSV file appears empty.');

  const colCount = rows.reduce((max, r) => Math.max(max, r.length), 0);
  const escPipe = (s: string) => s.replace(/\|/g, '\\|').replace(/\n/g, ' ');
  const normalizeRow = (r: string[]) =>
    Array.from({ length: colCount }, (_, idx) => escPipe(r[idx] ?? ''));

  const header = normalizeRow(rows[0]);
  const separator = Array.from({ length: colCount }, () => '---');
  const bodyLines = rows.slice(1).map((r) => `| ${normalizeRow(r).join(' | ')} |`);
  const md = [`| ${header.join(' | ')} |`, `| ${separator.join(' | ')} |`, ...bodyLines].join('\n');

  return buildTextFile(
    file,
    'table',
    'md',
    'text/markdown;charset=utf-8',
    md,
    'MARKDOWN TABLE',
    `${rows.length} rows × ${colCount} cols`,
    `Converted ${rows.length} CSV rows across ${colCount} columns into GitHub Flavored Markdown.`
  );
}

/**
 * 10. YAML to JSON Converter (handles nested mappings, sequences, comments, quotes & scalars)
 */
function parseYamlScalar(raw: string): unknown {
  const val = raw.trim();
  if (val === '' || val === 'null' || val === '~') return null;
  if (val === 'true') return true;
  if (val === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(val)) return Number(val);
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    return val.slice(1, -1).replace(/\\"/g, '"').replace(/\\'/g, "'");
  }
  if (val.startsWith('[') && val.endsWith(']')) {
    return val
      .slice(1, -1)
      .split(',')
      .map((item) => parseYamlScalar(item))
      .filter((x) => x !== null || val.includes('null'));
  }
  return val;
}

function stripYamlComment(line: string): string {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === '#' && !inSingle && !inDouble && (i === 0 || /\s/.test(line[i - 1]))) {
      return line.slice(0, i);
    }
  }
  return line;
}

function parseSimpleYaml(text: string): unknown {
  const rawLines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const lines = rawLines
    .map((l) => stripYamlComment(l).replace(/\s+$/, ''))
    .filter((l) => l.trim().length > 0 && l.trim() !== '---' && l.trim() !== '...');

  if (lines.length === 0) return {};

  const getIndent = (line: string) => line.length - line.trimStart().length;

  let idx = 0;
  const parseBlock = (minIndent: number): unknown => {
    const first = lines[idx];
    if (!first) return null;
    const isArray = first.trimStart().startsWith('- ') || first.trim() === '-';

    if (isArray) {
      const arr: unknown[] = [];
      while (idx < lines.length) {
        const line = lines[idx];
        const ind = getIndent(line);
        if (ind < minIndent) break;
        const trimmed = line.trimStart();
        if (!trimmed.startsWith('- ') && trimmed !== '-') break;
        const rest = trimmed === '-' ? '' : trimmed.slice(2).trim();
        idx++;
        if (rest === '') {
          if (idx < lines.length && getIndent(lines[idx]) > ind) {
            arr.push(parseBlock(getIndent(lines[idx])));
          } else {
            arr.push(null);
          }
        } else {
          const colonIdx = rest.indexOf(':');
          if (colonIdx > 0 && !rest.startsWith('"') && !rest.startsWith("'") && !rest.startsWith('http')) {
            const k = rest.slice(0, colonIdx).trim();
            const v = rest.slice(colonIdx + 1).trim();
            const obj: Record<string, unknown> = {};
            obj[k] = v === '' && idx < lines.length && getIndent(lines[idx]) > ind
              ? parseBlock(getIndent(lines[idx]))
              : parseYamlScalar(v);
            while (idx < lines.length && getIndent(lines[idx]) > ind && !lines[idx].trimStart().startsWith('- ')) {
              const nextLine = lines[idx].trimStart();
              const nc = nextLine.indexOf(':');
              if (nc < 0) { idx++; continue; }
              const nk = nextLine.slice(0, nc).trim();
              const nv = nextLine.slice(nc + 1).trim();
              const nInd = getIndent(lines[idx]);
              idx++;
              obj[nk] = nv === '' && idx < lines.length && getIndent(lines[idx]) > nInd
                ? parseBlock(getIndent(lines[idx]))
                : parseYamlScalar(nv);
            }
            arr.push(obj);
          } else {
            arr.push(parseYamlScalar(rest));
          }
        }
      }
      return arr;
    }

    const obj: Record<string, unknown> = {};
    while (idx < lines.length) {
      const line = lines[idx];
      const ind = getIndent(line);
      if (ind < minIndent) break;
      const trimmed = line.trimStart();
      if (trimmed.startsWith('- ')) break;
      const colonIdx = trimmed.indexOf(':');
      if (colonIdx < 0) {
        idx++;
        continue;
      }
      const key = trimmed.slice(0, colonIdx).trim().replace(/^['"]|['"]$/g, '');
      const rest = trimmed.slice(colonIdx + 1).trim();
      idx++;
      if (rest === '') {
        if (idx < lines.length && getIndent(lines[idx]) > ind) {
          obj[key] = parseBlock(getIndent(lines[idx]));
        } else if (idx < lines.length && getIndent(lines[idx]) === ind && lines[idx].trimStart().startsWith('- ')) {
          obj[key] = parseBlock(ind);
        } else {
          obj[key] = null;
        }
      } else {
        obj[key] = parseYamlScalar(rest);
      }
    }
    return obj;
  };

  return parseBlock(getIndent(lines[0]));
}

export async function convertYamlToJson(file: File): Promise<ConvertedFile> {
  const raw = await file.text();
  if (!raw.trim()) throw new Error('YAML file appears empty.');
  const parsed = parseSimpleYaml(raw);
  const jsonText = JSON.stringify(parsed, null, 2);

  return buildTextFile(
    file,
    'yaml-parsed',
    'json',
    'application/json;charset=utf-8',
    jsonText,
    'YAML → JSON',
    `${jsonText.split('\n').length} JSON lines`,
    'Parsed YAML structure (mappings, lists, comments & scalars) into valid formatted JSON locally.'
  );
}
