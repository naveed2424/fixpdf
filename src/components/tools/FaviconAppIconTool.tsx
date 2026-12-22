import React, { useState } from 'react';
import { UploadCloud, Archive, Copy, Check, RefreshCw } from 'lucide-react';
import { generateIconPackageZip, formatFileSize } from '../../services/advancedToolsEngine';

interface FaviconAppIconToolProps {
  initialMode?: 'favicon' | 'app-icons';
}

export const FaviconAppIconTool: React.FC<FaviconAppIconToolProps> = ({ initialMode = 'favicon' }) => {
  const [mode, setMode] = useState<'favicon' | 'app-icons'>(initialMode);
  const [file, setFile] = useState<File | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [pkg, setPkg] = useState<{
    zipBlob: Blob;
    zipName: string;
    generatedFiles: { name: string; size: number; dataUrl: string; width: number }[];
    htmlSnippet: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (selectedFile: File, targetMode: 'favicon' | 'app-icons') => {
    setIsRunning(true);
    setErrorMsg(null);
    try {
      const res = await generateIconPackageZip(selectedFile, targetMode);
      setPkg(res);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to build icon bundle.');
    } finally {
      setIsRunning(false);
    }
  };

  const downloadZip = () => {
    if (!pkg) return;
    const url = URL.createObjectURL(pkg.zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = pkg.zipName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setMode('favicon');
            if (file) handleGenerate(file, 'favicon');
          }}
          className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
            mode === 'favicon'
              ? 'bg-emerald-700 text-white border-emerald-700'
              : 'bg-white text-[#3d3428] border-[#d8c6a2]'
          }`}
        >
          Website Favicon Package (ICO + PNG + Webmanifest)
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('app-icons');
            if (file) handleGenerate(file, 'app-icons');
          }}
          className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
            mode === 'app-icons'
              ? 'bg-emerald-700 text-white border-emerald-700'
              : 'bg-white text-[#3d3428] border-[#d8c6a2]'
          }`}
        >
          iOS &amp; Android App Icon Bundle (48px – 1024px)
        </button>
      </div>

      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files?.[0]) {
            setFile(e.dataTransfer.files[0]);
            handleGenerate(e.dataTransfer.files[0], mode);
          }
        }}
        className="block rounded-2xl border-2 border-dashed border-[#cbb68d] hover:border-emerald-700 bg-[#fbf7ef] p-8 text-center cursor-pointer"
      >
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.[0]) {
              setFile(e.target.files[0]);
              handleGenerate(e.target.files[0], mode);
            }
          }}
        />
        <UploadCloud className="w-8 h-8 text-[#164e63] mx-auto mb-2" />
        <p className="text-sm font-bold text-[#1f1b16]">
          {file ? `${file.name} (${formatFileSize(file.size)})` : 'Drop a square logo or high-res PNG/SVG (recommended 512px+)'}
        </p>
        <p className="text-xs text-[#6d5f49] mt-1">
          Generates aspect-safe icon variants inside one ZIP archive
        </p>
      </label>

      {isRunning && (
        <div className="flex items-center justify-center gap-2 text-xs text-[#164e63] py-4">
          <RefreshCw className="w-4 h-4 animate-spin" />
          <span>Generating crisp icon set...</span>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-[#dc9898] bg-[#fdecec] p-3 text-xs text-[#7a1f1f]">
          {errorMsg}
        </div>
      )}

      {pkg && !isRunning && (
        <div className="p-5 rounded-2xl border border-[#d8c6a2] bg-white space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-bold text-[#1f1b16] tabular-nums">
              Generated {pkg.generatedFiles.length} PNG sizes {mode === 'favicon' ? '+ favicon.ico + site.webmanifest' : ''} ({formatFileSize(pkg.zipBlob.size)} ZIP)
            </span>
            <button
              type="button"
              onClick={downloadZip}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
            >
              <Archive className="w-4 h-4" />
              <span>Download {pkg.zipName}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {pkg.generatedFiles.map((gf) => (
              <div
                key={gf.name}
                className="p-3 rounded-xl border border-[#d8c6a2] bg-[#fbf7ef] text-center space-y-1.5"
              >
                <img src={gf.dataUrl} alt={gf.name} className="w-12 h-12 mx-auto object-contain rounded" />
                <div className="text-[11px] font-mono font-semibold text-[#1f1b16] truncate" title={gf.name}>
                  {gf.width}×{gf.width}
                </div>
                <div className="text-[10px] font-mono text-[#6d5f49] tabular-nums">{formatFileSize(gf.size)}</div>
              </div>
            ))}
          </div>

          {mode === 'favicon' && (
            <div className="space-y-2 pt-3 border-t border-[#d8c6a2]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1f1b16]">Ready-to-paste &lt;head&gt; HTML tags</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(pkg.htmlSnippet);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1600);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded border border-[#cbb68d] text-xs font-semibold cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-800" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied HTML' : 'Copy HTML'}</span>
                </button>
              </div>
              <pre className="p-3 rounded-xl bg-[#fbf7ef] border border-[#d8c6a2] font-mono text-[11px] text-[#3d3428] overflow-x-auto">
                {pkg.htmlSnippet}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
