import React, { useState } from 'react';
import { UploadCloud, ScanText, Copy, Check, Download, RefreshCw, Info, AlertCircle } from 'lucide-react';
import { renderSinglePdfPageToCanvas, formatFileSize } from '../../services/advancedToolsEngine';

const OCR_LANGUAGES = [
  { code: 'eng', label: 'English (eng)' },
  { code: 'fra', label: 'French / Français (fra)' },
  { code: 'spa', label: 'Spanish / Español (spa)' },
  { code: 'deu', label: 'German / Deutsch (deu)' },
  { code: 'ben', label: 'Bengali / বাংলা (ben)' }
];

export const OcrExtractTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isPdf, setIsPdf] = useState(false);
  const [pdfPageCount, setPdfPageCount] = useState(1);
  const [selectedPdfPage, setSelectedPdfPage] = useState(1);
  const [ocrLang, setOcrLang] = useState('eng');
  const [progressPct, setProgressPct] = useState(0);
  const [statusLabel, setStatusLabel] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [extractedText, setExtractedText] = useState('');
  const [confidence, setConfidence] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFilePick = async (f: File) => {
    setFile(f);
    setExtractedText('');
    setConfidence(null);
    setErrorMsg(null);
    const pdfDetected = f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf');
    setIsPdf(pdfDetected);
    setSelectedPdfPage(1);

    if (pdfDetected) {
      try {
        const preview = await renderSinglePdfPageToCanvas(f, 1, 1.0);
        setPdfPageCount(preview.numPages);
      } catch (err: any) {
        setErrorMsg(err?.message || 'Could not read PDF structure.');
      }
    } else {
      setPdfPageCount(1);
    }
  };

  const runOcr = async () => {
    if (!file) return;
    setIsRunning(true);
    setProgressPct(5);
    setStatusLabel('Preparing image bitmap locally...');
    setErrorMsg(null);

    try {
      let inputSource: File | HTMLCanvasElement = file;
      if (isPdf) {
        setStatusLabel(`Rendering PDF page ${selectedPdfPage} at high resolution...`);
        const rendered = await renderSinglePdfPageToCanvas(file, selectedPdfPage, 2.2);
        setPdfPageCount(rendered.numPages);
        inputSource = rendered.canvas;
      }

      setStatusLabel(`Loading Tesseract WASM & ${ocrLang} language data...`);
      const Tesseract = await import('tesseract.js');
      const result = await Tesseract.recognize(inputSource, ocrLang, {
        logger: (m: any) => {
          if (m.status) setStatusLabel(m.status);
          if (typeof m.progress === 'number') {
            setProgressPct(Math.max(5, Math.round(m.progress * 100)));
          }
        }
      });

      setExtractedText(result.data.text || '');
      setConfidence(typeof result.data.confidence === 'number' ? Math.round(result.data.confidence) : null);
      setProgressPct(100);
      setStatusLabel('OCR complete');
    } catch (err: any) {
      setErrorMsg(
        err?.message ||
          'OCR failed. Ensure language model download is not blocked by an offline firewall on first run.'
      );
    } finally {
      setIsRunning(false);
    }
  };

  const handleCopy = () => {
    if (!extractedText) return;
    navigator.clipboard.writeText(extractedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadTxt = () => {
    if (!extractedText) return;
    const blob = new Blob([extractedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const baseName = file ? file.name.replace(/\.[^/.]+$/, '') : 'ocr-text';
    a.download = `${baseName}-ocr.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl border border-[#9ab8cf] bg-[#e6f0f3] flex items-start gap-3 text-xs text-[#3d3428]">
        <Info className="w-4 h-4 text-[#164e63] shrink-0 mt-0.5" />
        <p>
          <strong>How privacy & language data work:</strong> Your photo or PDF stays strictly in local browser memory. On the first run for a language, Tesseract.js fetches the trained OCR dictionary (~10–15 MB) from the public jsDelivr CDN into your browser cache.
        </p>
      </div>

      {/* Dropzone */}
      <label className="block rounded-2xl border-2 border-dashed border-[#cbb68d] bg-[#fbf7ef] hover:border-emerald-700 p-8 text-center cursor-pointer transition-colors">
        <input
          type="file"
          accept="image/*,.pdf,application/pdf"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.[0]) handleFilePick(e.target.files[0]);
          }}
        />
        <UploadCloud className="w-8 h-8 text-[#164e63] mx-auto mb-2" />
        <p className="text-sm font-semibold text-[#1f1b16]">
          {file ? `${file.name} (${formatFileSize(file.size)})` : 'Drop a photo, screenshot, or scanned PDF'}
        </p>
        <p className="text-xs text-[#6d5f49] mt-1">
          Supports PNG, JPG, WebP, BMP, and single-page scans inside PDFs
        </p>
      </label>

      {errorMsg && (
        <div className="p-3.5 rounded-xl border border-[#dc9898] bg-[#fdecec] text-xs text-[#7a1f1f] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {file && (
        <div className="p-5 rounded-2xl border border-[#d8c6a2] bg-white space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label className="text-xs font-semibold text-[#3d3428] block mb-1.5">
                Document Language
              </label>
              <select
                value={ocrLang}
                onChange={(e) => setOcrLang(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbb68d] bg-white text-xs text-[#1f1b16]"
              >
                {OCR_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            {isPdf && (
              <div>
                <label className="text-xs font-semibold text-[#3d3428] block mb-1.5">
                  PDF Page to Scan (1 – {pdfPageCount})
                </label>
                <input
                  type="number"
                  min={1}
                  max={pdfPageCount}
                  value={selectedPdfPage}
                  onChange={(e) => setSelectedPdfPage(Math.max(1, Math.min(pdfPageCount, Number(e.target.value) || 1)))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbb68d] bg-white text-xs text-[#1f1b16]"
                />
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={runOcr}
              disabled={isRunning}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
            >
              {isRunning ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Recognizing Text ({progressPct}%)...</span>
                </>
              ) : (
                <>
                  <ScanText className="w-4 h-4" />
                  <span>Extract Text via OCR</span>
                </>
              )}
            </button>
          </div>

          {isRunning && (
            <div className="space-y-1.5 pt-1">
              <div className="w-full h-2 rounded-full bg-[#e3d5ba] overflow-hidden">
                <div
                  className="h-full bg-emerald-700 transition-all duration-200"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <p className="text-[11px] font-mono text-[#6d5f49]">
                {statusLabel} · {progressPct}%
              </p>
            </div>
          )}
        </div>
      )}

      {extractedText && (
        <div className="p-5 rounded-2xl border border-[#d8c6a2] bg-white space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-semibold text-[#3d3428] tabular-nums">
              Extracted {extractedText.length.toLocaleString()} characters
              {confidence !== null && ` · Mean confidence: ${confidence}%`}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#cbb68d] text-xs font-semibold text-[#1f1b16] hover:bg-[#f4ebda] cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-800" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Text'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadTxt}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .TXT</span>
              </button>
            </div>
          </div>

          <textarea
            value={extractedText}
            onChange={(e) => setExtractedText(e.target.value)}
            rows={12}
            className="w-full p-4 rounded-xl border border-[#d8c6a2] bg-[#fbf7ef] font-mono text-xs text-[#1f1b16] leading-relaxed focus:outline-none focus:border-emerald-700"
          />
        </div>
      )}
    </div>
  );
};
