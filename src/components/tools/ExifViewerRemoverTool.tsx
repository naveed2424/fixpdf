import React, { useState } from 'react';
import { UploadCloud, ShieldCheck, CheckCircle2, AlertTriangle, Download, RefreshCw } from 'lucide-react';
import { parseExifMetadata, ExifInspectionReport } from '../../services/fileSignature';
import { convertRasterImage } from '../../services/converterEngine';
import { formatFileSize } from '../../services/advancedToolsEngine';

export const ExifViewerRemoverTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [beforeReport, setBeforeReport] = useState<ExifInspectionReport | null>(null);
  const [afterReport, setAfterReport] = useState<ExifInspectionReport | null>(null);
  const [outputFormat, setOutputFormat] = useState<'jpg' | 'png' | 'webp'>('jpg');
  const [cleanedUrl, setCleanedUrl] = useState<string | null>(null);
  const [cleanedName, setCleanedName] = useState<string>('');
  const [cleanedSize, setCleanedSize] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleInspect = async (selected: File) => {
    setFile(selected);
    setCleanedUrl(null);
    setAfterReport(null);
    const report = await parseExifMetadata(selected);
    setBeforeReport(report);
  };

  const handleStrip = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const converted = await convertRasterImage(file, outputFormat, { quality: 94 });
      const cleanFile = new File([converted.blob], converted.convertedName, { type: converted.blob.type });
      const verified = await parseExifMetadata(cleanFile);
      setAfterReport(verified);
      setCleanedUrl(converted.dataUrl);
      setCleanedName(`${file.name.replace(/\.[^/.]+$/, '')}-clean.${outputFormat}`);
      setCleanedSize(converted.convertedSize);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files?.[0]) handleInspect(e.dataTransfer.files[0]);
        }}
        className="block rounded-2xl border-2 border-dashed border-[#cbb68d] hover:border-emerald-700 bg-[#fbf7ef] p-8 text-center cursor-pointer"
      >
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.[0]) handleInspect(e.target.files[0]);
          }}
        />
        <UploadCloud className="w-8 h-8 text-[#164e63] mx-auto mb-2" />
        <p className="text-sm font-bold text-[#1f1b16]">
          {file ? `${file.name} (${formatFileSize(file.size)})` : 'Upload photo to inspect & strip EXIF / GPS metadata'}
        </p>
        <p className="text-xs text-[#6d5f49] mt-1">Binary header reader inspects JPEG APP1 TIFF/GPS tags right in your browser</p>
      </label>

      {beforeReport && (
        <div className="rounded-2xl border border-[#d8c6a2] bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#d8c6a2]">
            <div className="flex items-center gap-2">
              {beforeReport.hasExifSegment ? (
                <AlertTriangle className="w-5 h-5 text-[#7d4e08]" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-800" />
              )}
              <div>
                <h3 className="text-sm font-bold text-[#1f1b16]">
                  {beforeReport.hasExifSegment
                    ? 'Embedded EXIF Header Detected'
                    : 'No JPEG APP1 EXIF Segment Detected'}
                </h3>
                <p className="text-xs text-[#6d5f49]">{beforeReport.note}</p>
              </div>
            </div>

            {beforeReport.hasGpsIfd && (
              <span className="px-2.5 py-1 rounded bg-[#f9dada] text-rose-800 text-xs font-semibold">
                GPS Pointer Present
              </span>
            )}
          </div>

          {beforeReport.fields.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {beforeReport.fields.map((f, i) => (
                <div key={i} className="p-3 rounded-xl bg-[#fbf7ef] border border-[#d8c6a2]">
                  <span className="text-[11px] font-medium text-[#6d5f49] block">{f.label}</span>
                  <span className="text-xs font-mono font-semibold text-[#1f1b16] break-all">{f.value}</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-[#3d3428]">Clean Export Format:</span>
              <select
                value={outputFormat}
                onChange={(e) => setOutputFormat(e.target.value as any)}
                className="px-3 py-1.5 rounded-lg border border-[#cbb68d] bg-white"
              >
                <option value="jpg">JPG (Stripped)</option>
                <option value="png">PNG (Stripped)</option>
                <option value="webp">WebP (Stripped)</option>
              </select>
            </div>
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleStrip}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
              <span>Strip Metadata &amp; Verify Output</span>
            </button>
          </div>
        </div>
      )}

      {cleanedUrl && afterReport && (
        <div className="rounded-2xl border border-[#6eb08d] bg-emerald-50/60 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
              <CheckCircle2 className="w-4 h-4" />
              <span>Verified Clean Output Ready ({formatFileSize(cleanedSize)})</span>
            </div>
            <p className="text-xs text-[#3d3428]">
              Post-strip binary scan: EXIF Header Present = <strong>{afterReport.hasExifSegment ? 'Yes' : 'No'}</strong> · GPS Pointer = <strong>{afterReport.hasGpsIfd ? 'Yes' : 'No'}</strong>
            </p>
          </div>
          <a
            href={cleanedUrl}
            download={cleanedName}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
          >
            <Download className="w-4 h-4" />
            <span>Download {cleanedName}</span>
          </a>
        </div>
      )}
    </div>
  );
};
