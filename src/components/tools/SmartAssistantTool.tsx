import React, { useState } from 'react';
import {
  FileSearch,
  UploadCloud,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  FileCode
} from 'lucide-react';
import { inspectFileSignature, FileInspectionResult } from '../../services/fileSignature';
import { formatFileSize } from '../../services/advancedToolsEngine';

interface SmartAssistantToolProps {
  onSelectToolSlug: (slug: string) => void;
}

export const SmartAssistantTool: React.FC<SmartAssistantToolProps> = ({ onSelectToolSlug }) => {
  const [inspection, setInspection] = useState<FileInspectionResult | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileInfo, setFileInfo] = useState<{ name: string; size: number; ext: string } | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const handleFileInspect = async (file: File) => {
    setIsScanning(true);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);

    try {
      const result = await inspectFileSignature(file);
      setInspection(result);
      setFileInfo({
        name: file.name,
        size: file.size,
        ext: file.name.split('.').pop()?.toUpperCase() || 'NONE'
      });
      if (file.type.startsWith('image/') && !result.isUnsafeSvg) {
        setPreviewUrl(URL.createObjectURL(file));
      }
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#9ab8cf] bg-[#e6f0f3] p-4 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-[#164e63] shrink-0 mt-0.5" />
        <div className="text-xs text-[#3d3428] leading-relaxed">
          <strong className="text-[#1f1b16]">How Smart File Assistant works:</strong> fixpdf reads the binary header signature (magic bytes) directly in your browser rather than trusting file extensions. Nothing is uploaded, and only actions compatible with the detected signature are recommended.
        </div>
      </div>

      {/* Dropzone */}
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files?.[0]) handleFileInspect(e.dataTransfer.files[0]);
        }}
        className="block rounded-2xl border-2 border-dashed border-[#cbb68d] hover:border-emerald-700 bg-[#fbf7ef] p-10 text-center cursor-pointer transition-colors"
      >
        <input
          type="file"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.[0]) handleFileInspect(e.target.files[0]);
          }}
        />
        <div className="w-12 h-12 rounded-xl bg-[#d7e7ec] text-[#164e63] flex items-center justify-center mx-auto mb-3">
          <UploadCloud className="w-6 h-6" />
        </div>
        <p className="text-base font-bold text-[#1f1b16] mb-1">
          {isScanning ? 'Reading file signature...' : 'Drop any file to inspect its true format'}
        </p>
        <p className="text-xs text-[#6d5f49]">
          Works with JPG, PNG, WebP, HEIC, AVIF, GIF, PDF, SVG, BMP, ICO, or mystery files
        </p>
      </label>

      {/* Inspection Report */}
      {inspection && fileInfo && (
        <div className="rounded-2xl border border-[#d8c6a2] bg-white p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#d8c6a2]">
            <div className="flex items-start gap-4">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt={fileInfo.name}
                  className="w-16 h-16 rounded-lg object-cover border border-[#d8c6a2] shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-lg bg-[#efe5d2] flex items-center justify-center shrink-0">
                  <FileCode className="w-7 h-7 text-[#164e63]" />
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h3 className="text-lg font-bold text-[#1f1b16]">{inspection.formatLabel}</h3>
                  <span className="px-2 py-0.5 rounded bg-[#d7e7ec] text-[#134252] text-xs font-mono font-semibold">
                    {inspection.detectedFormat}
                  </span>
                </div>
                <p className="text-xs text-[#544939] mb-1.5">{inspection.explanation}</p>
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#6d5f49] tabular-nums">
                  <span>{fileInfo.name}</span>
                  <span>·</span>
                  <span>{formatFileSize(fileInfo.size)}</span>
                  <span>·</span>
                  <span>MIME: {inspection.mimeType}</span>
                </div>
              </div>
            </div>

            <div className="shrink-0">
              {inspection.extensionMismatch || inspection.isUnsafeSvg ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#fff5d9] border border-[#d4a74b] text-xs font-semibold text-amber-800">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Attention Needed</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#e5f3ec] border border-[#6eb08d] text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Signature Verified</span>
                </span>
              )}
            </div>
          </div>

          {/* Hex signature detail */}
          <div className="rounded-xl bg-[#fbf7ef] border border-[#d8c6a2] p-3.5 text-xs font-mono text-[#544939] flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong className="text-[#1f1b16]">Header Magic Bytes:</strong>{' '}
              {inspection.signatureHex || 'Text/XML'}
            </span>
            <span>
              <strong className="text-[#1f1b16]">Filename Extension:</strong> .{fileInfo.ext}
            </span>
          </div>

          {/* Warnings */}
          {inspection.warnings.length > 0 && (
            <div className="space-y-2">
              {inspection.warnings.map((w, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#d4a74b] bg-[#fff5d9] p-3.5 text-xs text-[#5b3f08] flex items-start gap-2.5"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#7d4e08]" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}

          {/* Suggested compatible tools */}
          <div>
            <h4 className="text-sm font-bold text-[#1f1b16] mb-3 flex items-center gap-2">
              <FileSearch className="w-4 h-4 text-[#164e63]" />
              <span>Compatible Actions for {inspection.detectedFormat}</span>
            </h4>
            {inspection.suggestions.length === 0 ? (
              <p className="text-xs text-[#6d5f49]">
                No compatible browser conversion tools match this binary signature. fixpdf refuses to guess unsupported formats.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {inspection.suggestions.map((s) => (
                  <button
                    key={s.slug}
                    onClick={() => onSelectToolSlug(s.slug)}
                    className="group text-left p-4 rounded-xl border border-[#d8c6a2] hover:border-emerald-700 bg-[#fbf7ef] hover:bg-white transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-sm font-bold text-[#1f1b16] group-hover:text-emerald-800">
                        {s.label}
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#5c4f3d] group-hover:text-emerald-800 shrink-0" />
                    </div>
                    <p className="text-xs text-[#544939]">{s.reason}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
