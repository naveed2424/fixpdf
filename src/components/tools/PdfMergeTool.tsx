import React, { useState } from 'react';
import {
  UploadCloud,
  Download,
  Layers,
  ArrowUp,
  ArrowDown,
  Trash2,
  RefreshCw,
  ShieldCheck,
  ChevronLeft,
  AlertCircle
} from 'lucide-react';
import { mergePdfDocuments } from '../../services/pdfAdvancedEngine';

interface PdfMergeToolProps {
  onBack: () => void;
  embedded?: boolean;
}

export const PdfMergeTool: React.FC<PdfMergeToolProps> = ({ onBack, embedded = false }) => {
  const [files, setFiles] = useState<File[]>([]);
  const [isMerging, setIsMerging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAddFiles = (newFiles: FileList) => {
    const valid = Array.from(newFiles).filter((f) => f.type === 'application/pdf' || f.name.endsWith('.pdf'));
    setFiles((prev) => [...prev, ...valid]);
  };

  const moveFile = (index: number, direction: 'up' | 'down') => {
    const newIdx = direction === 'up' ? index - 1 : index + 1;
    if (newIdx < 0 || newIdx >= files.length) return;
    const copy = [...files];
    const [removed] = copy.splice(index, 1);
    copy.splice(newIdx, 0, removed);
    setFiles(copy);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleExecuteMerge = async () => {
    if (files.length < 2) {
      setErrorMsg('Please select at least 2 PDF files to merge.');
      return;
    }
    setIsMerging(true);
    setErrorMsg(null);
    try {
      const mergedBlob = await mergePdfDocuments(files);
      const url = URL.createObjectURL(mergedBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `merged-document-${Date.now()}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(`Could not merge PDFs: ${err?.message || 'Unknown error'}`);
    } finally {
      setIsMerging(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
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
            <span>Browser-Local PDF Merger</span>
          </span>
        </div>
      )}

      <div className={embedded ? '' : 'rounded-2xl border border-[#d8c6a2] bg-white p-6 sm:p-8 shadow-sm'}>
        {!embedded && (
          <div className="text-center max-w-xl mx-auto mb-8">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1f1b16] mb-2">
              Merge PDF Files
            </h1>
            <p className="text-sm text-[#544939]">
              Combine multiple PDF files in any order inside your browser with zero uploads.
            </p>
          </div>
        )}

        {errorMsg && (
          <div className="mb-4 p-3.5 rounded-xl border border-[#dc9898] bg-[#fdecec] text-xs text-[#7a1f1f] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Upload Zone */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files) handleAddFiles(e.dataTransfer.files);
          }}
          className="border-2 border-dashed border-[#9ab8cf] hover:border-emerald-700 rounded-2xl p-8 text-center bg-[#e6f0f3] transition-all cursor-pointer group mb-6"
          onClick={() => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'application/pdf';
            input.multiple = true;
            input.onchange = (e) => {
              const target = e.target as HTMLInputElement;
              if (target.files) handleAddFiles(target.files);
            };
            input.click();
          }}
        >
          <div className="w-12 h-12 rounded-xl bg-[#e6f0f3] border border-[#9ab8cf] flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
            <UploadCloud className="w-6 h-6 text-[#164e63]" />
          </div>
          <h3 className="text-base font-bold text-[#1f1b16] mb-1">Click to select PDF files</h3>
          <p className="text-xs text-[#5c4f3d] font-mono">or drag and drop multiple PDF files here</p>
        </div>

        {/* File Queue List */}
        {files.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between font-mono text-xs text-[#3d3428] px-1">
              <span>Selected PDFs ({files.length} files) — Drag or use arrows to reorder:</span>
              <button
                onClick={() => setFiles([])}
                className="text-[#7a1f1f] hover:text-rose-900 transition-colors cursor-pointer"
              >
                Clear All
              </button>
            </div>

            <div className="space-y-2">
              {files.map((file, idx) => (
                <div
                  key={`${file.name}-${idx}`}
                  className="flex items-center justify-between p-3 rounded-xl border border-[#b8cfdf] bg-[#fbf7ef] font-mono text-xs text-[#1f1b16]"
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <span className="w-6 h-6 rounded-full bg-[#d7e7ec] border border-[#9ab8cf] flex items-center justify-center text-[#164e63] font-bold shrink-0">
                      {idx + 1}
                    </span>
                    <div className="truncate">
                      <p className="truncate font-bold">{file.name}</p>
                      <p className="text-[10px] text-[#5c4f3d]">{formatFileSize(file.size)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      disabled={idx === 0}
                      onClick={() => moveFile(idx, 'up')}
                      className="p-1 rounded hover:bg-[#e7d9be] disabled:opacity-30 cursor-pointer"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3.5 h-3.5 text-[#3d3428]" />
                    </button>
                    <button
                      disabled={idx === files.length - 1}
                      onClick={() => moveFile(idx, 'down')}
                      className="p-1 rounded hover:bg-[#e7d9be] disabled:opacity-30 cursor-pointer"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3.5 h-3.5 text-[#3d3428]" />
                    </button>
                    <button
                      onClick={() => removeFile(idx)}
                      className="p-1 rounded hover:bg-[#f9dada] text-[#7a1f1f] cursor-pointer"
                      title="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Merge Action Button */}
            <div className="pt-4 flex justify-end">
              <button
                disabled={isMerging || files.length < 2}
                onClick={handleExecuteMerge}
                className="flex items-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-mono text-xs font-bold transition-all shadow-lg disabled:opacity-50 cursor-pointer"
              >
                {isMerging ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Merging {files.length} PDFs...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Merge {files.length} PDFs & Download</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
