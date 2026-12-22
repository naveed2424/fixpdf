import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import {
  UploadCloud,
  Download,
  Type,
  MousePointerClick,
  Image as ImageIcon,
  Highlighter,
  Square,
  PenTool,
  Trash2,
  RotateCcw,
  Undo2,
  Redo2,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  FileText,
  Bold,
  Italic,
  Eye,
  EyeOff,
  Laptop,
  ScanText,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import {
  openPdfTextSession,
  exportEditedPdfDocument,
  FONT_FAMILY_OPTIONS,
  getEffectiveFontSpec,
  getEffectiveFontSize,
  isRunModified,
  measureTextFitStatus,
  type PdfTextSession,
  type RenderedPdfPageData,
  type ExtractedTextRun,
  type EditorOverlayItem,
  type MappedFontFamily,
  type ExportTextEditResult
} from '../../services/pdfTextEditorEngine';
import { usePdfEditorQuota, PDF_FREE_TIER_LIMITS } from '../../services/pdfQuota';
import { PdfProModal } from '../PdfProModal';

type EditorMode = 'select-text' | 'add-text' | 'highlight' | 'whiteout' | 'signature' | 'image';

interface EditPdfTextToolProps {
  onBack: () => void;
  onSelectToolSlug?: (slug: string) => void;
  embedded?: boolean;
}

async function generateSampleInvoicePdf(): Promise<File> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const page = doc.addPage([612, 792]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const serif = await doc.embedFont(StandardFonts.TimesRoman);

  page.drawRectangle({ x: 0, y: 700, width: 612, height: 92, color: rgb(0.06, 0.14, 0.24) });
  page.drawText('INVOICE #INV-2026-041', { x: 48, y: 742, size: 22, font: bold, color: rgb(1, 1, 1) });
  page.drawText('fixpdf Sample Document — Edit Any Line Below', { x: 48, y: 718, size: 11, font, color: rgb(0.65, 0.85, 0.98) });

  page.drawText('Billed To: Jordan Patel', { x: 48, y: 650, size: 13, font: bold, color: rgb(0.08, 0.11, 0.16) });
  page.drawText('420 Market Street, Suite 300', { x: 48, y: 630, size: 11, font, color: rgb(0.28, 0.34, 0.42) });
  page.drawText('Issue Date: December 22, 2026', { x: 48, y: 604, size: 11, font, color: rgb(0.28, 0.34, 0.42) });
  page.drawText('Due Date: January 15, 2027', { x: 350, y: 604, size: 11, font: bold, color: rgb(0.05, 0.45, 0.32) });

  page.drawRectangle({ x: 48, y: 545, width: 516, height: 28, color: rgb(0.93, 0.95, 0.98) });
  page.drawText('Description', { x: 60, y: 554, size: 10.5, font: bold, color: rgb(0.15, 0.2, 0.28) });
  page.drawText('Amount', { x: 490, y: 554, size: 10.5, font: bold, color: rgb(0.15, 0.2, 0.28) });

  page.drawText('Website Performance Audit & WebP Migration', { x: 60, y: 516, size: 11, font, color: rgb(0.12, 0.16, 0.22) });
  page.drawText('$850.00', { x: 490, y: 516, size: 11, font, color: rgb(0.12, 0.16, 0.22) });

  page.drawText('PDF Workflow Automation Setup', { x: 60, y: 486, size: 11, font, color: rgb(0.12, 0.16, 0.22) });
  page.drawText('$450.00', { x: 490, y: 486, size: 11, font, color: rgb(0.12, 0.16, 0.22) });

  page.drawLine({ start: { x: 48, y: 458 }, end: { x: 564, y: 458 }, thickness: 1, color: rgb(0.82, 0.85, 0.9) });
  page.drawText('Total Due:', { x: 390, y: 432, size: 13, font: bold, color: rgb(0.08, 0.11, 0.16) });
  page.drawText('$1,300.00', { x: 478, y: 432, size: 13, font: bold, color: rgb(0.08, 0.11, 0.16) });

  page.drawText(
    'Note: Click any heading, address, date, or dollar total to edit text directly in place.',
    { x: 48, y: 365, size: 11.5, font: serif, color: rgb(0.22, 0.28, 0.36) }
  );
  page.drawText('All processing executes locally inside browser memory. Zero files uploaded.', {
    x: 48,
    y: 342,
    size: 10,
    font,
    color: rgb(0.4, 0.46, 0.54)
  });

  const bytes = await doc.save();
  const ab = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  return new File([ab], 'fixpdf-sample-invoice.pdf', { type: 'application/pdf' });
}

export const EditPdfTextTool: React.FC<EditPdfTextToolProps> = ({
  onBack,
  onSelectToolSlug,
  embedded = false
}) => {
  const quota = usePdfEditorQuota();

  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadProgress, setLoadProgress] = useState({ done: 0, total: 0 });
  const [pages, setPages] = useState<RenderedPdfPageData[]>([]);
  const sessionRef = useRef<PdfTextSession | null>(null);
  const loadedPagesRef = useRef<Set<number>>(new Set());
  const [totalPdfPages, setTotalPdfPages] = useState(0);
  const [pageLimitCount, setPageLimitCount] = useState(0);
  const [wasTruncated, setWasTruncated] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoadingPage, setIsLoadingPage] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [showGuides, setShowGuides] = useState(true);
  const [mode, setMode] = useState<EditorMode>('select-text');

  // All extracted text runs across all pages + undo/redo snapshots
  const [textRuns, setTextRuns] = useState<ExtractedTextRun[]>([]);
  const [historyPast, setHistoryPast] = useState<ExtractedTextRun[][]>([]);
  const [historyFuture, setHistoryFuture] = useState<ExtractedTextRun[][]>([]);
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const inlineInputRef = useRef<HTMLInputElement | null>(null);

  // Added overlays (new text, images, signatures, highlights, whiteout)
  const [overlays, setOverlays] = useState<EditorOverlayItem[]>([]);
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const pageContainerRef = useRef<HTMLDivElement | null>(null);

  // Signature modal
  const [showDrawSign, setShowDrawSign] = useState(false);
  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [signInkColor, setSignInkColor] = useState('#0f172a');

  // Export & Quota modal state
  const [isExporting, setIsExporting] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [exportReport, setExportReport] = useState<ExportTextEditResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showProModal, setShowProModal] = useState(false);
  const [proModalReason, setProModalReason] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [containerWidthPx, setContainerWidthPx] = useState<number>(720);

  useEffect(() => {
    const el = pageContainerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const update = () => {
      if (el.clientWidth > 40) setContainerWidthPx(el.clientWidth);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [pages.length, currentPage, zoom]);

  useEffect(() => {
    return () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    };
  }, [downloadUrl]);

  useEffect(() => {
    return () => {
      sessionRef.current?.destroy();
      sessionRef.current = null;
    };
  }, []);

  const pushHistorySnapshot = useCallback((snapshot: ExtractedTextRun[]) => {
    setHistoryPast((prev) => [...prev.slice(-24), snapshot]);
    setHistoryFuture([]);
  }, []);

  const updateRun = useCallback(
    (runId: string, patch: Partial<ExtractedTextRun>, recordHistory = true) => {
      setTextRuns((prev) => {
        if (recordHistory) pushHistorySnapshot(prev);
        return prev.map((r) => (r.id === runId ? { ...r, ...patch } : r));
      });
      setDownloadUrl(null);
      setExportReport(null);
    },
    [pushHistorySnapshot]
  );

  const handleUndo = useCallback(() => {
    setHistoryPast((past) => {
      if (past.length === 0) return past;
      const previous = past[past.length - 1];
      setHistoryFuture((fut) => [textRuns, ...fut.slice(0, 24)]);
      setTextRuns(previous);
      setDownloadUrl(null);
      return past.slice(0, -1);
    });
  }, [textRuns]);

  const handleRedo = useCallback(() => {
    setHistoryFuture((fut) => {
      if (fut.length === 0) return fut;
      const next = fut[0];
      setHistoryPast((past) => [...past.slice(-24), textRuns]);
      setTextRuns(next);
      setDownloadUrl(null);
      return fut.slice(1);
    });
  }, [textRuns]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.tagName === 'SELECT';
      if (e.key === 'Escape') {
        setSelectedRunId(null);
        setSelectedOverlayId(null);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !inInput) {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo]);

  const ensurePageLoaded = useCallback(async (pageNum: number, showSpinner = true) => {
    const session = sessionRef.current;
    if (!session || pageNum < 1 || pageNum > session.pageLimit) return;
    if (loadedPagesRef.current.has(pageNum)) return;

    if (showSpinner) setIsLoadingPage(true);
    try {
      const rendered = await session.loadPage(pageNum);
      if (loadedPagesRef.current.has(pageNum)) return;
      loadedPagesRef.current.add(pageNum);
      setPages((prev) =>
        prev.some((p) => p.pageNumber === pageNum)
          ? prev
          : [...prev, rendered].sort((a, b) => a.pageNumber - b.pageNumber)
      );
      setTextRuns((prev) =>
        prev.some((r) => r.pageNumber === pageNum) ? prev : [...prev, ...rendered.textRuns]
      );
    } catch {
      // ignore background prefetch failures
    } finally {
      if (showSpinner) setIsLoadingPage(false);
    }
  }, []);

  // Quietly prefetch next page when idle for snappy Next Page clicks
  useEffect(() => {
    const session = sessionRef.current;
    if (!session || currentPage >= session.pageLimit) return;
    if (loadedPagesRef.current.has(currentPage + 1)) return;
    const t = window.setTimeout(() => {
      ensurePageLoaded(currentPage + 1, false);
    }, 300);
    return () => window.clearTimeout(t);
  }, [currentPage, pages.length, ensurePageLoaded]);

  const handleLoadPdf = async (selectedFile: File) => {
    sessionRef.current?.destroy();
    sessionRef.current = null;
    loadedPagesRef.current.clear();

    setErrorMsg(null);
    setDownloadUrl(null);
    setExportReport(null);
    setOverlays([]);
    setPages([]);
    setTextRuns([]);
    setSelectedRunId(null);
    setSelectedOverlayId(null);
    setHistoryPast([]);
    setHistoryFuture([]);

    const fileCheck = quota.checkFileAgainstFreeTier(selectedFile);
    if (fileCheck.exceeds) {
      setProModalReason(fileCheck.reason);
      setShowProModal(true);
    }

    setFile(selectedFile);
    setIsLoading(true);
    setLoadProgress({ done: 0, total: 1 });
    try {
      const session = await openPdfTextSession(selectedFile, {
        maxPages: PDF_FREE_TIER_LIMITS.maxPagesFree,
        renderScale: 1.45
      });
      sessionRef.current = session;
      setTotalPdfPages(session.totalPdfPages);
      setPageLimitCount(session.pageLimit);
      setWasTruncated(session.truncated);
      setLoadProgress({ done: 1, total: session.pageLimit });

      const firstPage = await session.loadPage(1);
      loadedPagesRef.current.add(1);
      setPages([firstPage]);
      setTextRuns(firstPage.textRuns);
      setCurrentPage(1);
      setMode('select-text');

      if (session.totalPdfPages > PDF_FREE_TIER_LIMITS.maxPagesFree) {
        const pgCheck = quota.checkFileAgainstFreeTier(selectedFile, session.totalPdfPages);
        if (pgCheck.exceeds) {
          setProModalReason(pgCheck.reason);
          setShowProModal(true);
        }
      }
    } catch (err: any) {
      setErrorMsg(
        err?.message ||
          'Could not read this PDF locally. If it is password-protected, unlock it first and try again.'
      );
      setFile(null);
      setPages([]);
      setTextRuns([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTrySample = async () => {
    try {
      const sampleFile = await generateSampleInvoicePdf();
      await handleLoadPdf(sampleFile);
    } catch {
      setErrorMsg('Failed to generate sample PDF in browser.');
    }
  };

  const addOverlay = (kind: 'text' | 'highlight' | 'whiteout') => {
    const id = `ov-${kind}-${Date.now()}`;
    const item: EditorOverlayItem =
      kind === 'text'
        ? {
            id,
            pageNumber: currentPage,
            kind: 'text',
            xPercent: 14,
            yPercent: 18,
            widthPercent: 40,
            heightPercent: 6,
            text: 'New text line',
            fontSize: 14,
            fontFamily: 'sans',
            bold: false,
            italic: false,
            colorHex: '#0f172a'
          }
        : kind === 'highlight'
          ? {
              id,
              pageNumber: currentPage,
              kind: 'highlight',
              xPercent: 14,
              yPercent: 30,
              widthPercent: 46,
              heightPercent: 4,
              colorHex: '#facc15'
            }
          : {
              id,
              pageNumber: currentPage,
              kind: 'whiteout',
              xPercent: 16,
              yPercent: 42,
              widthPercent: 32,
              heightPercent: 5,
              colorHex: '#ffffff'
            };

    setOverlays((prev) => [...prev, item]);
    setSelectedRunId(null);
    setSelectedOverlayId(id);
    setMode(kind === 'text' ? 'add-text' : kind);
    setDownloadUrl(null);
  };

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const imgFile = e.target.files?.[0];
    if (!imgFile) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      if (!dataUrl) return;
      const id = `ov-img-${Date.now()}`;
      setOverlays((prev) => [
        ...prev,
        {
          id,
          pageNumber: currentPage,
          kind: 'image',
          xPercent: 20,
          yPercent: 52,
          widthPercent: 26,
          heightPercent: 11,
          imageDataUrl: dataUrl
        }
      ]);
      setSelectedRunId(null);
      setSelectedOverlayId(id);
      setMode('image');
      setDownloadUrl(null);
    };
    reader.readAsDataURL(imgFile);
    e.target.value = '';
  };

  // Signature pad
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
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = signInkColor;
    ctx.lineTo(((clientX - rect.left) / rect.width) * canvas.width, ((clientY - rect.top) / rect.height) * canvas.height);
    ctx.stroke();
  };

  const commitSignature = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const id = `ov-sig-${Date.now()}`;
    setOverlays((prev) => [
      ...prev,
      {
        id,
        pageNumber: currentPage,
        kind: 'image',
        xPercent: 56,
        yPercent: 76,
        widthPercent: 28,
        heightPercent: 9,
        imageDataUrl: canvas.toDataURL('image/png')
      }
    ]);
    setSelectedRunId(null);
    setSelectedOverlayId(id);
    setShowDrawSign(false);
    setDownloadUrl(null);
  };

  // Dragging overlays
  const handleOverlayMouseDown = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedRunId(null);
    setSelectedOverlayId(id);
    if (!pageContainerRef.current) return;
    const ov = overlays.find((o) => o.id === id);
    if (!ov) return;
    const rect = pageContainerRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    setDraggingId(id);
    setDragOffset({ dx: px - ov.xPercent, dy: py - ov.yPercent });
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (!draggingId || !pageContainerRef.current) return;
    const rect = pageContainerRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100 - dragOffset.dx;
    const py = ((e.clientY - rect.top) / rect.height) * 100 - dragOffset.dy;
    setOverlays((prev) =>
      prev.map((o) =>
        o.id === draggingId
          ? {
              ...o,
              xPercent: Math.max(0, Math.min(98 - o.widthPercent, px)),
              yPercent: Math.max(0, Math.min(98 - o.heightPercent, py))
            }
          : o
      )
    );
  };

  const executeExport = async (bypassQuotaNotice = false) => {
    if (!file) return;
    if (!bypassQuotaNotice && quota.isSoftCapReached) {
      setProModalReason(null);
      setShowProModal(true);
      return;
    }

    setIsExporting(true);
    setErrorMsg(null);
    try {
      const result = await exportEditedPdfDocument(file, textRuns, overlays);
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
      const url = URL.createObjectURL(result.blob);
      setDownloadUrl(url);
      setExportReport(result);
      quota.recordExport();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to export edited PDF in browser RAM.');
    } finally {
      setIsExporting(false);
    }
  };

  const activePage = pages.find((p) => p.pageNumber === currentPage) || null;
  const pageRuns = useMemo(
    () => textRuns.filter((r) => r.pageNumber === currentPage),
    [textRuns, currentPage]
  );
  const pageOverlays = useMemo(
    () => overlays.filter((o) => o.pageNumber === currentPage),
    [overlays, currentPage]
  );
  const selectedRun = useMemo(
    () => textRuns.find((r) => r.id === selectedRunId) || null,
    [textRuns, selectedRunId]
  );
  const selectedOverlay = useMemo(
    () => overlays.find((o) => o.id === selectedOverlayId) || null,
    [overlays, selectedOverlayId]
  );

  const selectedRunFit = useMemo(
    () => (selectedRun ? measureTextFitStatus(selectedRun) : null),
    [selectedRun]
  );

  const modifiedRunsCount = useMemo(() => textRuns.filter(isRunModified).length, [textRuns]);
  const totalChanges = modifiedRunsCount + overlays.length;

  useEffect(() => {
    if (selectedRunId && inlineInputRef.current) {
      inlineInputRef.current.focus();
    }
  }, [selectedRunId]);

  const wrapperClass = embedded
    ? 'space-y-5'
    : 'max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 font-sans text-[#1f1b16]';

  return (
    <div className={wrapperClass}>
      {!embedded && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d6c29d] bg-[#f6efe2] text-xs font-mono text-[#2a241b] hover:border-emerald-700 hover:bg-[#fbf7ef] cursor-pointer shadow-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-emerald-700" />
            <span>Back to All Tools</span>
          </button>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-[#d6c29d] bg-[#f6efe2] text-[11px] font-mono text-emerald-800 shadow-sm">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>0 Bytes Uploaded · Browser-Local PDF Text Engine</span>
          </span>
        </div>
      )}

      {/* Compact Free Tier Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl border border-[#dccba8] bg-[#f6efe2] text-xs shadow-sm">
        <div className="flex flex-wrap items-center gap-3 text-[#3d3428]">
          <span className="inline-flex items-center gap-1.5 font-mono text-emerald-800 font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Zero Upload · Zero Watermark · No Sign-Up</span>
          </span>
          <span className="text-[#c8b288] hidden sm:inline">|</span>
          <span className="font-mono text-[11px] text-[#5c4f3d] tabular-nums">
            Free tier: {quota.tasksUsedThisHour}/{quota.maxTasksPerHour} exports this hour (resets in ~{quota.minutesUntilReset}m) · {PDF_FREE_TIER_LIMITS.maxPagesFree} pages / {PDF_FREE_TIER_LIMITS.maxFileSizeMbFree} MB guide
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setProModalReason(null);
            setShowProModal(true);
          }}
          className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-[#164e63] hover:text-[#0e394a] cursor-pointer"
        >
          <Laptop className="w-3.5 h-3.5" />
          <span>Desktop App (Coming Soon)</span>
        </button>
      </div>

      {/* Main Editor Workspace — Warm Champagne Surface */}
      <section
        data-adsense-exclude="true"
        className="rounded-2xl border border-[#dccba8] bg-[#f6efe2] text-[#1f1b16] p-4 sm:p-6 shadow-2xl shadow-black/35 space-y-4"
      >
        {!file ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingFile(true);
            }}
            onDragLeave={() => setIsDraggingFile(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDraggingFile(false);
              const f = e.dataTransfer.files?.[0];
              if (f && (f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'))) {
                handleLoadPdf(f);
              }
            }}
            className={`p-8 sm:p-12 text-center rounded-2xl border-2 border-dashed transition-colors ${
              isDraggingFile
                ? 'border-emerald-700 bg-[#e4f0e8]'
                : 'border-[#c8b082] bg-[#fbf7ef] hover:border-emerald-700/70 hover:bg-[#f4ebda]'
            }`}
          >
            <UploadCloud className="w-11 h-11 text-[#9a7228] mx-auto mb-3" />
            <h2 className="text-lg sm:text-xl font-bold text-[#1f1b16] mb-1.5">
              Drop a PDF to Edit Existing Text Directly in Your Browser
            </h2>
            <p className="text-xs sm:text-sm text-[#544939] max-w-xl mx-auto mb-5 leading-relaxed">
              Click any detected line to replace text in place with auto-matched font family, size, ink color, and seamless background masking. Nothing leaves your device RAM.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <label className="px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs inline-flex items-center gap-2 cursor-pointer shadow-sm transition-colors">
                <FileText className="w-4 h-4" />
                <span>Choose PDF File</span>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleLoadPdf(f);
                    e.target.value = '';
                  }}
                />
              </label>
              <button
                type="button"
                onClick={handleTrySample}
                className="px-5 py-3 rounded-xl border border-[#1e5f74]/35 bg-[#e6f0f3] hover:bg-[#d7e7ec] text-[#134252] font-semibold text-xs inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>Try Sample Invoice PDF</span>
              </button>
            </div>
            <p className="text-[11px] font-mono text-[#6d5f49] mt-4">
              Digital/vector PDFs support direct in-place text edits · Scanned image PDFs route cleanly to OCR
            </p>
          </div>
        ) : isLoading ? (
          <div className="p-12 text-center space-y-3 rounded-2xl bg-[#fbf7ef] border border-[#d8c6a2]">
            <RefreshCw className="w-7 h-7 text-emerald-700 animate-spin mx-auto" />
            <div className="text-sm font-semibold text-[#1f1b16]">
              Extracting text lines, fonts &amp; colors locally...
            </div>
            <div className="text-xs font-mono text-[#5f5240] tabular-nums">
              Page {loadProgress.done} of {loadProgress.total || '?'} · Browser RAM only
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Primary Toolbar */}
            <div className="flex flex-wrap items-center gap-1.5 p-2.5 rounded-xl border border-[#d8c6a2] bg-[#efe5d2]">
              <button
                type="button"
                onClick={() => {
                  setMode('select-text');
                  setSelectedOverlayId(null);
                }}
                className={`px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  mode === 'select-text'
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'bg-white border border-[#cbb68d] text-[#2a241b] hover:bg-[#f7f0e2] hover:border-[#9e8352]'
                }`}
              >
                <MousePointerClick className="w-3.5 h-3.5" />
                <span>Edit Text</span>
              </button>

              <button
                type="button"
                onClick={() => addOverlay('text')}
                className="px-3 py-2 rounded-lg bg-white border border-[#cbb68d] hover:bg-[#f7f0e2] hover:border-[#9e8352] text-[#2a241b] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Type className="w-3.5 h-3.5 text-sky-700" />
                <span>Add Text</span>
              </button>

              <button
                type="button"
                onClick={() => addOverlay('highlight')}
                className="px-3 py-2 rounded-lg bg-white border border-[#cbb68d] hover:bg-[#f7f0e2] hover:border-[#9e8352] text-[#2a241b] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Highlighter className="w-3.5 h-3.5 text-amber-600" />
                <span>Highlight</span>
              </button>

              <button
                type="button"
                onClick={() => addOverlay('whiteout')}
                className="px-3 py-2 rounded-lg bg-white border border-[#cbb68d] hover:bg-[#f7f0e2] hover:border-[#9e8352] text-[#2a241b] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 text-[#5a4e3d]" />
                <span>Whiteout</span>
              </button>

              <button
                type="button"
                onClick={() => setShowDrawSign(true)}
                className="px-3 py-2 rounded-lg bg-white border border-[#cbb68d] hover:bg-[#f7f0e2] hover:border-[#9e8352] text-[#2a241b] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <PenTool className="w-3.5 h-3.5 text-sky-700" />
                <span>Sign</span>
              </button>

              <label className="px-3 py-2 rounded-lg bg-white border border-[#cbb68d] hover:bg-[#f7f0e2] hover:border-[#9e8352] text-[#2a241b] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <ImageIcon className="w-3.5 h-3.5 text-emerald-700" />
                <span>Image</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={handleUploadImage}
                />
              </label>

              <div className="h-5 w-px bg-[#d2be98] mx-1 hidden sm:block" />

              <button
                type="button"
                onClick={handleUndo}
                disabled={historyPast.length === 0}
                title="Undo text edit (Ctrl+Z)"
                className="p-2 rounded-lg border border-[#cbb68d] bg-white text-[#3d3428] disabled:opacity-35 hover:border-[#9e8352] cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={historyFuture.length === 0}
                title="Redo text edit (Ctrl+Shift+Z)"
                className="p-2 rounded-lg border border-[#cbb68d] bg-white text-[#3d3428] disabled:opacity-35 hover:border-[#9e8352] cursor-pointer"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setShowGuides((g) => !g)}
                className="px-2.5 py-2 rounded-lg border border-[#cbb68d] bg-white text-[11px] font-mono text-[#3d3428] inline-flex items-center gap-1 cursor-pointer hover:border-[#9e8352]"
              >
                {showGuides ? <Eye className="w-3.5 h-3.5 text-sky-700" /> : <EyeOff className="w-3.5 h-3.5 text-[#8a7b63]" />}
                <span className="hidden md:inline">Text Boxes</span>
              </button>

              <div className="ml-auto flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sessionRef.current?.destroy();
                    sessionRef.current = null;
                    loadedPagesRef.current.clear();
                    setFile(null);
                    setPages([]);
                    setTextRuns([]);
                    setOverlays([]);
                    setSelectedRunId(null);
                    setSelectedOverlayId(null);
                    setDownloadUrl(null);
                    setExportReport(null);
                  }}
                  className="px-2.5 py-2 rounded-lg border border-[#cbb68d] bg-[#f6efe2] text-[11px] font-mono text-[#5c4f3d] hover:text-[#1f1b16] hover:bg-white cursor-pointer"
                >
                  New PDF
                </button>
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => executeExport(false)}
                  className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {isExporting
                      ? 'Exporting...'
                      : totalChanges > 0
                        ? `Apply & Export (${totalChanges})`
                        : 'Export PDF'}
                  </span>
                </button>
              </div>
            </div>

            {/* Scanned / Image-Only Page Honest Notice */}
            {activePage?.isLikelyScanned && (
              <div className="p-3.5 rounded-xl border border-[#d4a74b] bg-[#fff5d9] flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-start gap-2.5 text-[#5b3f08] max-w-2xl">
                  <ScanText className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#4a3104]">Scanned or Image-Only Page Detected:</strong>{' '}
                    Page {currentPage} contains fewer than 8 selectable characters, so existing text pixels cannot be edited directly. Use <strong>Whiteout + Add Text</strong> to cover lines visually, or extract text first with OCR.
                  </div>
                </div>
                {onSelectToolSlug && (
                  <button
                    type="button"
                    onClick={() => onSelectToolSlug('ocr-extract-text')}
                    className="px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs cursor-pointer shrink-0 shadow-sm"
                  >
                    Open OCR Tool →
                  </button>
                )}
              </div>
            )}

            {wasTruncated && (
              <div className="p-3 rounded-xl border border-[#9ab8cf] bg-[#e8f1f7] text-xs text-[#1c3d57]">
                Loaded the first {PDF_FREE_TIER_LIMITS.maxPagesFree} pages of {totalPdfPages} to protect browser memory.
              </div>
            )}

            {/* Selected In-Place Text Inspector */}
            {selectedRun && (
              <div className="p-3.5 rounded-xl border border-emerald-700/45 bg-[#fbf7ef] space-y-3 text-xs shadow-sm">
                <div className="flex flex-wrap items-center gap-2.5">
                  <label className="text-[11px] font-mono uppercase text-emerald-800 font-bold shrink-0">
                    Edit Line
                  </label>
                  <input
                    ref={inlineInputRef}
                    type="text"
                    value={selectedRun.text}
                    onChange={(e) => updateRun(selectedRun.id, { text: e.target.value, deleted: false }, false)}
                    onFocus={() => pushHistorySnapshot(textRuns)}
                    className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-[#cbb68d] bg-white text-[#1f1b16] focus:outline-none focus:border-emerald-700"
                    placeholder="Type replacement text..."
                  />
                  {selectedRunFit && selectedRunFit.status === 'overflow' && (
                    <button
                      type="button"
                      onClick={() =>
                        updateRun(selectedRun.id, { overrideFontSize: selectedRunFit.suggestedFontSizePt })
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-amber-100 border border-amber-500/70 text-amber-900 hover:bg-amber-200 font-semibold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Overflow · Fit {selectedRunFit.suggestedFontSizePt}pt</span>
                    </button>
                  )}
                  {selectedRunFit && selectedRunFit.status === 'shrunk' && (
                    <span className="text-[11px] font-mono text-[#164e63]">
                      Auto-fit → {selectedRunFit.suggestedFontSizePt}pt on export
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-[#5f5240]">Font:</span>
                    <select
                      aria-label="Font family override"
                      value={selectedRun.overrideFamily ?? 'auto'}
                      onChange={(e) => {
                        const v = e.target.value;
                        updateRun(selectedRun.id, {
                          overrideFamily: v === 'auto' ? null : (v as MappedFontFamily)
                        });
                      }}
                      className="px-2 py-1 rounded-lg border border-[#cbb68d] bg-white text-[#1f1b16] text-xs"
                    >
                      <option value="auto">Auto ({selectedRun.matchedFont.label})</option>
                      {FONT_FAMILY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const curr = selectedRun.overrideBold ?? selectedRun.matchedFont.bold;
                      updateRun(selectedRun.id, { overrideBold: !curr });
                    }}
                    title="Toggle bold"
                    className={`p-1.5 rounded-lg border cursor-pointer ${
                      (selectedRun.overrideBold ?? selectedRun.matchedFont.bold)
                        ? 'border-emerald-700 bg-emerald-700/15 text-emerald-900'
                        : 'border-[#cbb68d] bg-white text-[#3d3428]'
                    }`}
                  >
                    <Bold className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const curr = selectedRun.overrideItalic ?? selectedRun.matchedFont.italic;
                      updateRun(selectedRun.id, { overrideItalic: !curr });
                    }}
                    title="Toggle italic"
                    className={`p-1.5 rounded-lg border cursor-pointer ${
                      (selectedRun.overrideItalic ?? selectedRun.matchedFont.italic)
                        ? 'border-emerald-700 bg-emerald-700/15 text-emerald-900'
                        : 'border-[#cbb68d] bg-white text-[#3d3428]'
                    }`}
                  >
                    <Italic className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-center gap-1">
                    <span className="text-[11px] text-[#5f5240]">Size:</span>
                    <input
                      type="number"
                      min={5}
                      max={96}
                      step={0.5}
                      value={Number(getEffectiveFontSize(selectedRun).toFixed(1))}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (Number.isFinite(val) && val >= 4) {
                          updateRun(selectedRun.id, { overrideFontSize: val });
                        }
                      }}
                      className="w-16 px-2 py-1 rounded-lg border border-[#cbb68d] bg-white text-[#1f1b16] text-xs tabular-nums"
                    />
                  </div>

                  <label className="inline-flex items-center gap-1 text-[11px] text-[#5f5240] cursor-pointer">
                    <span>Ink</span>
                    <input
                      type="color"
                      value={selectedRun.colorHex}
                      onChange={(e) => updateRun(selectedRun.id, { colorHex: e.target.value }, false)}
                      className="w-6 h-6 rounded cursor-pointer border border-[#cbb68d] bg-white"
                    />
                  </label>

                  <label className="inline-flex items-center gap-1 text-[11px] text-[#5f5240] cursor-pointer">
                    <span>Cover</span>
                    <input
                      type="color"
                      value={selectedRun.backgroundColorHex}
                      onChange={(e) =>
                        updateRun(selectedRun.id, { backgroundColorHex: e.target.value }, false)
                      }
                      className="w-6 h-6 rounded cursor-pointer border border-[#cbb68d] bg-white"
                    />
                  </label>

                  <label className="inline-flex items-center gap-1.5 text-[11px] text-[#3d3428] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedRun.autoFitWidth}
                      onChange={(e) => updateRun(selectedRun.id, { autoFitWidth: e.target.checked })}
                      className="accent-emerald-700"
                    />
                    <span>Auto-fit width</span>
                  </label>

                  <div className="flex items-center gap-0.5 ml-1">
                    <span className="text-[10px] text-[#6d5f49] mr-1">Nudge:</span>
                    <button
                      type="button"
                      onClick={() => updateRun(selectedRun.id, { offsetXPt: selectedRun.offsetXPt - 1 })}
                      className="p-1 rounded border border-[#cbb68d] bg-white text-[#3d3428] hover:border-[#8f7443] cursor-pointer"
                      title="Move left 1pt"
                    >
                      <ArrowLeft className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateRun(selectedRun.id, { offsetYPt: selectedRun.offsetYPt + 1 })}
                      className="p-1 rounded border border-[#cbb68d] bg-white text-[#3d3428] hover:border-[#8f7443] cursor-pointer"
                      title="Move up 1pt"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateRun(selectedRun.id, { offsetYPt: selectedRun.offsetYPt - 1 })}
                      className="p-1 rounded border border-[#cbb68d] bg-white text-[#3d3428] hover:border-[#8f7443] cursor-pointer"
                      title="Move down 1pt"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateRun(selectedRun.id, { offsetXPt: selectedRun.offsetXPt + 1 })}
                      className="p-1 rounded border border-[#cbb68d] bg-white text-[#3d3428] hover:border-[#8f7443] cursor-pointer"
                      title="Move right 1pt"
                    >
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="ml-auto flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        updateRun(selectedRun.id, {
                          text: selectedRun.originalText,
                          overrideFamily: null,
                          overrideBold: null,
                          overrideItalic: null,
                          overrideFontSize: null,
                          colorHex: selectedRun.originalColorHex,
                          offsetXPt: 0,
                          offsetYPt: 0,
                          deleted: false
                        })
                      }
                      className="px-2.5 py-1 rounded-lg border border-[#cbb68d] bg-white text-[#3d3428] hover:text-[#1f1b16] hover:bg-[#f2e8d5] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateRun(selectedRun.id, { deleted: !selectedRun.deleted })}
                      className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 hover:bg-rose-200 inline-flex items-center gap-1 cursor-pointer font-semibold"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>{selectedRun.deleted ? 'Restore' : 'Delete Line'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Selected Overlay Properties */}
            {selectedOverlay && (
              <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl border border-[#8eb0c7] bg-[#fbf7ef] text-xs shadow-sm">
                {selectedOverlay.kind === 'text' && (
                  <>
                    <span className="text-[11px] font-mono uppercase text-[#164e63] font-bold">New Text</span>
                    <input
                      type="text"
                      value={selectedOverlay.text || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setOverlays((prev) => prev.map((o) => (o.id === selectedOverlay.id ? { ...o, text: val } : o)));
                      }}
                      className="px-2.5 py-1 rounded-lg border border-[#cbb68d] bg-white text-[#1f1b16] min-w-[180px]"
                    />
                    <input
                      type="number"
                      min={6}
                      max={72}
                      value={selectedOverlay.fontSize || 14}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 14;
                        setOverlays((prev) =>
                          prev.map((o) => (o.id === selectedOverlay.id ? { ...o, fontSize: val } : o))
                        );
                      }}
                      className="w-16 px-2 py-1 rounded-lg border border-[#cbb68d] bg-white text-[#1f1b16]"
                    />
                    <input
                      type="color"
                      value={selectedOverlay.colorHex || '#0f172a'}
                      onChange={(e) => {
                        const val = e.target.value;
                        setOverlays((prev) =>
                          prev.map((o) => (o.id === selectedOverlay.id ? { ...o, colorHex: val } : o))
                        );
                      }}
                      className="w-6 h-6 rounded cursor-pointer border border-[#cbb68d] bg-white"
                    />
                  </>
                )}
                <label className="inline-flex items-center gap-1.5 text-[#5f5240]">
                  <span>Width</span>
                  <input
                    type="range"
                    min={6}
                    max={88}
                    value={Math.round(selectedOverlay.widthPercent)}
                    onChange={(e) => {
                      const w = Number(e.target.value);
                      setOverlays((prev) =>
                        prev.map((o) => (o.id === selectedOverlay.id ? { ...o, widthPercent: w } : o))
                      );
                    }}
                    className="accent-emerald-700"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setOverlays((prev) => prev.filter((o) => o.id !== selectedOverlay.id));
                    setSelectedOverlayId(null);
                  }}
                  className="ml-auto px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 hover:bg-rose-200 font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Remove</span>
                </button>
              </div>
            )}

            {/* Download & Export Verification Banner */}
            {downloadUrl && exportReport && (
              <div className="p-4 rounded-xl border border-[#6eb08d] bg-[#e5f3ec] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-[#124229] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>
                      <strong>Compiled in browser RAM:</strong> {exportReport.editedRunsCount} text line(s) edited,{' '}
                      {exportReport.deletedRunsCount} deleted, {exportReport.addedOverlaysCount} overlay(s) added ·{' '}
                      {(exportReport.byteSize / 1024).toFixed(1)} KB · Zero watermark.
                    </span>
                  </div>
                  <a
                    href={downloadUrl}
                    download={file.name.replace(/\.pdf$/i, '') + '-text-edited-fixpdf.pdf'}
                    className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Edited PDF</span>
                  </a>
                </div>
                {exportReport.overflowWarnings.length > 0 && (
                  <div className="text-[11px] font-mono text-amber-800 space-y-0.5 pl-6">
                    {exportReport.overflowWarnings.slice(0, 4).map((w, i) => (
                      <div key={i}>• {w}</div>
                    ))}
                  </div>
                )}
                {exportReport.nonWinAnsiCharacters > 0 && (
                  <div className="text-[11px] font-mono text-amber-800 pl-6">
                    • Note: {exportReport.nonWinAnsiCharacters} non-Latin character(s) were replaced with &ldquo;?&rdquo; because standard PDF built-in fonts only cover Latin/WinAnsi glyphs.
                  </div>
                )}
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-xl border border-[#dc9898] bg-[#fdecec] text-xs text-[#7a1f1f]">
                {errorMsg}
              </div>
            )}

            {/* Page Controls & Zoom */}
            {activePage && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#544939]">
                  <span className="tabular-nums">
                    Page {currentPage} of {pageLimitCount || pages.length} ·{' '}
                    {isLoadingPage ? 'Loading page...' : `${pageRuns.length} editable text run(s) detected`}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
                      className="p-1.5 rounded-lg border border-[#cbb68d] bg-white text-[#2a241b] hover:border-[#8f7443] cursor-pointer"
                      aria-label="Zoom out"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-12 text-center tabular-nums">{Math.round(zoom * 100)}%</span>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.min(2, Number((z + 0.15).toFixed(2))))}
                      className="p-1.5 rounded-lg border border-[#cbb68d] bg-white text-[#2a241b] hover:border-[#8f7443] cursor-pointer"
                      aria-label="Zoom in"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                    <div className="h-4 w-px bg-[#d2be98] mx-1" />
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={async () => {
                        const next = Math.max(1, currentPage - 1);
                        setSelectedRunId(null);
                        await ensurePageLoaded(next, true);
                        setCurrentPage(next);
                      }}
                      className="p-1.5 rounded-lg border border-[#cbb68d] bg-white text-[#2a241b] disabled:opacity-35 hover:border-[#8f7443] cursor-pointer"
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={currentPage >= (pageLimitCount || pages.length)}
                      onClick={async () => {
                        const next = Math.min(pageLimitCount || pages.length, currentPage + 1);
                        setSelectedRunId(null);
                        await ensurePageLoaded(next, true);
                        setCurrentPage(next);
                      }}
                      className="p-1.5 rounded-lg border border-[#cbb68d] bg-white text-[#2a241b] disabled:opacity-35 hover:border-[#8f7443] cursor-pointer"
                      aria-label="Next page"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Scrollable Canvas Stage — Warm Deeper Champagne Surround */}
                <div className="overflow-auto rounded-xl border border-[#d2be98] bg-[#e7d9be] p-3 sm:p-5 max-h-[760px]">
                  <div
                    ref={pageContainerRef}
                    onMouseMove={handleCanvasMouseMove}
                    onMouseUp={() => setDraggingId(null)}
                    onMouseLeave={() => setDraggingId(null)}
                    onClick={() => {
                      setSelectedRunId(null);
                      setSelectedOverlayId(null);
                    }}
                    style={{ width: `${Math.round(zoom * 100)}%`, maxWidth: zoom === 1 ? '820px' : 'none' }}
                    className="relative mx-auto bg-white shadow-xl select-none ring-1 ring-[#c8b288]/70"
                  >
                    <img
                      src={activePage.dataUrl}
                      alt={`PDF page ${currentPage} preview`}
                      className="w-full h-auto block pointer-events-none"
                    />

                    {/* Clickable In-Place Extracted Text Runs */}
                    {pageRuns.map((run) => {
                      const modified = isRunModified(run);
                      const isSelected = run.id === selectedRunId;
                      const spec = getEffectiveFontSpec(run);
                      const drawPt = getEffectiveFontSize(run);
                      const fit = modified ? measureTextFitStatus(run) : null;
                      const renderedScale = activePage.pdfWidthPt > 0 ? containerWidthPx / activePage.pdfWidthPt : 1;

                      return (
                        <div
                          key={run.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            setMode('select-text');
                            setSelectedOverlayId(null);
                            setSelectedRunId(run.id);
                          }}
                          style={{
                            left: `${run.leftPercent}%`,
                            top: `${run.topPercent}%`,
                            minWidth: `${run.widthPercent}%`,
                            height: `${run.heightPercent}%`,
                            transform:
                              Math.abs(run.pdfAngleDeg) > 0.25
                                ? `rotate(${-run.pdfAngleDeg}deg)`
                                : undefined,
                            transformOrigin: 'left bottom',
                            backgroundColor: modified ? run.backgroundColorHex : 'transparent'
                          }}
                          className={`absolute flex items-center cursor-text transition-colors ${
                            isSelected
                              ? 'z-30 ring-2 ring-emerald-500 shadow-lg'
                              : modified
                                ? 'z-20 ring-1 ring-emerald-500/70'
                                : showGuides && mode === 'select-text'
                                  ? 'z-10 hover:bg-sky-500/15 hover:ring-1 hover:ring-sky-500/70 ring-1 ring-sky-400/25'
                                  : 'z-10 hover:bg-sky-500/10'
                          }`}
                          title={
                            modified
                              ? `Edited (${spec.label}) — click to adjust`
                              : `Click to edit "${run.originalText.slice(0, 32)}"`
                          }
                        >
                          {modified && !run.deleted && (
                            <span
                              style={{
                                fontFamily: spec.cssFamily,
                                fontWeight: spec.bold ? 700 : 400,
                                fontStyle: spec.italic ? 'italic' : 'normal',
                                color: run.colorHex,
                                fontSize: `${Math.max(6, drawPt * renderedScale)}px`,
                                lineHeight: 1,
                                whiteSpace: 'nowrap'
                              }}
                              className={fit?.status === 'overflow' ? 'underline decoration-wavy decoration-amber-500' : ''}
                            >
                              {run.text}
                            </span>
                          )}
                          {run.deleted && (
                            <span className="w-full h-full block opacity-95" style={{ backgroundColor: run.backgroundColorHex }} />
                          )}
                        </div>
                      );
                    })}

                    {/* User-Added Overlay Items */}
                    {pageOverlays.map((ov) => (
                      <div
                        key={ov.id}
                        onMouseDown={(e) => handleOverlayMouseDown(ov.id, e)}
                        style={{
                          left: `${ov.xPercent}%`,
                          top: `${ov.yPercent}%`,
                          width: `${ov.widthPercent}%`,
                          height: `${ov.heightPercent}%`
                        }}
                        className={`absolute z-40 cursor-move flex items-center px-1 ${
                          selectedOverlayId === ov.id ? 'ring-2 ring-sky-500 shadow-lg' : 'ring-1 ring-sky-400/50'
                        } ${
                          ov.kind === 'highlight'
                            ? 'bg-yellow-300/40'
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
                              fontSize: `${Math.max(10, (ov.fontSize || 14) * 0.9)}px`
                            }}
                          >
                            {ov.text}
                          </span>
                        )}
                        {ov.kind === 'image' && ov.imageDataUrl && (
                          <img
                            src={ov.imageDataUrl}
                            alt="Added PDF graphic"
                            className="w-full h-full object-contain pointer-events-none"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Lightweight Page Jump Pills (lazy-loads pages on demand) */}
                {(pageLimitCount || pages.length) > 1 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {Array.from({ length: Math.min(pageLimitCount || pages.length, 30) }, (_, i) => i + 1).map(
                      (pageNum) => (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={async () => {
                            setSelectedRunId(null);
                            await ensurePageLoaded(pageNum, true);
                            setCurrentPage(pageNum);
                          }}
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono cursor-pointer transition-colors ${
                            pageNum === currentPage
                              ? 'border-emerald-700 bg-emerald-700 text-white font-bold'
                              : loadedPagesRef.current.has(pageNum)
                                ? 'border-[#cbb68d] bg-white text-[#2a241b] hover:border-emerald-700'
                                : 'border-[#d8c6a2] bg-[#efe5d2] text-[#6d5f49] hover:text-[#1f1b16] hover:bg-white'
                          }`}
                        >
                          {pageNum}
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Honest Limits Disclosure + Desktop App (Coming Soon) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#d8be89] bg-[#f9f0de] p-5 space-y-2 text-xs text-[#3d3324] leading-relaxed shadow-sm">
          <div className="flex items-center gap-2 font-bold text-[#7d4e08]">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Honest Disclosures &amp; Technical Limits</span>
          </div>
          <p>
            <strong>Font matching is approximate:</strong> Standard built-in PDF fonts (Helvetica, Times, Courier) substitute for proprietary embedded fonts. Use the inline font picker, bold/italic toggles, and nudge controls to fine-tune alignment.
          </p>
          <p>
            <strong>Scanned PDFs &amp; non-Latin scripts:</strong> Image-only scans have no embedded text layer—route them to OCR Extract Text or cover lines with Whiteout + Add Text. Built-in export fonts cover Latin/WinAnsi glyphs; CJK/Arabic inline edits show an honest notice instead of corrupting output.
          </p>
        </div>

        <div className="rounded-2xl border border-[#ccb994] bg-[#f2eada] p-5 space-y-2.5 text-xs text-[#3d3324] leading-relaxed shadow-sm">
          <div className="flex items-center gap-2 font-bold text-[#164e63]">
            <Laptop className="w-4 h-4 shrink-0" />
            <span>Offline Desktop App (Coming Soon)</span>
          </div>
          <p>
            Need unlimited batch editing for HR packets, tax forms, or air-gapped legal workstations? Our upcoming native Windows, macOS, and Linux edition runs <strong>100% offline with zero network required</strong>, custom local font embedding, and full batch queues.
          </p>
          <button
            type="button"
            onClick={() => {
              setProModalReason(null);
              setShowProModal(true);
            }}
            className="text-[#164e63] hover:text-[#0d3544] font-semibold underline cursor-pointer"
          >
            Compare Free Browser vs. Desktop Roadmap →
          </button>
        </div>
      </div>

      {/* Draw Signature Modal */}
      {showDrawSign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="w-full max-w-md rounded-2xl border border-[#d4bf96] bg-[#faf4e8] text-[#1f1b16] p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#1f1b16]">Draw Signature</h3>
              <input
                type="color"
                value={signInkColor}
                onChange={(e) => setSignInkColor(e.target.value)}
                className="w-7 h-7 rounded cursor-pointer border border-[#cbb68d] bg-white"
                aria-label="Signature ink color"
              />
            </div>
            <div className="rounded-xl bg-white p-2 border border-[#cbb68d]">
              <canvas
                ref={drawCanvasRef}
                width={420}
                height={150}
                onMouseDown={startDrawSign}
                onMouseMove={moveDrawSign}
                onMouseUp={() => setIsDrawing(false)}
                onMouseLeave={() => setIsDrawing(false)}
                onTouchStart={startDrawSign}
                onTouchMove={moveDrawSign}
                onTouchEnd={() => setIsDrawing(false)}
                className="w-full h-36 cursor-crosshair touch-none"
              />
            </div>
            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  const ctx = drawCanvasRef.current?.getContext('2d');
                  if (ctx && drawCanvasRef.current) {
                    ctx.clearRect(0, 0, drawCanvasRef.current.width, drawCanvasRef.current.height);
                  }
                }}
                className="text-[#5f5240] hover:text-[#1f1b16] cursor-pointer"
              >
                Clear
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowDrawSign(false)}
                  className="px-3.5 py-2 rounded-lg text-[#5f5240] hover:text-[#1f1b16] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={commitSignature}
                  className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer shadow-sm"
                >
                  Place Signature
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Soft Quota / Pro & Desktop Modal */}
      <PdfProModal
        isOpen={showProModal}
        onClose={() => setShowProModal(false)}
        onContinueFree={quota.isSoftCapReached ? () => executeExport(true) : undefined}
        tasksUsedThisHour={quota.tasksUsedThisHour}
        minutesUntilReset={quota.minutesUntilReset}
        triggerReason={proModalReason}
      />
    </div>
  );
};
