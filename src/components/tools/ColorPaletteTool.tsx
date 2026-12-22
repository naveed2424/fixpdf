import React, { useState, useRef } from 'react';
import { UploadCloud, Copy, Check, Pipette, Palette } from 'lucide-react';
import { extractImagePalette, PaletteSwatch, rgbToHslString, formatFileSize } from '../../services/advancedToolsEngine';

export const ColorPaletteTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [palette, setPalette] = useState<PaletteSwatch[]>([]);
  const [pickedColor, setPickedColor] = useState<{ hex: string; rgb: string; hsl: string } | null>(null);
  const [copiedValue, setCopiedValue] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const handleFile = async (selected: File) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
    setPickedColor(null);
    setErrorMsg(null);
    try {
      const swatches = await extractImagePalette(selected, 8);
      setPalette(swatches);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to read image pixels.');
    }
  };

  const handleSamplePixel = (e: React.MouseEvent<HTMLImageElement>) => {
    const img = imgRef.current;
    if (!img || !img.naturalWidth) return;
    const rect = img.getBoundingClientRect();
    const scaleX = img.naturalWidth / rect.width;
    const scaleY = img.naturalHeight / rect.height;
    const px = Math.min(img.naturalWidth - 1, Math.max(0, Math.floor((e.clientX - rect.left) * scaleX)));
    const py = Math.min(img.naturalHeight - 1, Math.max(0, Math.floor((e.clientY - rect.top) * scaleY)));

    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(px, py, 1, 1).data;
    const hex = `#${[d[0], d[1], d[2]].map((c) => c.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
    setPickedColor({
      hex,
      rgb: `rgb(${d[0]}, ${d[1]}, ${d[2]})`,
      hsl: rgbToHslString(d[0], d[1], d[2])
    });
  };

  const copyText = (val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedValue(val);
    setTimeout(() => setCopiedValue(null), 1600);
  };

  const cssVarsSnippet = palette.length
    ? `:root {\n${palette.map((p, idx) => `  --color-swatch-${idx + 1}: ${p.hex};`).join('\n')}\n}`
    : '';

  return (
    <div className="space-y-6">
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
        }}
        className="block rounded-2xl border-2 border-dashed border-[#cbb68d] hover:border-emerald-700 bg-[#fbf7ef] p-8 text-center cursor-pointer"
      >
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.[0]) handleFile(e.target.files[0]);
          }}
        />
        <UploadCloud className="w-8 h-8 text-[#164e63] mx-auto mb-2" />
        <p className="text-sm font-bold text-[#1f1b16]">
          {file ? `${file.name} (${formatFileSize(file.size)})` : 'Upload any image to extract dominant colors & pick exact pixels'}
        </p>
        <p className="text-xs text-[#6d5f49] mt-1">
          Generates HEX, RGB, and HSL codes plus copyable CSS variables
        </p>
      </label>

      {errorMsg && (
        <div className="rounded-xl border border-[#dc9898] bg-[#fdecec] p-3 text-xs text-[#7a1f1f]">
          {errorMsg}
        </div>
      )}

      {previewUrl && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Interactive Clickable Canvas Sampler */}
          <div className="lg:col-span-6 p-4 rounded-2xl border border-[#d8c6a2] bg-white space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#1f1b16] inline-flex items-center gap-1.5">
                <Pipette className="w-4 h-4 text-[#164e63]" />
                <span>Click anywhere on image to sample spot pixel</span>
              </span>
            </div>
            <div className="rounded-xl overflow-hidden border border-[#d8c6a2] bg-[#efe5d2] flex justify-center">
              <img
                ref={imgRef}
                src={previewUrl}
                alt="Color sampling canvas"
                onClick={handleSamplePixel}
                className="max-h-80 w-auto object-contain cursor-crosshair"
              />
            </div>

            {pickedColor && (
              <div className="p-3.5 rounded-xl border border-[#d8c6a2] bg-[#fbf7ef] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg border border-[#cbb68d] shrink-0"
                    style={{ backgroundColor: pickedColor.hex }}
                  />
                  <div className="text-xs font-mono space-y-0.5">
                    <div className="font-bold text-[#1f1b16]">{pickedColor.hex}</div>
                    <div className="text-[#544939]">{pickedColor.rgb}</div>
                    <div className="text-[#6d5f49]">{pickedColor.hsl}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(pickedColor.hex)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                >
                  {copiedValue === pickedColor.hex ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedValue === pickedColor.hex ? 'Copied' : 'Copy HEX'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Dominant Quantized Swatches */}
          <div className="lg:col-span-6 p-4 rounded-2xl border border-[#d8c6a2] bg-white space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#1f1b16] inline-flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-[#164e63]" />
                <span>Extracted Color Palette ({palette.length})</span>
              </h3>
              {cssVarsSnippet && (
                <button
                  type="button"
                  onClick={() => copyText(cssVarsSnippet)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#cbb68d] text-xs font-semibold text-[#1f1b16] hover:bg-[#f4ebda] cursor-pointer"
                >
                  {copiedValue === cssVarsSnippet ? <Check className="w-3.5 h-3.5 text-emerald-800" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedValue === cssVarsSnippet ? 'CSS Copied' : 'Copy CSS Variables'}</span>
                </button>
              )}
            </div>

            <div className="space-y-2">
              {palette.map((swatch, idx) => (
                <div
                  key={`${swatch.hex}-${idx}`}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-[#d8c6a2] bg-[#fbf7ef]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-9 h-9 rounded-lg border border-[#cbb68d] shrink-0"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <div className="text-xs font-mono min-w-0">
                      <div className="font-bold text-[#1f1b16] flex items-center gap-2">
                        <span>{swatch.hex}</span>
                        <span className="text-[11px] font-normal text-[#6d5f49] tabular-nums">({swatch.percentage}%)</span>
                      </div>
                      <div className="text-[11px] text-[#6d5f49] truncate">
                        {swatch.rgb} · {swatch.hsl}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => copyText(swatch.hex)}
                      className="px-2.5 py-1 rounded border border-[#cbb68d] bg-white text-[11px] font-mono text-[#3d3428] hover:border-emerald-700 cursor-pointer"
                    >
                      {copiedValue === swatch.hex ? 'Copied' : 'HEX'}
                    </button>
                    <button
                      type="button"
                      onClick={() => copyText(swatch.hsl)}
                      className="px-2.5 py-1 rounded border border-[#cbb68d] bg-white text-[11px] font-mono text-[#3d3428] hover:border-emerald-700 cursor-pointer"
                    >
                      {copiedValue === swatch.hsl ? 'Copied' : 'HSL'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
