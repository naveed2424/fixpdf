import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  UploadCloud,
  Download,
  Type,
  Image as ImageIcon,
  Highlighter,
  Square,
  PenTool,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Move,
  RefreshCw,
  FileText
} from 'lucide-react';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { renderPdfThumbnails } from '../../services/pdfAdvancedEngine';
import { updatePageSeo } from '../../services/seoManager';
import { EDITORIAL_IMAGES } from '../../data/editorialAssets';

interface PdfEditToolProps {
  onBack: () => void;
  onSelectToolSlug: (slug: string) => void;
}

type OverlayKind = 'text' | 'image' | 'highlight' | 'whiteout';

interface EditOverlay {
  id: string;
  pageNumber: number;
  kind: OverlayKind;
  xPercent: number;
  yPercent: number;
  widthPercent: number;
  heightPercent: number;
  text?: string;
  fontSize?: number;
  colorHex?: string;
  imageDataUrl?: string;
}

function hexToRgb(hex: string) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2) || '00', 16) / 255;
  const g = parseInt(clean.slice(2, 4) || '00', 16) / 255;
  const b = parseInt(clean.slice(4, 6) || '00', 16) / 255;
  return rgb(Number.isFinite(r) ? r : 0, Number.isFinite(g) ? g : 0, Number.isFinite(b) ? b : 0);
}

const EDIT_PDF_FAQS = [
  {
    question: 'Is it really free?',
    answer:
      'Yes. Edit PDF Online on fixpdf is 100% free with no daily limits, no account sign-up wall, and zero watermarks stamped onto your downloaded PDF.'
  },
  {
    question: 'Will my fonts change?',
    answer:
      'Existing embedded fonts and layout geometry in your original PDF stay completely untouched. Newly added text annotations use crisp standard Helvetica fonts embedded natively via pdf-lib.'
  },
  {
    question: 'Can I edit scanned PDFs?',
    answer:
      'Yes—for visual additions! You can add typed text overlays, signatures, images, yellow highlights, and whiteout blocks over any scanned page locally. To extract editable underlying text from a scan first, use our OCR Extract Text tool.'
  }
];

export const PdfEditTool: React.FC<PdfEditToolProps> = ({ onBack, onSelectToolSlug }) => {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [pages, setPages] = useState<{ pageNumber: number; dataUrl: string; width: number; height: number }[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [overlays, setOverlays] = useState<EditOverlay[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [newText, setNewText] = useState('Approved / Verified');
  const [newFontSize, setNewFontSize] = useState(16);
  const [newColor, setNewColor] = useState('#0f172a');

  // Mini draw signature modal state
  const [showDrawSign, setShowDrawSign] = useState(false);
  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const pageContainerRef = useRef<HTMLDivElement | null>(null);

  const [isExporting, setIsExporting] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    updatePageSeo({
      title: 'Edit PDF Online Free – No Sign-Up, No Upload | fixpdf',
      description:
        'Edit text, add images, sign and annotate PDFs right in your browser. Free, no watermark, and nothing is uploaded.',
      canonicalPath: '/edit-pdf-online',
      breadcrumbs: [
        { name: 'Home', url: '/' },
        { name: 'PDF Tools', url: '/category/pdf-tools' },
        { name: 'Edit PDF Online', url: '/edit-pdf-online' }
      ],
      softwareApp: {
        name: 'Edit PDF Online for Free | fixpdf',
        description:
          'Edit text, add images, sign, highlight, and fill forms on PDF documents directly inside your browser with zero file uploads and zero watermarks.',
        category: 'PDF Tools'
      },
      faqs: EDIT_PDF_FAQS
    });
  }, []);

  useEffect(() => {
    return () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    };
  }, [downloadUrl]);

  const handleLoadPdf = async (selectedFile: File) => {
    setFile(selectedFile);
    setIsLoading(true);
    setErrorMsg(null);
    setOverlays([]);
    setSelectedId(null);
    if (downloadUrl) {
      URL.revokeObjectURL(downloadUrl);
      setDownloadUrl(null);
    }
    try {
      const rendered = await renderPdfThumbnails(selectedFile, 35, 1.35);
      setPages(rendered);
      setCurrentPage(1);
    } catch (err: any) {
      setErrorMsg(
        err?.message || 'Could not load PDF locally. Please verify the file is an unencrypted standard PDF document.'
      );
      setFile(null);
    } finally {
      setIsLoading(false);
    }
  };

  const addTextOverlay = () => {
    const id = `txt-${Date.now()}`;
    setOverlays((prev) => [
      ...prev,
      {
        id,
        pageNumber: currentPage,
        kind: 'text',
        xPercent: 18,
        yPercent: 22,
        widthPercent: 42,
        heightPercent: 8,
        text: newText.trim() || 'Text annotation',
        fontSize: newFontSize,
        colorHex: newColor
      }
    ]);
    setSelectedId(id);
    setDownloadUrl(null);
  };

  const addHighlightOverlay = () => {
    const id = `hl-${Date.now()}`;
    setOverlays((prev) => [
      ...prev,
      {
        id,
        pageNumber: currentPage,
        kind: 'highlight',
        xPercent: 15,
        yPercent: 32,
        widthPercent: 45,
        heightPercent: 4.5,
        colorHex: '#facc15'
      }
    ]);
    setSelectedId(id);
    setDownloadUrl(null);
  };

  const addWhiteoutOverlay = () => {
    const id = `wo-${Date.now()}`;
    setOverlays((prev) => [
      ...prev,
      {
        id,
        pageNumber: currentPage,
        kind: 'whiteout',
        xPercent: 20,
        yPercent: 42,
        widthPercent: 32,
        heightPercent: 6,
        colorHex: '#ffffff'
      }
    ]);
    setSelectedId(id);
    setDownloadUrl(null);
  };

  const handleUploadImageOverlay = (e: React.ChangeEvent<HTMLInputElement>) => {
    const imgFile = e.target.files?.[0];
    if (!imgFile) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      if (!dataUrl) return;
      const id = `img-${Date.now()}`;
      setOverlays((prev) => [
        ...prev,
        {
          id,
          pageNumber: currentPage,
          kind: 'image',
          xPercent: 25,
          yPercent: 55,
          widthPercent: 28,
          heightPercent: 12,
          imageDataUrl: dataUrl
        }
      ]);
      setSelectedId(id);
      setDownloadUrl(null);
    };
    reader.readAsDataURL(imgFile);
    e.target.value = '';
  };

  // Signature drawing handlers
  const startDrawSign = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    setIsDrawing(true);
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    ctx.beginPath();
    ctx.moveTo(((clientX - rect.left) / rect.width) * canvas.width, ((clientY - rect.top) / rect.height) * canvas.height);
  };

  const moveDrawSign = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !drawCanvasRef.current) return;
    const canvas = drawCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = newColor;
    ctx.lineTo(((clientX - rect.left) / rect.width) * canvas.width, ((clientY - rect.top) / rect.height) * canvas.height);
    ctx.stroke();
  };

  const endDrawSign = () => setIsDrawing(false);

  const commitDrawnSignature = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const id = `sig-${Date.now()}`;
    setOverlays((prev) => [
      ...prev,
      {
        id,
        pageNumber: currentPage,
        kind: 'image',
        xPercent: 55,
        yPercent: 72,
        widthPercent: 28,
        heightPercent: 10,
        imageDataUrl: dataUrl
      }
    ]);
    setSelectedId(id);
    setShowDrawSign(false);
    setDownloadUrl(null);
  };

  // Drag reposition handlers
  const handleOverlayMouseDown = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedId(id);
    if (!pageContainerRef.current) return;
    const overlay = overlays.find((o) => o.id === id);
    if (!overlay) return;
    const rect = pageContainerRef.current.getBoundingClientRect();
    const pointerXPercent = ((e.clientX - rect.left) / rect.width) * 100;
    const pointerYPercent = ((e.clientY - rect.top) / rect.height) * 100;
    setDraggingId(id);
    setDragOffset({ dx: pointerXPercent - overlay.xPercent, dy: pointerYPercent - overlay.yPercent });
  };

  const handlePageMouseMove = (e: React.MouseEvent) => {
    if (!draggingId || !pageContainerRef.current) return;
    const rect = pageContainerRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100 - dragOffset.dx;
    const py = ((e.clientY - rect.top) / rect.height) * 100 - dragOffset.dy;
    setOverlays((prev) =>
      prev.map((o) =>
        o.id === draggingId
          ? {
              ...o,
              xPercent: Math.max(0, Math.min(95 - o.widthPercent, px)),
              yPercent: Math.max(0, Math.min(96 - o.heightPercent, py))
            }
          : o
      )
    );
  };

  const handlePageMouseUp = () => setDraggingId(null);

  const exportEditedPdf = async () => {
    if (!file) return;
    setIsExporting(true);
    setErrorMsg(null);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const pdfPages = pdfDoc.getPages();
      const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);

      for (const item of overlays) {
        const page = pdfPages[item.pageNumber - 1];
        if (!page) continue;
        const { width: pW, height: pH } = page.getSize();
        const boxX = (item.xPercent / 100) * pW;
        const boxW = (item.widthPercent / 100) * pW;
        const boxH = (item.heightPercent / 100) * pH;
        const boxY = pH - (item.yPercent / 100) * pH - boxH;

        if (item.kind === 'whiteout') {
          page.drawRectangle({
            x: boxX,
            y: boxY,
            width: boxW,
            height: boxH,
            color: rgb(1, 1, 1)
          });
        } else if (item.kind === 'highlight') {
          page.drawRectangle({
            x: boxX,
            y: boxY,
            width: boxW,
            height: boxH,
            color: rgb(0.98, 0.85, 0.12),
            opacity: 0.38
          });
        } else if (item.kind === 'text' && item.text) {
          const size = item.fontSize || 14;
          page.drawText(item.text, {
            x: boxX + 2,
            y: boxY + Math.max(2, boxH - size - 2),
            size,
            font: helvetica,
            color: hexToRgb(item.colorHex || '#0f172a'),
            maxWidth: Math.max(40, boxW)
          });
        } else if (item.kind === 'image' && item.imageDataUrl) {
          const isPng = item.imageDataUrl.startsWith('data:image/png');
          const b64 = item.imageDataUrl.split(',')[1] || '';
          const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
          const embedded = isPng ? await pdfDoc.embedPng(bytes) : await pdfDoc.embedJpg(bytes);
          page.drawImage(embedded, {
            x: Math.max(0, boxX),
            y: Math.max(0, boxY),
            width: Math.max(12, boxW),
            height: Math.max(12, boxH)
          });
        }
      }

      const savedBytes = await pdfDoc.save();
      const ab = savedBytes.buffer.slice(savedBytes.byteOffset, savedBytes.byteOffset + savedBytes.byteLength) as ArrayBuffer;
      const blob = new Blob([ab], { type: 'application/pdf' });
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
      setDownloadUrl(URL.createObjectURL(blob));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to export edited PDF.');
    } finally {
      setIsExporting(false);
    }
  };

  const activePageData = pages.find((p) => p.pageNumber === currentPage);
  const currentOverlays = overlays.filter((o) => o.pageNumber === currentPage);
  const selectedOverlay = overlays.find((o) => o.id === selectedId) || null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans text-[#1f1b16]">
      {/* Visible Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#6d5f49] mb-6">
        <button
          onClick={onBack}
          className="hover:text-[#0e394a] transition-colors inline-flex items-center gap-1.5 cursor-pointer bg-white px-3 py-1.5 rounded-lg border border-[#d8c6a2] shadow-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#164e63]" />
          <span>Home</span>
        </button>
        <span>/</span>
        <span>PDF Tools</span>
        <span>/</span>
        <span className="text-[#1f1b16] font-semibold">Edit PDF Online</span>
      </nav>

      {/* Main Above-the-Fold Header */}
      <header className="mb-6 p-6 sm:p-8 rounded-2xl bg-white border border-[#d8c6a2] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#1f1b16] tracking-tight">
            Edit PDF Online for Free
          </h1>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-emerald-800 bg-[#e5f3ec] px-3 py-1 rounded-lg border border-[#6eb08d]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>No Upload · No Watermark · Browser-Local</span>
          </span>
        </div>
        <p className="text-sm sm:text-base text-[#544939] max-w-3xl leading-relaxed">
          Edit text, add images, sign contracts, highlight clauses, and fill forms directly inside your browser RAM without uploading documents or adding watermarks.
        </p>
      </header>

      {/* Interactive Browser-Local PDF Editor Workspace */}
      <section data-adsense-exclude="true" className="mb-12 rounded-2xl border border-[#d8c6a2] bg-white p-5 sm:p-7 shadow-sm space-y-5">
        {!file ? (
          <div className="p-10 text-center rounded-2xl border-2 border-dashed border-blue-400/50 bg-[#fbf7ef] hover:border-emerald-700 transition-colors">
            <UploadCloud className="w-12 h-12 text-[#164e63] mx-auto mb-3" />
            <h2 className="text-lg font-bold text-[#1f1b16] mb-1">
              Drop Your PDF Here to Edit Locally
            </h2>
            <p className="text-xs text-[#6d5f49] mb-5 max-w-md mx-auto">
              Nothing leaves your computer. Rendering and editing execute entirely client-side via pdfjs-dist &amp; pdf-lib.
            </p>
            <label className="px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs inline-flex items-center gap-2 cursor-pointer shadow-sm">
              <FileText className="w-4 h-4" />
              <span>Select PDF Document</span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleLoadPdf(f);
                }}
              />
            </label>
          </div>
        ) : isLoading ? (
          <div className="p-12 text-center font-mono text-sm text-[#164e63]">
            <RefreshCw className="w-7 h-7 animate-spin mx-auto mb-3" />
            Rendering PDF pages securely inside your browser...
          </div>
        ) : (
          <div className="space-y-4">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl border border-[#d8c6a2] bg-[#fbf7ef]">
              <button
                type="button"
                onClick={addTextOverlay}
                className="px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Type className="w-3.5 h-3.5" />
                <span>Add Text</span>
              </button>

              <label className="px-3 py-2 rounded-lg border border-[#cbb68d] bg-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:border-emerald-700">
                <ImageIcon className="w-3.5 h-3.5 text-emerald-800" />
                <span>Add Image</span>
                <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleUploadImageOverlay} />
              </label>

              <button
                type="button"
                onClick={() => setShowDrawSign(true)}
                className="px-3 py-2 rounded-lg border border-[#cbb68d] bg-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:border-emerald-700"
              >
                <PenTool className="w-3.5 h-3.5 text-[#164e63]" />
                <span>Draw Signature</span>
              </button>

              <button
                type="button"
                onClick={addHighlightOverlay}
                className="px-3 py-2 rounded-lg border border-[#cbb68d] bg-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:border-amber-400"
              >
                <Highlighter className="w-3.5 h-3.5 text-[#7d4e08]" />
                <span>Highlight</span>
              </button>

              <button
                type="button"
                onClick={addWhiteoutOverlay}
                className="px-3 py-2 rounded-lg border border-[#cbb68d] bg-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:border-[#9e8352]"
              >
                <Square className="w-3.5 h-3.5 text-[#5c4f3d]" />
                <span>Whiteout Block</span>
              </button>

              <div className="ml-auto flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFile(null);
                    setPages([]);
                    setOverlays([]);
                  }}
                  className="px-3 py-2 rounded-lg border border-[#cbb68d] text-xs font-mono text-[#6d5f49] hover:text-[#1f1b16] cursor-pointer"
                >
                  Open Another PDF
                </button>
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={exportEditedPdf}
                  className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{isExporting ? 'Saving...' : 'Save Edited PDF'}</span>
                </button>
              </div>
            </div>

            {/* Active Element Properties Bar */}
            {selectedOverlay && (
              <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl border border-blue-500/30 bg-blue-50/60 text-xs">
                {selectedOverlay.kind === 'text' && (
                  <>
                    <label className="font-semibold">Text:</label>
                    <input
                      type="text"
                      value={selectedOverlay.text || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setOverlays((prev) => prev.map((o) => (o.id === selectedOverlay.id ? { ...o, text: val } : o)));
                      }}
                      className="px-2.5 py-1 rounded-lg border border-[#cbb68d] bg-white text-[#1f1b16] min-w-[180px]"
                    />
                    <label className="font-semibold">Size:</label>
                    <input
                      type="number"
                      min={8}
                      max={64}
                      value={selectedOverlay.fontSize || 16}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 14;
                        setOverlays((prev) => prev.map((o) => (o.id === selectedOverlay.id ? { ...o, fontSize: val } : o)));
                      }}
                      className="w-16 px-2 py-1 rounded-lg border border-[#cbb68d] bg-white"
                    />
                    <input
                      type="color"
                      value={selectedOverlay.colorHex || '#0f172a'}
                      onChange={(e) => {
                        const val = e.target.value;
                        setOverlays((prev) => prev.map((o) => (o.id === selectedOverlay.id ? { ...o, colorHex: val } : o)));
                      }}
                      className="w-7 h-7 rounded cursor-pointer"
                      aria-label="Text ink color"
                    />
                  </>
                )}

                <label className="font-semibold">Width %:</label>
                <input
                  type="range"
                  min={8}
                  max={85}
                  value={Math.round(selectedOverlay.widthPercent)}
                  onChange={(e) => {
                    const w = Number(e.target.value);
                    setOverlays((prev) => prev.map((o) => (o.id === selectedOverlay.id ? { ...o, widthPercent: w } : o)));
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    setOverlays((prev) => prev.filter((o) => o.id !== selectedOverlay.id));
                    setSelectedId(null);
                  }}
                  className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600/15 text-[#9f1239] hover:bg-rose-600/25 font-semibold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            )}

            {/* Download Ready Banner */}
            {downloadUrl && (
              <div className="p-4 rounded-xl border border-[#6eb08d] bg-[#e5f3ec] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Edited PDF compiled cleanly in your browser — zero watermark, zero upload.</span>
                </div>
                <a
                  href={downloadUrl}
                  download={file.name.replace(/\.pdf$/i, '') + '-edited-fixpdf.pdf'}
                  className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Edited PDF</span>
                </a>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-xl border border-rose-400/50 bg-[#fdecec] text-xs text-[#7a1f1f]">
                {errorMsg}
              </div>
            )}

            {/* Page Preview Canvas with Interactive Drag Overlays */}
            {activePageData && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-mono text-[#6d5f49]">
                  <span>
                    Page {currentPage} of {pages.length} · Drag any box to reposition
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className="p-1.5 rounded-lg border border-[#cbb68d] disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={currentPage >= pages.length}
                      onClick={() => setCurrentPage((p) => Math.min(pages.length, p + 1))}
                      className="p-1.5 rounded-lg border border-[#cbb68d] disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div
                  ref={pageContainerRef}
                  onMouseMove={handlePageMouseMove}
                  onMouseUp={handlePageMouseUp}
                  onMouseLeave={handlePageMouseUp}
                  onClick={() => setSelectedId(null)}
                  className="relative mx-auto max-w-2xl border border-[#cbb68d] rounded-xl overflow-hidden bg-white select-none shadow-md"
                >
                  <img
                    src={activePageData.dataUrl}
                    alt={`PDF page ${currentPage}`}
                    className="w-full h-auto block pointer-events-none"
                  />
                  {currentOverlays.map((ov) => (
                    <div
                      key={ov.id}
                      onMouseDown={(e) => handleOverlayMouseDown(ov.id, e)}
                      style={{
                        left: `${ov.xPercent}%`,
                        top: `${ov.yPercent}%`,
                        width: `${ov.widthPercent}%`,
                        height: `${ov.heightPercent}%`
                      }}
                      className={`absolute cursor-move flex items-center px-1 transition-shadow ${
                        selectedId === ov.id ? 'ring-2 ring-blue-500 shadow-lg' : 'ring-1 ring-blue-400/50'
                      } ${
                        ov.kind === 'highlight'
                          ? 'bg-yellow-300/45'
                          : ov.kind === 'whiteout'
                            ? 'bg-white border border-slate-300'
                            : 'bg-transparent'
                      }`}
                    >
                      {ov.kind === 'text' && (
                        <span
                          className="font-sans leading-tight truncate w-full"
                          style={{
                            color: ov.colorHex || '#0f172a',
                            fontSize: `${Math.max(10, (ov.fontSize || 16) * 0.85)}px`
                          }}
                        >
                          {ov.text}
                        </span>
                      )}
                      {ov.kind === 'image' && ov.imageDataUrl && (
                        <img src={ov.imageDataUrl} alt="Embedded graphic" className="w-full h-full object-contain pointer-events-none" />
                      )}
                      <Move className="w-3 h-3 text-[#164e63] absolute -top-2 -right-2 bg-white rounded-full p-0.5 shadow" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Draw Signature Modal */}
      {showDrawSign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[#cbb68d] bg-[#fbf7ef] p-5 space-y-4">
            <h3 className="text-base font-bold text-[#1f1b16]">Draw Signature Overlay</h3>
            <div className="rounded-xl bg-white p-2 border border-[#cbb68d]">
              <canvas
                ref={drawCanvasRef}
                width={420}
                height={150}
                onMouseDown={startDrawSign}
                onMouseMove={moveDrawSign}
                onMouseUp={endDrawSign}
                onMouseLeave={endDrawSign}
                onTouchStart={startDrawSign}
                onTouchMove={moveDrawSign}
                onTouchEnd={endDrawSign}
                className="w-full h-36 cursor-crosshair touch-none"
              />
            </div>
            <div className="flex items-center justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setShowDrawSign(false)}
                className="px-4 py-2 rounded-lg text-[#5c4f3d] hover:text-[#1f1b16] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={commitDrawnSignature}
                className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold cursor-pointer"
              >
                Place on PDF Page
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Structured 500+ Word Editorial Guide & Outline */}
      <article className="rounded-2xl border border-[#d8c6a2] bg-white p-6 sm:p-8 shadow-sm space-y-8">
        <div className="flex items-center gap-3 pb-4 border-b border-[#d8c6a2]">
          <img
            src={EDITORIAL_IMAGES.authorAvatar}
            alt="Naveed Afzal — Founder & Lead Engineer at fixpdf"
            className="w-11 h-11 rounded-full object-cover object-top border border-[#6eb08d] shrink-0"
          />
          <div className="text-xs">
            <div className="font-bold text-[#1f1b16]">Naveed Afzal</div>
            <div className="text-[#6d5f49]">
              Founder &amp; Lead Engineer at fixpdf · Browser-Local PDF Architecture
            </div>
          </div>
        </div>

        <section className="space-y-3 text-sm text-[#544939] leading-relaxed">
          <h2 className="text-xl font-bold text-[#1f1b16]">
            How to edit a PDF in 4 steps
          </h2>
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              <strong>Open your PDF locally:</strong> Click <em>Select PDF Document</em> above or drop any PDF from your computer. Your document renders directly in browser RAM using WebAssembly (<code>pdfjs-dist</code>) without touching remote servers.
            </li>
            <li>
              <strong>Add text, signatures, highlights, or images:</strong> Use the toolbar to insert typed text fields, place PNG/JPG images or logos, draw a handwritten signature, highlight paragraphs, or hide outdated lines with a whiteout box.
            </li>
            <li>
              <strong>Drag and resize elements into alignment:</strong> Click any annotation on the page to drag it cleanly into position, adjust text font size or ink color, and tune element width across single or multi-page files.
            </li>
            <li>
              <strong>Save Edited PDF without watermarks:</strong> Click <em>Save Edited PDF</em> to compile vector objects cleanly with <code>pdf-lib</code> and download immediately—zero account required and zero branding stamps.
            </li>
          </ol>
        </section>

        <section className="space-y-3 text-sm text-[#544939] leading-relaxed">
          <h2 className="text-xl font-bold text-[#1f1b16]">
            What you can do: edit text, add images, sign, highlight, fill forms
          </h2>
          <p>
            Unlike restrictive trial editors that lock saving behind an email signup or stamp oversized trial logos across the center of your page, fixpdf runs an honest, self-contained document editor straight in your browser tab:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>Add &amp; position text overlays:</strong> Type names, dates, invoice numbers, or corrective notes with selectable point sizes and ink colors.</li>
            <li><strong>Insert images &amp; company stamps:</strong> Embed PNG stamps, product thumbnails, or scan seals directly onto any PDF page.</li>
            <li><strong>Hand-draw or place signatures:</strong> Draw a clean autograph right inside your browser to sign agreements without printing paper.</li>
            <li><strong>Highlight &amp; whiteout corrections:</strong> Highlight important contract figures in translucent yellow or cleanly cover outdated text fields before adding corrected text on top.</li>
            <li><strong>Fill non-interactive forms:</strong> Quickly drop answers onto flat university, landlord, or visa PDFs that lack clickable AcroForm boxes.</li>
          </ul>
        </section>

        <section className="space-y-3 text-sm text-[#544939] leading-relaxed">
          <h2 className="text-xl font-bold text-[#1f1b16]">
            Edit a PDF without uploading it: why it&apos;s safer for contracts and ID documents
          </h2>
          <p>
            Conventional web PDF tools upload your entire document to remote cloud buckets just to place a date string or whiteout rectangle. When a file contains passport numbers, tax returns, bank statements, medical forms, or signed non-disclosure agreements, shipping unencrypted bytes across unknown third-party servers creates unnecessary privacy exposure.
          </p>
          <p>
            Every operation inside <strong>fixpdf Edit PDF Online</strong> runs strictly inside your own device sandbox. Once the page loads, you can even switch off Wi-Fi or inspect your browser&apos;s Network tab—zero document payloads are uploaded anywhere.
          </p>
        </section>

        <section className="space-y-3 text-sm text-[#544939] leading-relaxed">
          <h2 className="text-xl font-bold text-[#1f1b16]">
            Use cases: invoices, CVs, school forms, contracts
          </h2>
          <p>
            Freelancers update invoice totals and wire instructions in seconds without reopening bulky accounting suites. Job seekers stamp updated phone numbers onto exported CVs or cover letters cleanly. Parents and students fill scanned school permission slips electronically instead of printing, scribbling, and rescanning, while small teams add signatures and review highlights to contracts before merging multi-file packets together.
          </p>
        </section>

        {/* Frequently Asked Questions */}
        <section className="space-y-4 pt-4 border-t border-[#d8c6a2]">
          <h2 className="text-xl font-bold text-[#1f1b16]">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {EDIT_PDF_FAQS.map((faq) => (
              <div key={faq.question} className="p-4 rounded-xl border border-[#d8c6a2] bg-[#fbf7ef]">
                <h3 className="text-sm font-bold text-[#1f1b16] mb-1">{faq.question}</h3>
                <p className="text-xs sm:text-sm text-[#544939] leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Internal Links */}
        <section className="pt-4 border-t border-[#d8c6a2] flex flex-wrap items-center gap-3 text-xs">
          <span className="font-mono font-bold text-[#6d5f49] uppercase">Related PDF Tools:</span>
          <button
            type="button"
            onClick={() => onSelectToolSlug('pdf-compress')}
            className="px-3.5 py-2 rounded-lg border border-[#cbb68d] hover:border-emerald-700 font-semibold text-[#164e63] cursor-pointer"
          >
            Compress PDF →
          </button>
          <button
            type="button"
            onClick={() => onSelectToolSlug('merge-pdf')}
            className="px-3.5 py-2 rounded-lg border border-[#cbb68d] hover:border-emerald-700 font-semibold text-[#164e63] cursor-pointer"
          >
            Merge PDF →
          </button>
        </section>
      </article>
    </div>
  );
};
