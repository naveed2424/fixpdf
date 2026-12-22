import React, { useState } from 'react';
import {
  UploadCloud,
  Download,
  Trash2,
  RefreshCw,
  ShieldCheck,
  ChevronLeft,
  Undo,
  AlertCircle
} from 'lucide-react';
import { deletePdfPages, renderPdfThumbnails } from '../../services/pdfAdvancedEngine';

interface PdfDeletePagesToolProps {
  onBack: () => void;
  embedded?: boolean;
}

export const PdfDeletePagesTool: React.FC<PdfDeletePagesToolProps> = ({ onBack, embedded = false }) => {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [pages, setPages] = useState<{ pageNumber: number; dataUrl: string; width: number; height: number }[]>([]);
  const [pagesToDelete, setPagesToDelete] = useState<number[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFile = async (selectedFile: File) => {
    setFile(selectedFile);
    setIsLoading(true);
    setPagesToDelete([]);
    setErrorMsg(null);
    try {
      const rendered = await renderPdfThumbnails(selectedFile, 40, 0.7);
      setPages(rendered);
    } catch (e: any) {
      console.error(e);
      setErrorMsg(e?.message || 'Could not render PDF document.');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleDelete = (pageNumber: number) => {
    setPagesToDelete((prev) =>
      prev.includes(pageNumber) ? prev.filter((p) => p !== pageNumber) : [...prev, pageNumber]
    );
  };

  const handleExecuteDelete = async () => {
    if (!file || pagesToDelete.length === 0) {
      setErrorMsg('Please click on at least one page to delete.');
      return;
    }
    if (pagesToDelete.length === pages.length) {
      setErrorMsg('You cannot delete every page in the document. At least one page must remain.');
      return;
    }

    setIsProcessing(true);
    setErrorMsg(null);
    try {
      const cleanedBlob = await deletePdfPages(file, pagesToDelete);
      const url = URL.createObjectURL(cleanedBlob);
      const link = document.createElement('a');
      link.href = url;
      const baseName = file.name.replace(/\.[^/.]+$/, '');
      link.download = `${baseName}-cleaned.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (err: any) {
      console.error('Delete failed:', err);
      setErrorMsg(`Could not delete pages: ${err?.message || 'Unknown error'}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className={embedded ? '' : 'max-w-5xl mx-auto px-4 sm:px-6 py-8'}>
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
            <span>Browser-Local Page Deletion</span>
          </span>
        </div>
      )}

      <div className={embedded ? '' : 'rounded-2xl border border-[#d8c6a2] bg-white p-6 sm:p-8 shadow-sm'}>
        {!embedded && (
          <div className="text-center max-w-xl mx-auto mb-8">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1f1b16] mb-2">
              Delete PDF Pages
            </h1>
            <p className="text-sm text-[#544939]">
              Click any page thumbnail to mark it for removal and export the cleaned PDF locally.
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
            <div className="w-16 h-16 rounded-2xl bg-[#fdecec] border border-red-400/30 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <Trash2 className="w-8 h-8 text-[#7a1f1f]" />
            </div>
            <h3 className="text-lg font-bold text-[#1f1b16] mb-1">Upload PDF document</h3>
            <p className="text-xs text-[#5c4f3d] font-mono mb-4">Click to select or drag and drop file here</p>
            <button className="px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 font-mono text-sm font-bold text-white transition-all shadow-lg cursor-pointer">
              Select PDF
            </button>
          </div>
        )}

        {isLoading && (
          <div className="py-16 text-center">
            <RefreshCw className="w-8 h-8 text-[#164e63] animate-spin mx-auto mb-3" />
            <p className="text-sm font-mono text-[#164e63]">Rendering pages for deletion review...</p>
          </div>
        )}

        {file && !isLoading && pages.length > 0 && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#efe5d2] border border-[#9ab8cf]">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-[#3d3428]">
                  {pagesToDelete.length} of {pages.length} pages marked for deletion
                </span>
                {pagesToDelete.length > 0 && (
                  <button
                    onClick={() => setPagesToDelete([])}
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#e7d9be] text-[11px] font-mono text-[#3d3428] hover:text-[#1f1b16] cursor-pointer"
                  >
                    <Undo className="w-3 h-3" />
                    <span>Reset / Keep All</span>
                  </button>
                )}
              </div>

              <button
                disabled={isProcessing || pagesToDelete.length === 0}
                onClick={handleExecuteDelete}
                className="flex items-center gap-2 px-6 py-2 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-400 hover:to-rose-500 text-white font-mono text-xs font-bold transition-all shadow-lg disabled:opacity-50 cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Removing Pages...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Cleaned PDF ({pages.length - pagesToDelete.length} pages)</span>
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {pages.map((p) => {
                const isMarked = pagesToDelete.includes(p.pageNumber);
                return (
                  <button
                    key={p.pageNumber}
                    onClick={() => toggleDelete(p.pageNumber)}
                    className={`relative p-2 rounded-xl border transition-all text-left cursor-pointer ${
                      isMarked
                        ? 'border-red-500/80 bg-[#f9dada] shadow-lg shadow-red-500/10'
                        : 'border-[#d8c6a2] bg-[#fbf7ef] hover:border-slate-700'
                    }`}
                  >
                    <div className="relative bg-white rounded overflow-hidden mb-2">
                      <img src={p.dataUrl} alt={`Page ${p.pageNumber}`} className="w-full h-auto block" />
                      {isMarked ? (
                        <div className="absolute inset-0 bg-red-950/80 backdrop-blur-[1px] flex flex-col items-center justify-center p-2 text-center">
                          <Trash2 className="w-6 h-6 text-[#7a1f1f] mb-1" />
                          <span className="text-[10px] font-mono font-bold text-[#7a1f1f] uppercase">
                            Will Be Deleted
                          </span>
                        </div>
                      ) : (
                        <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-slate-900/80 hover:bg-rose-600 text-white flex items-center justify-center shadow transition-colors">
                          <Trash2 className="w-3 h-3" />
                        </div>
                      )}
                    </div>
                    <span className="block text-center font-mono text-xs text-[#3d3428]">
                      Page {p.pageNumber}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
