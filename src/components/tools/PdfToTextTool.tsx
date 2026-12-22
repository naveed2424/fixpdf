import React, { useState } from 'react';
import {
  UploadCloud,
  Download,
  FileText,
  Copy,
  Check,
  RefreshCw,
  ShieldCheck,
  ChevronLeft,
  AlertCircle
} from 'lucide-react';
import { extractPdfText } from '../../services/pdfAdvancedEngine';

interface PdfToTextToolProps {
  onBack: () => void;
  embedded?: boolean;
}

export const PdfToTextTool: React.FC<PdfToTextToolProps> = ({ onBack, embedded = false }) => {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [extractedText, setExtractedText] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFile = async (selectedFile: File) => {
    setFile(selectedFile);
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const { fullText } = await extractPdfText(selectedFile);
      setExtractedText(fullText);
    } catch (e: any) {
      console.error(e);
      setErrorMsg(`Could not extract text: ${e?.message || 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(extractedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadTxt = () => {
    const blob = new Blob([extractedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const baseName = file ? file.name.replace(/\.[^/.]+$/, '') : 'extracted-text';
    link.download = `${baseName}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  return (
    <div className={embedded ? '' : 'max-w-4xl mx-auto px-4 sm:px-6 py-8'}>
      {!embedded && (
        <div className="flex items-center justify-between gap-4 mb-6">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#164e63] hover:underline cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to All Tools</span>
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs text-[#544939]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-800" />
            <span>Browser-Local PDF Text Extractor</span>
          </span>
        </div>
      )}

      <div className={embedded ? '' : 'rounded-2xl border border-[#d8c6a2] bg-white p-6 sm:p-8 shadow-sm'}>
        {!embedded && (
          <div className="text-center max-w-xl mx-auto mb-8">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1f1b16] mb-2">
              PDF to Text
            </h1>
            <p className="text-sm text-[#544939]">
              Extract text from digital PDF layers into plain text for copying or downloading.
            </p>
          </div>
        )}

        {errorMsg && (
          <div className="mb-4 p-3.5 rounded-xl border border-[#dc9898] bg-[#fdecec] text-xs text-[#7a1f1f] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {!file && (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
            }}
            className="border-2 border-dashed border-[#9ab8cf] hover:border-emerald-700 rounded-2xl p-12 text-center bg-[#e6f0f3] transition-all cursor-pointer group"
            onClick={() => {
              const input = document.createElement('input');
              input.type = 'file';
              input.accept = 'application/pdf';
              input.onchange = (e) => {
                const target = e.target as HTMLInputElement;
                if (target.files?.[0]) handleFile(target.files[0]);
              };
              input.click();
            }}
          >
            <div className="w-16 h-16 rounded-2xl bg-[#e6f0f3] border border-[#9ab8cf] flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <FileText className="w-8 h-8 text-[#164e63]" />
            </div>
            <h3 className="text-lg font-bold text-[#1f1b16] mb-1">Select PDF document</h3>
            <p className="text-xs text-[#5c4f3d] font-mono mb-4">Click to browse or drag and drop file here</p>
            <button className="px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 font-mono text-sm font-bold text-white transition-all shadow-lg cursor-pointer">
              Select PDF
            </button>
          </div>
        )}

        {isLoading && (
          <div className="py-16 text-center">
            <RefreshCw className="w-8 h-8 text-[#164e63] animate-spin mx-auto mb-3" />
            <p className="text-sm font-mono text-[#164e63]">Extracting text layers from PDF...</p>
          </div>
        )}

        {file && !isLoading && extractedText && (
          <div className="space-y-4">
            <div className="flex items-center justify-between font-mono text-xs text-[#3d3428]">
              <span>Extracted {extractedText.length.toLocaleString()} characters:</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={copyToClipboard}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#cbb68d] bg-[#fbf7ef] hover:bg-[#e7d9be] text-[#1f1b16] cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-800" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy Text'}</span>
                </button>
                <button
                  onClick={downloadTxt}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .TXT</span>
                </button>
              </div>
            </div>

            <textarea
              readOnly
              value={extractedText}
              rows={14}
              className="w-full p-4 rounded-xl border border-[#9ab8cf] bg-[#efe5d2] text-[#1f1b16] font-mono text-xs leading-relaxed focus:outline-none focus:border-emerald-700 select-all"
            />
          </div>
        )}
      </div>
    </div>
  );
};
