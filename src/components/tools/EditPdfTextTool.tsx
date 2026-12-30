import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import {
  UploadCloud,
  Download,
  Type,
  Link2,
  CheckSquare,
  Image as ImageIcon,
  PenTool,
  Eraser,
  Highlighter,
  Shapes,
  Undo2,
  Redo2,
  Trash2,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Plus,
  Minus,
  Check,
  X,
  Circle,
  Square,
  Slash,
  Underline,
  Strikethrough,
  ChevronDown,
  ChevronRight,
  Bold,
  Italic,
  Eye,
  EyeOff,
  FilePlus2,
  FileText,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  ScanText,
  Sparkles,
  ShieldCheck,
  ArrowLeft,
  Laptop,
  LayoutGrid,
  Move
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
  type EditorOverlayKind,
  type EditorPageDescriptor,
  type MappedFontFamily,
  type ExportTextEditResult
} from '../../services/pdfTextEditorEngine';
import { usePdfEditorQuota, PDF_FREE_TIER_LIMITS } from '../../services/pdfQuota';
import { PdfProModal } from '../PdfProModal';

type ActiveTool =
  | 'text'
  | 'link'
  | 'check'
  | 'cross'
  | 'dot'
  | 'whiteout'
  | 'highlight'
  | 'underline'
  | 'strikethrough'
  | 'rect'
  | 'circle'
  | 'line';

type DropdownMenu = 'forms' | 'annotate' | 'shapes' | 'images' | 'sign' | null;

interface HistorySnapshot {
  textRuns: ExtractedTextRun[];
  overlays: EditorOverlayItem[];
  pageOps: EditorPageDescriptor[];
}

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

  page.drawRectangle({ x: 0, y: 700, width: 612, height: 92, color: rgb(0.06, 0.24, 0.18) });
  page.drawText('INVOICE #INV-2026-041', { x: 48, y: 742, size: 22, font: bold, color: rgb(1, 1, 1) });
  page.drawText('fixpdf Sample Document — Click Any Line to Edit Directly', {
    x: 48,
    y: 718,
    size: 11,
    font,
    color: rgb(0.75, 0.94, 0.85)
  });

  page.drawText('Billed To: Jordan Patel', { x: 48, y: 650, size: 13, font: bold, color: rgb(0.08, 0.11, 0.16) });
  page.drawText('420 Market Street, Suite 300', { x: 48, y: 630, size: 11, font, color: rgb(0.28, 0.34, 0.42) });
  page.drawText('Issue Date: December 30, 2026', { x: 48, y: 604, size: 11, font, color: rgb(0.28, 0.34, 0.42) });
  page.drawText('Due Date: January 15, 2027', { x: 350, y: 604, size: 11, font: bold, color: rgb(0.06, 0.35, 0.24) });

  page.drawRectangle({ x: 48, y: 545, width: 516, height: 28, color: rgb(0.93, 0.96, 0.94) });
  page.drawText('Description', { x: 60, y: 554, size: 10.5, font: bold, color: rgb(0.15, 0.2, 0.28) });
  page.drawText('Amount', { x: 490, y: 554, size: 10.5, font: bold, color: rgb(0.15, 0.2, 0.28) });

  page.drawText('Website Performance Audit & WebP Migration', { x: 60, y: 516, size: 11, font, color: rgb(0.12, 0.16, 0.22) });
  page.drawText('$850.00', { x: 490, y: 516, size: 11, font, color: rgb(0.12, 0.16, 0.22) });

  page.drawText('PDF Workflow Automation Setup', { x: 60, y: 486, size: 11, font, color: rgb(0.12, 0.16, 0.22) });
  page.drawText('$450.00', { x: 490, y: 486, size: 11, font, color: rgb(0.12, 0.16, 0.22) });

  page.drawLine({ start: { x: 48, y: 458 }, end: { x: 564, y: 458 }, thickness: 1, color: rgb(0.82, 0.85, 0.9) });
  page.drawText('Total Due:', { x: 390, y: 432, size: 13, font: bold, color: rgb(0.08, 0.11, 0.16) });
  page.drawText('$1,300.00', { x: 478, y: 432, size: 13, font: bold, color: rgb(0.08, 0.11, 0.16) });

  page.drawText('Tip: Click any existing line to edit in place, or click empty space to add text.', {
    x: 48,
    y: 365,
    size: 11.5,
    font: serif,
    color: rgb(0.22, 0.28, 0.36)
  });
  page.drawText('100% browser-local PDF editing — zero bytes uploaded, zero watermarks.', {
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
  const [renderedPages, setRenderedPages] = useState<Map<number, RenderedPdfPageData>>(new Map());
  const sessionRef = useRef<PdfTextSession | null>(null);
  const loadedPagesRef = useRef<Set<number>>(new Set());
  const [totalPdfPages, setTotalPdfPages] = useState(0);
  const [wasTruncated, setWasTruncated] = useState(false);

  // Ordered list of pages (supports inserting blank pages, deleting, rotating per page!)
  const [pageOps, setPageOps] = useState<EditorPageDescriptor[]>([]);
  const [focusedPageKey, setFocusedPageKey] = useState<string>('src-1');
  const [zoom, setZoom] = useState(1);
  const [showGuides, setShowGuides] = useState(true);
  const [showThumbsRail, setShowThumbsRail] = useState(false);

  const [activeTool, setActiveTool] = useState<ActiveTool>('text');
  const [openMenu, setOpenMenu] = useState<DropdownMenu>(null);

  const [textRuns, setTextRuns] = useState<ExtractedTextRun[]>([]);
  const [overlays, setOverlays] = useState<EditorOverlayItem[]>([]);
  const [historyPast, setHistoryPast] = useState<HistorySnapshot[]>([]);
  const [historyFuture, setHistoryFuture] = useState<HistorySnapshot[]>([]);

  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(null);
  const inlineInputRef = useRef<HTMLInputElement | null>(null);
  const overlayTextInputRef = useRef<HTMLInputElement | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  // Dragging & corner resizing state
  const [dragState, setDragState] = useState<{
    id: string;
    pageKey: string;
    mode: 'move' | 'resize';
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
    rectW: number;
    rectH: number;
  } | null>(null);

  // Draw-to-create ghost box for whiteout/shapes/annotate/links
  const [drawBox, setDrawBox] = useState<{
    pageKey: string;
    startX: number;
    startY: number;
    currX: number;
    currY: number;
  } | null>(null);

  const pageElMapRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const [pageWidths, setPageWidths] = useState<Record<string, number>>({});

  // Signature modal
  const [showDrawSign, setShowDrawSign] = useState(false);
  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawingSign, setIsDrawingSign] = useState(false);
  const [signInkColor, setSignInkColor] = useState('#0f172a');
  const [signTab, setSignTab] = useState<'draw' | 'type'>('draw');
  const [typedSignature, setTypedSignature] = useState('');

  // Export & Quota modal state
  const [isExporting, setIsExporting] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [exportReport, setExportReport] = useState<ExportTextEditResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showProModal, setShowProModal] = useState(false);
  const [proModalReason, setProModalReason] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [isLoadingMorePages, setIsLoadingMorePages] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  // Close dropdown menus when clicking outside toolbar
  useEffect(() => {
    const onDocDown = (e: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', onDocDown);
    return () => document.removeEventListener('mousedown', onDocDown);
  }, []);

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

  // Measure rendered page widths for accurate inline font scaling
  useEffect(() => {
    const measureAll = () => {
      const next: Record<string, number> = {};
      pageElMapRef.current.forEach((el, key) => {
        if (el && el.clientWidth > 40) next[key] = el.clientWidth;
      });
      setPageWidths(next);
    };
    measureAll();
    window.addEventListener('resize', measureAll);
    return () => window.removeEventListener('resize', measureAll);
  }, [pageOps, renderedPages, zoom]);

  const snapshotNow = useCallback(
    (): HistorySnapshot => ({
      textRuns,
      overlays,
      pageOps
    }),
    [textRuns, overlays, pageOps]
  );

  const pushHistory = useCallback(
    (snap?: HistorySnapshot) => {
      const toSave = snap ?? snapshotNow();
      setHistoryPast((prev) => [...prev.slice(-29), toSave]);
      setHistoryFuture([]);
    },
    [snapshotNow]
  );

  const handleUndo = useCallback(() => {
    if (historyPast.length === 0) return;
    const previous = historyPast[historyPast.length - 1];
    const currentSnap = snapshotNow();
    setHistoryPast((past) => past.slice(0, -1));
    setHistoryFuture((fut) => [currentSnap, ...fut.slice(0, 29)]);
    setTextRuns(previous.textRuns);
    setOverlays(previous.overlays);
    setPageOps(previous.pageOps);
    setDownloadUrl(null);
  }, [historyPast, snapshotNow]);

  const handleRedo = useCallback(() => {
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    const currentSnap = snapshotNow();
    setHistoryFuture((fut) => fut.slice(1));
    setHistoryPast((past) => [...past.slice(-29), currentSnap]);
    setTextRuns(next.textRuns);
    setOverlays(next.overlays);
    setPageOps(next.pageOps);
    setDownloadUrl(null);
  }, [historyFuture, snapshotNow]);

  // Global keyboard shortcuts (Undo/Redo, Escape, Delete selected overlay)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.tagName === 'SELECT';
      if (e.key === 'Escape') {
        setSelectedRunId(null);
        setSelectedOverlayId(null);
        setOpenMenu(null);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !inInput) {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && !inInput && selectedOverlayId) {
        e.preventDefault();
        pushHistory();
        setOverlays((prev) => prev.filter((o) => o.id !== selectedOverlayId));
        setSelectedOverlayId(null);
        setDownloadUrl(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo, selectedOverlayId, pushHistory]);

  const updateRun = useCallback(
    (runId: string, patch: Partial<ExtractedTextRun>, recordHistory = true) => {
      if (recordHistory) pushHistory();
      setTextRuns((prev) => prev.map((r) => (r.id === runId ? { ...r, ...patch } : r)));
      setDownloadUrl(null);
      setExportReport(null);
    },
    [pushHistory]
  );

  const updateOverlay = useCallback(
    (ovId: string, patch: Partial<EditorOverlayItem>, recordHistory = false) => {
      if (recordHistory) pushHistory();
      setOverlays((prev) => prev.map((o) => (o.id === ovId ? { ...o, ...patch } : o)));
      setDownloadUrl(null);
      setExportReport(null);
    },
    [pushHistory]
  );

  const loadPageRange = useCallback(async (startNum: number, endNum: number) => {
    const session = sessionRef.current;
    if (!session) return;
    setIsLoadingMorePages(true);
    try {
      const clampedEnd = Math.min(endNum, session.pageLimit);
      for (let p = startNum; p <= clampedEnd; p++) {
        if (loadedPagesRef.current.has(p)) continue;
        const rendered = await session.loadPage(p);
        loadedPagesRef.current.add(p);
        setRenderedPages((prev) => {
          const next = new Map(prev);
          next.set(p, rendered);
          return next;
        });
        setTextRuns((prev) =>
          prev.some((r) => r.pageNumber === p) ? prev : [...prev, ...rendered.textRuns]
        );
        setLoadProgress({ done: loadedPagesRef.current.size, total: session.pageLimit });
      }
    } catch {
      // ignore individual page render error
    } finally {
      setIsLoadingMorePages(false);
    }
  }, []);

  const handleLoadPdf = async (selectedFile: File) => {
    sessionRef.current?.destroy();
    sessionRef.current = null;
    loadedPagesRef.current.clear();

    setErrorMsg(null);
    setDownloadUrl(null);
    setExportReport(null);
    setOverlays([]);
    setRenderedPages(new Map());
    setTextRuns([]);
    setPageOps([]);
    setSelectedRunId(null);
    setSelectedOverlayId(null);
    setHistoryPast([]);
    setHistoryFuture([]);
    setOpenMenu(null);
    setZoom(1);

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
      setWasTruncated(session.truncated);
      setLoadProgress({ done: 0, total: session.pageLimit });

      const firstPage = await session.loadPage(1);
      loadedPagesRef.current.add(1);
      const firstMap = new Map<number, RenderedPdfPageData>();
      firstMap.set(1, firstPage);
      setRenderedPages(firstMap);
      setTextRuns(firstPage.textRuns);

      const initialOps: EditorPageDescriptor[] = Array.from(
        { length: session.pageLimit },
        (_, i) => ({
          key: `src-${i + 1}`,
          kind: 'source',
          sourcePageNumber: i + 1,
          rotationDeltaDeg: 0,
          widthPt: firstPage.pdfWidthPt,
          heightPt: firstPage.pdfHeightPt,
          deleted: false
        })
      );
      setPageOps(initialOps);
      setFocusedPageKey('src-1');
      setActiveTool('text');
      setLoadProgress({ done: 1, total: session.pageLimit });

      // Smoothly pre-render up to page 5 in background so scrolling feels instant like Sejda
      if (session.pageLimit > 1) {
        window.setTimeout(() => {
          loadPageRange(2, Math.min(5, session.pageLimit));
        }, 120);
      }
    } catch (err: any) {
      setErrorMsg(
        err?.message ||
          'Could not read this PDF locally. If it is password-protected, unlock it first and try again.'
      );
      setFile(null);
      setRenderedPages(new Map());
      setTextRuns([]);
      setPageOps([]);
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

  const resetEditor = () => {
    sessionRef.current?.destroy();
    sessionRef.current = null;
    loadedPagesRef.current.clear();
    setFile(null);
    setRenderedPages(new Map());
    setTextRuns([]);
    setOverlays([]);
    setPageOps([]);
    setSelectedRunId(null);
    setSelectedOverlayId(null);
    setDownloadUrl(null);
    setExportReport(null);
    setHistoryPast([]);
    setHistoryFuture([]);
    setOpenMenu(null);
  };

  // Focus inline inputs automatically when selected
  useEffect(() => {
    if (selectedRunId && inlineInputRef.current) {
      inlineInputRef.current.focus();
      inlineInputRef.current.select();
    }
  }, [selectedRunId]);

  useEffect(() => {
    if (selectedOverlayId && overlayTextInputRef.current) {
      overlayTextInputRef.current.focus();
    }
  }, [selectedOverlayId]);

  // Global mouse move/up for smooth dragging, corner resizing, and box drawing
  useEffect(() => {
    if (!dragState && !drawBox) return;

    const onMove = (e: MouseEvent) => {
      if (dragState) {
        const dxPct = ((e.clientX - dragState.startX) / dragState.rectW) * 100;
        const dyPct = ((e.clientY - dragState.startY) / dragState.rectH) * 100;
        if (dragState.mode === 'move') {
          setOverlays((prev) =>
            prev.map((o) =>
              o.id === dragState.id
                ? {
                    ...o,
                    xPercent: Math.max(0, Math.min(99 - o.widthPercent, dragState.origX + dxPct)),
                    yPercent: Math.max(0, Math.min(99 - o.heightPercent, dragState.origY + dyPct))
                  }
                : o
            )
          );
        } else {
          setOverlays((prev) =>
            prev.map((o) =>
              o.id === dragState.id
                ? {
                    ...o,
                    widthPercent: Math.max(3, Math.min(98 - o.xPercent, dragState.origW + dxPct)),
                    heightPercent: Math.max(1.5, Math.min(98 - o.yPercent, dragState.origH + dyPct))
                  }
                : o
            )
          );
        }
        setDownloadUrl(null);
      } else if (drawBox) {
        const el = pageElMapRef.current.get(drawBox.pageKey);
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const currX = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
        const currY = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
        setDrawBox((prev) => (prev ? { ...prev, currX, currY } : null));
      }
    };

    const onUp = () => {
      if (drawBox) {
        const x = Math.min(drawBox.startX, drawBox.currX);
        const y = Math.min(drawBox.startY, drawBox.currY);
        const w = Math.abs(drawBox.currX - drawBox.startX);
        const h = Math.abs(drawBox.currY - drawBox.startY);
        const pageOp = pageOps.find((p) => p.key === drawBox.pageKey);
        const pageNumber = pageOp?.sourcePageNumber ?? 1;

        const isClick = w < 2 && h < 1.5;
        let finalW = w;
        let finalH = h;
        if (isClick) {
          if (activeTool === 'whiteout') {
            finalW = 28;
            finalH = 4.2;
          } else if (activeTool === 'highlight') {
            finalW = 34;
            finalH = 3.2;
          } else if (activeTool === 'underline' || activeTool === 'strikethrough' || activeTool === 'line') {
            finalW = 30;
            finalH = 2.2;
          } else if (activeTool === 'rect' || activeTool === 'circle') {
            finalW = 20;
            finalH = 12;
          } else if (activeTool === 'link') {
            finalW = 28;
            finalH = 4.2;
          }
        }

        const clampedX = Math.max(0, Math.min(98 - finalW, x));
        const clampedY = Math.max(0, Math.min(98 - finalH, y));
        const id = `ov-${activeTool}-${Date.now()}`;
        pushHistory();

        const newItem: EditorOverlayItem = {
          id,
          pageNumber,
          pageKey: drawBox.pageKey,
          kind: activeTool as EditorOverlayKind,
          xPercent: clampedX,
          yPercent: clampedY,
          widthPercent: finalW,
          heightPercent: finalH,
          colorHex:
            activeTool === 'highlight'
              ? '#facc15'
              : activeTool === 'whiteout'
                ? '#ffffff'
                : activeTool === 'underline'
                  ? '#0f766e'
                  : activeTool === 'strikethrough'
                    ? '#e11d48'
                    : activeTool === 'link'
                      ? '#0369a1'
                      : '#0f172a',
          strokeColorHex: '#0f172a',
          fillColorHex: activeTool === 'whiteout' ? '#ffffff' : undefined,
          strokeWidth: 2,
          text: activeTool === 'link' ? 'Click here' : undefined,
          linkUrl: activeTool === 'link' ? 'https://' : undefined,
          fontSize: 13
        };

        setOverlays((prev) => [...prev, newItem]);
        setSelectedRunId(null);
        setSelectedOverlayId(id);
        setDownloadUrl(null);
      }
      setDragState(null);
      setDrawBox(null);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [dragState, drawBox, activeTool, pageOps, pushHistory]);

  // Clicking on empty canvas space spawns spontaneous Text / Form marks right where you clicked!
  const handlePagePointerDown = (pageOp: EditorPageDescriptor, e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    setFocusedPageKey(pageOp.key);
    setOpenMenu(null);

    const rect = e.currentTarget.getBoundingClientRect();
    const px = Math.max(0, Math.min(99, ((e.clientX - rect.left) / rect.width) * 100));
    const py = Math.max(0, Math.min(99, ((e.clientY - rect.top) / rect.height) * 100));
    const pageNumber = pageOp.sourcePageNumber ?? 1;

    if (activeTool === 'text') {
      // If something was selected, clicking blank space deselects first; double-feeling instant add on plain click
      if (selectedRunId || selectedOverlayId) {
        setSelectedRunId(null);
        setSelectedOverlayId(null);
        return;
      }
      pushHistory();
      const id = `ov-text-${Date.now()}`;
      setOverlays((prev) => [
        ...prev,
        {
          id,
          pageNumber,
          pageKey: pageOp.key,
          kind: 'text',
          xPercent: Math.max(1, Math.min(72, px)),
          yPercent: Math.max(1, Math.min(92, py - 1.6)),
          widthPercent: 28,
          heightPercent: 4.2,
          text: 'Type here',
          fontSize: 13,
          fontFamily: 'sans',
          bold: false,
          italic: false,
          colorHex: '#0f172a'
        }
      ]);
      setSelectedRunId(null);
      setSelectedOverlayId(id);
      setDownloadUrl(null);
      return;
    }

    if (activeTool === 'check' || activeTool === 'cross' || activeTool === 'dot') {
      pushHistory();
      const id = `ov-${activeTool}-${Date.now()}`;
      setOverlays((prev) => [
        ...prev,
        {
          id,
          pageNumber,
          pageKey: pageOp.key,
          kind: activeTool,
          xPercent: Math.max(0, Math.min(96, px - 1.8)),
          yPercent: Math.max(0, Math.min(96, py - 1.4)),
          widthPercent: 3.6,
          heightPercent: 2.8,
          colorHex: '#0f172a'
        }
      ]);
      setSelectedRunId(null);
      setSelectedOverlayId(id);
      setDownloadUrl(null);
      return;
    }

    // All box/shape tools support both click-to-drop AND click-and-drag!
    setSelectedRunId(null);
    setSelectedOverlayId(null);
    setDrawBox({
      pageKey: pageOp.key,
      startX: px,
      startY: py,
      currX: px,
      currY: py
    });
  };

  // Start dragging or resizing an overlay
  const beginOverlayDrag = (
    ov: EditorOverlayItem,
    pageKey: string,
    mode: 'move' | 'resize',
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    const el = pageElMapRef.current.get(pageKey);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setFocusedPageKey(pageKey);
    setSelectedRunId(null);
    setSelectedOverlayId(ov.id);
    pushHistory();
    setDragState({
      id: ov.id,
      pageKey,
      mode,
      startX: e.clientX,
      startY: e.clientY,
      origX: ov.xPercent,
      origY: ov.yPercent,
      origW: ov.widthPercent,
      origH: ov.heightPercent,
      rectW: rect.width,
      rectH: rect.height
    });
  };

  // Image upload onto currently focused page
  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const imgFile = e.target.files?.[0];
    if (!imgFile) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      if (!dataUrl) return;
      const targetOp = pageOps.find((p) => p.key === focusedPageKey && !p.deleted) || pageOps.find((p) => !p.deleted);
      if (!targetOp) return;
      pushHistory();
      const id = `ov-img-${Date.now()}`;
      setOverlays((prev) => [
        ...prev,
        {
          id,
          pageNumber: targetOp.sourcePageNumber ?? 1,
          pageKey: targetOp.key,
          kind: 'image',
          xPercent: 26,
          yPercent: 40,
          widthPercent: 26,
          heightPercent: 14,
          imageDataUrl: dataUrl
        }
      ]);
      setSelectedRunId(null);
      setSelectedOverlayId(id);
      setOpenMenu(null);
      setDownloadUrl(null);
    };
    reader.readAsDataURL(imgFile);
    e.target.value = '';
  };

  // Page manipulations (Insert blank page, Delete page, Rotate ±90°)
  const insertBlankPageAfter = (afterIndex: number) => {
    pushHistory();
    const refOp = pageOps[afterIndex] || pageOps[0];
    const newKey = `blank-${Date.now()}`;
    const blankOp: EditorPageDescriptor = {
      key: newKey,
      kind: 'blank',
      rotationDeltaDeg: 0,
      widthPt: refOp?.widthPt || 612,
      heightPt: refOp?.heightPt || 792,
      deleted: false
    };
    setPageOps((prev) => {
      const next = [...prev];
      next.splice(afterIndex + 1, 0, blankOp);
      return next;
    });
    setFocusedPageKey(newKey);
    setDownloadUrl(null);
  };

  const deletePageAt = (pageKey: string) => {
    const activeCount = pageOps.filter((p) => !p.deleted).length;
    if (activeCount <= 1) return;
    pushHistory();
    setPageOps((prev) =>
      prev.map((p) => (p.key === pageKey ? { ...p, deleted: true } : p))
    );
    setDownloadUrl(null);
  };

  const rotatePage = (pageKey: string, delta: number) => {
    pushHistory();
    setPageOps((prev) =>
      prev.map((p) =>
        p.key === pageKey
          ? { ...p, rotationDeltaDeg: ((p.rotationDeltaDeg + delta) % 360 + 360) % 360 }
          : p
      )
    );
    setDownloadUrl(null);
  };

  // Signature pad helpers
  const startDrawSign = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    setIsDrawingSign(true);
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    ctx.beginPath();
    ctx.moveTo(
      ((clientX - rect.left) / rect.width) * canvas.width,
      ((clientY - rect.top) / rect.height) * canvas.height
    );
  };

  const moveDrawSign = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawingSign || !drawCanvasRef.current) return;
    const canvas = drawCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = signInkColor;
    ctx.lineTo(
      ((clientX - rect.left) / rect.width) * canvas.width,
      ((clientY - rect.top) / rect.height) * canvas.height
    );
    ctx.stroke();
  };

  const commitSignature = () => {
    let dataUrl = '';
    if (signTab === 'draw') {
      const canvas = drawCanvasRef.current;
      if (!canvas) return;
      dataUrl = canvas.toDataURL('image/png');
    } else {
      if (!typedSignature.trim()) return;
      const c = document.createElement('canvas');
      c.width = 460;
      c.height = 120;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = signInkColor;
      ctx.font = 'italic 54px Georgia, "Times New Roman", serif';
      ctx.textBaseline = 'middle';
      ctx.fillText(typedSignature.trim(), 16, 60);
      dataUrl = c.toDataURL('image/png');
    }
    const targetOp = pageOps.find((p) => p.key === focusedPageKey && !p.deleted) || pageOps.find((p) => !p.deleted);
    if (!targetOp || !dataUrl) return;
    pushHistory();
    const id = `ov-sig-${Date.now()}`;
    setOverlays((prev) => [
      ...prev,
      {
        id,
        pageNumber: targetOp.sourcePageNumber ?? 1,
        pageKey: targetOp.key,
        kind: 'image',
        xPercent: 56,
        yPercent: 74,
        widthPercent: 28,
        heightPercent: 8.5,
        imageDataUrl: dataUrl
      }
    ]);
    setSelectedRunId(null);
    setSelectedOverlayId(id);
    setShowDrawSign(false);
    setTypedSignature('');
    setDownloadUrl(null);
  };

  // Export final PDF
  const executeExport = async (bypassQuotaNotice = false) => {
    if (!file) return;
    if (!bypassQuotaNotice && quota.isSoftCapReached) {
      setProModalReason(null);
      setShowProModal(true);
      return;
    }

    setIsExporting(true);
    setErrorMsg(null);
    setSelectedRunId(null);
    setSelectedOverlayId(null);
    try {
      const result = await exportEditedPdfDocument(file, textRuns, overlays, pageOps);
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

  const activePageOps = useMemo(() => pageOps.filter((p) => !p.deleted), [pageOps]);
  const modifiedRunsCount = useMemo(() => textRuns.filter(isRunModified).length, [textRuns]);
  const pageStructureChangesCount = useMemo(
    () =>
      pageOps.filter((p) => p.kind === 'blank' || p.deleted || p.rotationDeltaDeg % 360 !== 0).length,
    [pageOps]
  );
  const totalChanges = modifiedRunsCount + overlays.length + pageStructureChangesCount;

  const isToolGroupActive = (group: DropdownMenu) => {
    if (group === 'forms') return ['check', 'cross', 'dot'].includes(activeTool);
    if (group === 'annotate') return ['highlight', 'underline', 'strikethrough'].includes(activeTool);
    if (group === 'shapes') return ['rect', 'circle', 'line'].includes(activeTool);
    return false;
  };

  const activeCanvasCursor =
    activeTool === 'text' ? 'cursor-text' : 'cursor-crosshair';

  const toolbarBtnClass = (isActive: boolean) =>
    `inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
      isActive
        ? 'bg-[#e6f4ee] border-[#0f7651] text-[#0b5239] shadow-xs'
        : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-slate-400'
    }`;

  const wrapperClass = embedded
    ? 'space-y-4'
    : 'max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 space-y-5 font-sans';

  return (
    <div className={wrapperClass}>
      {!embedded && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#2c6e58] bg-[#132922]/90 text-xs font-mono text-emerald-100 hover:border-amber-300 hover:text-amber-300 cursor-pointer shadow-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Tools</span>
          </button>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-[#2c6e58] bg-[#132922]/90 text-[11px] font-mono text-emerald-200 shadow-sm">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>0 Bytes Uploaded · Browser-Local PDF Editor</span>
          </span>
        </div>
      )}

      {/* Hidden inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleLoadPdf(f);
          e.target.value = '';
        }}
      />
      <input
        ref={imageInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={handleUploadImage}
      />

      {/* Main Editor Shell */}
      <section
        data-adsense-exclude="true"
        className="rounded-2xl overflow-hidden border border-[#2c6e58] shadow-2xl shadow-black/40 bg-[#e6e8eb]"
      >
        {!file ? (
          /* Clean Sejda-simple Upload Stage harmonized with vert sapin */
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
            className={`px-6 py-12 sm:py-16 text-center transition-colors border-2 border-dashed m-3 sm:m-5 rounded-2xl ${
              isDraggingFile
                ? 'border-[#0f7651] bg-[#e3f4ec]'
                : 'border-slate-300 bg-white hover:border-[#0f7651]/70'
            }`}
          >
            <div className="w-14 h-14 rounded-2xl bg-[#0f3d2e] text-amber-300 flex items-center justify-center mx-auto mb-4 shadow-md">
              <UploadCloud className="w-7 h-7" />
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-2">
              Edit PDF files for free. Fill &amp; sign PDF
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto mb-6 leading-relaxed">
              Click straight on any text to replace it in place, add text, links, checkmarks, shapes, whiteout, or signatures — directly inside your browser.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-7 py-3.5 rounded-xl bg-[#0f7651] hover:bg-[#0b5e40] text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer shadow-md transition-colors"
              >
                <FileText className="w-4 h-4" />
                <span>Upload PDF file</span>
              </button>
              <button
                type="button"
                onClick={handleTrySample}
                className="px-5 py-3.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 font-semibold text-sm inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Sparkles className="w-4 h-4 text-[#0f7651]" />
                <span>Try sample PDF</span>
              </button>
            </div>
            <p className="text-[11px] font-mono text-slate-500 mt-5">
              Zero uploads · Zero watermarks · No sign-up · Drag &amp; drop PDF anywhere here
            </p>
          </div>
        ) : isLoading ? (
          <div className="p-16 text-center space-y-3 bg-[#e6e8eb]">
            <RefreshCw className="w-8 h-8 text-[#0f7651] animate-spin mx-auto" />
            <div className="text-sm font-bold text-slate-900">Opening your PDF locally...</div>
            <div className="text-xs font-mono text-slate-600">
              Detecting editable text lines, fonts &amp; colors in browser RAM
            </div>
          </div>
        ) : (
          <div className="relative flex flex-col">
            {/* 1. SEJDA-STYLE SINGLE-ROW CENTERED TOOLBAR */}
            <div
              ref={toolbarRef}
              className="sticky top-16 z-40 bg-[#dde0e4] border-b border-slate-300 px-2 sm:px-4 py-2.5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-6xl mx-auto">
                {/* Text */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveTool('text');
                    setOpenMenu(null);
                  }}
                  title="Click existing text to edit, or click empty space to add text"
                  className={toolbarBtnClass(activeTool === 'text')}
                >
                  <Type className="w-3.5 h-3.5 text-[#0f7651]" />
                  <span>Text</span>
                </button>

                {/* Links */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveTool('link');
                    setOpenMenu(null);
                  }}
                  title="Click or drag to create a clickable link"
                  className={toolbarBtnClass(activeTool === 'link')}
                >
                  <Link2 className="w-3.5 h-3.5 text-sky-700" />
                  <span>Links</span>
                </button>

                {/* Forms Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenMenu((m) => (m === 'forms' ? null : 'forms'))}
                    className={toolbarBtnClass(isToolGroupActive('forms'))}
                  >
                    <CheckSquare className="w-3.5 h-3.5 text-indigo-700" />
                    <span>Forms</span>
                    <ChevronDown className="w-3 h-3 opacity-70" />
                  </button>
                  {openMenu === 'forms' && (
                    <div className="absolute left-0 mt-1.5 w-44 rounded-xl bg-white border border-slate-200 shadow-xl py-1.5 z-50 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTool('check');
                          setOpenMenu(null);
                        }}
                        className="w-full px-3 py-2 flex items-center gap-2 hover:bg-slate-100 text-slate-800 cursor-pointer"
                      >
                        <Check className="w-4 h-4 text-emerald-700" />
                        <span>Checkmark (✓)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTool('cross');
                          setOpenMenu(null);
                        }}
                        className="w-full px-3 py-2 flex items-center gap-2 hover:bg-slate-100 text-slate-800 cursor-pointer"
                      >
                        <X className="w-4 h-4 text-rose-700" />
                        <span>Cross (✕)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTool('dot');
                          setOpenMenu(null);
                        }}
                        className="w-full px-3 py-2 flex items-center gap-2 hover:bg-slate-100 text-slate-800 cursor-pointer"
                      >
                        <Circle className="w-3.5 h-3.5 fill-slate-900 text-slate-900" />
                        <span>Dot (•)</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Images */}
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    imageInputRef.current?.click();
                  }}
                  className={toolbarBtnClass(false)}
                >
                  <ImageIcon className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Images</span>
                </button>

                {/* Sign */}
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    setShowDrawSign(true);
                  }}
                  className={toolbarBtnClass(false)}
                >
                  <PenTool className="w-3.5 h-3.5 text-slate-800" />
                  <span>Sign</span>
                </button>

                {/* Whiteout */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveTool('whiteout');
                    setOpenMenu(null);
                  }}
                  title="Click or drag to cover sensitive or unwanted text"
                  className={toolbarBtnClass(activeTool === 'whiteout')}
                >
                  <Eraser className="w-3.5 h-3.5 text-slate-600" />
                  <span>Whiteout</span>
                </button>

                {/* Annotate Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenMenu((m) => (m === 'annotate' ? null : 'annotate'))}
                    className={toolbarBtnClass(isToolGroupActive('annotate'))}
                  >
                    <Highlighter className="w-3.5 h-3.5 text-amber-600" />
                    <span>Annotate</span>
                    <ChevronDown className="w-3 h-3 opacity-70" />
                  </button>
                  {openMenu === 'annotate' && (
                    <div className="absolute left-0 mt-1.5 w-44 rounded-xl bg-white border border-slate-200 shadow-xl py-1.5 z-50 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTool('highlight');
                          setOpenMenu(null);
                        }}
                        className="w-full px-3 py-2 flex items-center gap-2 hover:bg-slate-100 text-slate-800 cursor-pointer"
                      >
                        <Highlighter className="w-4 h-4 text-amber-500" />
                        <span>Highlight</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTool('underline');
                          setOpenMenu(null);
                        }}
                        className="w-full px-3 py-2 flex items-center gap-2 hover:bg-slate-100 text-slate-800 cursor-pointer"
                      >
                        <Underline className="w-4 h-4 text-teal-700" />
                        <span>Underline</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTool('strikethrough');
                          setOpenMenu(null);
                        }}
                        className="w-full px-3 py-2 flex items-center gap-2 hover:bg-slate-100 text-slate-800 cursor-pointer"
                      >
                        <Strikethrough className="w-4 h-4 text-rose-600" />
                        <span>Strikethrough</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Shapes Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenMenu((m) => (m === 'shapes' ? null : 'shapes'))}
                    className={toolbarBtnClass(isToolGroupActive('shapes'))}
                  >
                    <Shapes className="w-3.5 h-3.5 text-fuchsia-700" />
                    <span>Shapes</span>
                    <ChevronDown className="w-3 h-3 opacity-70" />
                  </button>
                  {openMenu === 'shapes' && (
                    <div className="absolute left-0 mt-1.5 w-44 rounded-xl bg-white border border-slate-200 shadow-xl py-1.5 z-50 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTool('rect');
                          setOpenMenu(null);
                        }}
                        className="w-full px-3 py-2 flex items-center gap-2 hover:bg-slate-100 text-slate-800 cursor-pointer"
                      >
                        <Square className="w-4 h-4 text-slate-700" />
                        <span>Rectangle</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTool('circle');
                          setOpenMenu(null);
                        }}
                        className="w-full px-3 py-2 flex items-center gap-2 hover:bg-slate-100 text-slate-800 cursor-pointer"
                      >
                        <Circle className="w-4 h-4 text-slate-700" />
                        <span>Ellipse / Circle</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTool('line');
                          setOpenMenu(null);
                        }}
                        className="w-full px-3 py-2 flex items-center gap-2 hover:bg-slate-100 text-slate-800 cursor-pointer"
                      >
                        <Slash className="w-4 h-4 text-slate-700" />
                        <span>Line</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Undo / Redo */}
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={historyPast.length === 0}
                  title="Undo (Ctrl+Z)"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold cursor-pointer"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Undo</span>
                </button>
                <button
                  type="button"
                  onClick={handleRedo}
                  disabled={historyFuture.length === 0}
                  title="Redo (Ctrl+Shift+Z)"
                  className="p-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  <Redo2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Subtle contextual helper strip */}
            <div className="bg-[#f1f3f5] border-b border-slate-200 px-3 py-1.5 text-[11px] text-slate-600 flex flex-wrap items-center justify-center gap-3">
              <span>
                {activeTool === 'text' && 'Click any existing text line to edit directly, or click blank space to add new text.'}
                {activeTool === 'whiteout' && 'Click or drag anywhere on a page to cover unwanted text with whiteout.'}
                {activeTool === 'link' && 'Click or drag on a page to place a clickable hyperlink.'}
                {activeTool === 'highlight' && 'Click or drag to highlight a line or region.'}
                {activeTool === 'underline' && 'Click or drag to draw an underline.'}
                {activeTool === 'strikethrough' && 'Click or drag to draw a strikethrough.'}
                {activeTool === 'rect' && 'Click or drag to draw a rectangle.'}
                {activeTool === 'circle' && 'Click or drag to draw a circle or ellipse.'}
                {activeTool === 'line' && 'Click or drag to draw a straight line.'}
                {(activeTool === 'check' || activeTool === 'cross' || activeTool === 'dot') &&
                  'Click directly inside any form box to stamp your mark.'}
              </span>
              <span className="hidden sm:inline text-slate-300">|</span>
              <span className="font-mono text-slate-500 hidden sm:inline">
                {file.name} · {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={resetEditor}
                className="text-[#0f7651] hover:underline font-semibold cursor-pointer"
              >
                New PDF
              </button>
            </div>

            {wasTruncated && (
              <div className="mx-4 mt-3 p-2.5 rounded-lg border border-sky-200 bg-sky-50 text-xs text-sky-900 text-center">
                Loaded the first {PDF_FREE_TIER_LIMITS.maxPagesFree} pages of {totalPdfPages} to keep browser editing fast.
              </div>
            )}

            {errorMsg && (
              <div className="mx-4 mt-3 p-3 rounded-lg border border-rose-300 bg-rose-50 text-xs text-rose-800 text-center">
                {errorMsg}
              </div>
            )}

            {/* Download Success Banner */}
            {downloadUrl && exportReport && (
              <div className="mx-4 mt-3 p-3.5 rounded-xl border border-emerald-300 bg-emerald-50 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-emerald-950 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0f7651] shrink-0" />
                  <span>
                    <strong>Ready to download!</strong> {exportReport.editedRunsCount} text edit(s),{' '}
                    {exportReport.addedOverlaysCount} overlay(s)
                    {exportReport.insertedPagesCount > 0 ? `, ${exportReport.insertedPagesCount} page(s) added` : ''}
                    {exportReport.deletedPagesCount > 0 ? `, ${exportReport.deletedPagesCount} deleted` : ''}
                    {exportReport.rotatedPagesCount > 0 ? `, ${exportReport.rotatedPagesCount} rotated` : ''}
                    {' · '}
                    {(exportReport.byteSize / 1024).toFixed(1)} KB
                  </span>
                </div>
                <a
                  href={downloadUrl}
                  download={file.name.replace(/\.pdf$/i, '') + '-edited-fixpdf.pdf'}
                  className="px-5 py-2 rounded-lg bg-[#0f7651] hover:bg-[#0b5e40] text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </a>
              </div>
            )}

            {/* 2. WORKSPACE STAGE + MINIMAL RIGHT-EDGE ICON RAIL */}
            <div className="relative flex min-h-[520px]">
              <div className="flex-1 overflow-auto px-3 sm:px-6 py-6 max-h-[820px] space-y-6">
                {activePageOps.map((op, visibleIdx) => {
                  const sourcePage =
                    op.kind === 'source' && op.sourcePageNumber
                      ? renderedPages.get(op.sourcePageNumber)
                      : undefined;
                  const pageRuns =
                    op.kind === 'source' && op.sourcePageNumber
                      ? textRuns.filter((r) => r.pageNumber === op.sourcePageNumber)
                      : [];
                  const pageOverlays = overlays.filter((o) =>
                    o.pageKey ? o.pageKey === op.key : op.kind === 'source' && o.pageNumber === op.sourcePageNumber
                  );
                  const originalIdx = pageOps.findIndex((p) => p.key === op.key);
                  const aspectRatio =
                    op.widthPt && op.heightPt ? `${op.widthPt} / ${op.heightPt}` : '612 / 792';
                  const renderedW = pageWidths[op.key] || 760;
                  const renderedScale = (op.widthPt || 612) > 0 ? renderedW / (op.widthPt || 612) : 1;

                  return (
                    <div key={op.key} className="space-y-2.5">
                      {/* Per-Page Sejda-Style Compact Action Bar */}
                      <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs">
                        <span className="font-semibold text-sky-700 px-2 tabular-nums text-sm">
                          {visibleIdx + 1}
                        </span>
                        <div className="inline-flex items-center rounded-lg border border-sky-300/80 bg-white shadow-xs divide-x divide-slate-200 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => deletePageAt(op.key)}
                            disabled={activePageOps.length <= 1}
                            title="Delete this page"
                            className="p-1.5 text-slate-600 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-35 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))))}
                            title="Zoom out"
                            className="p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                          >
                            <ZoomOut className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setZoom((z) => Math.min(2, Number((z + 0.15).toFixed(2))))}
                            title="Zoom in"
                            className="p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                          >
                            <ZoomIn className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => rotatePage(op.key, -90)}
                            title="Rotate left 90°"
                            className="p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => rotatePage(op.key, 90)}
                            title="Rotate right 90°"
                            className="p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                          >
                            <RotateCw className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => insertBlankPageAfter(originalIdx - 1)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-sky-300/80 bg-white text-sky-700 hover:bg-sky-50 text-[11px] font-semibold cursor-pointer shadow-xs"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Insert page here</span>
                        </button>
                      </div>

                      {/* Scanned Page Notice (tiny & non-intrusive) */}
                      {sourcePage?.isLikelyScanned && (
                        <div className="max-w-[780px] mx-auto px-3 py-2 rounded-lg border border-amber-300 bg-amber-50 text-[11px] text-amber-900 flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5">
                            <ScanText className="w-3.5 h-3.5 shrink-0" />
                            <span>Scanned image page — use Whiteout + Text to cover &amp; replace, or run OCR.</span>
                          </span>
                          {onSelectToolSlug && (
                            <button
                              type="button"
                              onClick={() => onSelectToolSlug('ocr-extract-text')}
                              className="font-bold text-amber-800 underline cursor-pointer"
                            >
                              Open OCR →
                            </button>
                          )}
                        </div>
                      )}

                      {/* Crisp White PDF Sheet */}
                      <div
                        ref={(el) => {
                          if (el) pageElMapRef.current.set(op.key, el);
                          else pageElMapRef.current.delete(op.key);
                        }}
                        onMouseDown={(e) => handlePagePointerDown(op, e)}
                        style={{
                          width: `${Math.round(zoom * 100)}%`,
                          maxWidth: zoom === 1 ? '790px' : 'none',
                          aspectRatio: sourcePage ? undefined : aspectRatio,
                          transform: op.rotationDeltaDeg ? `rotate(${op.rotationDeltaDeg}deg)` : undefined
                        }}
                        className={`relative mx-auto bg-white shadow-lg ring-1 ring-slate-300/80 select-none transition-transform ${activeCanvasCursor} ${
                          op.kind === 'blank' ? 'min-h-[480px]' : ''
                        }`}
                      >
                        {op.kind === 'source' && sourcePage ? (
                          <img
                            src={sourcePage.dataUrl}
                            alt={`PDF page ${visibleIdx + 1}`}
                            className="w-full h-auto block pointer-events-none"
                          />
                        ) : op.kind === 'source' && !sourcePage ? (
                          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white text-slate-500 text-xs gap-2">
                            <RefreshCw className="w-5 h-5 animate-spin text-[#0f7651]" />
                            <button
                              type="button"
                              onClick={() => op.sourcePageNumber && loadPageRange(op.sourcePageNumber, op.sourcePageNumber)}
                              className="text-[#0f7651] font-semibold underline cursor-pointer"
                            >
                              Load page {op.sourcePageNumber}
                            </button>
                          </div>
                        ) : (
                          <div className="absolute top-3 right-3 text-[10px] font-mono text-slate-400 pointer-events-none">
                            Blank Page — Click anywhere to add text
                          </div>
                        )}

                        {/* Interactive In-Place Text Runs (with floating mini-toolbar right above the line!) */}
                        {op.kind === 'source' &&
                          pageRuns.map((run) => {
                            const modified = isRunModified(run);
                            const isSelected = run.id === selectedRunId;
                            const spec = getEffectiveFontSpec(run);
                            const drawPt = getEffectiveFontSize(run);
                            const fit = modified ? measureTextFitStatus(run) : null;
                            const fontPx = Math.max(8, drawPt * renderedScale);

                            return (
                              <div
                                key={run.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setFocusedPageKey(op.key);
                                  setActiveTool('text');
                                  setSelectedOverlayId(null);
                                  setSelectedRunId(run.id);
                                }}
                                style={{
                                  left: `${run.leftPercent}%`,
                                  top: `${run.topPercent}%`,
                                  minWidth: `${Math.max(run.widthPercent, isSelected ? 18 : 0)}%`,
                                  height: `${run.heightPercent}%`,
                                  transform:
                                    Math.abs(run.pdfAngleDeg) > 0.25
                                      ? `rotate(${-run.pdfAngleDeg}deg)`
                                      : undefined,
                                  transformOrigin: 'left bottom',
                                  backgroundColor:
                                    isSelected || modified ? run.backgroundColorHex : 'transparent'
                                }}
                                className={`absolute flex items-center cursor-text transition-colors ${
                                  isSelected
                                    ? 'z-40 ring-2 ring-[#0f7651] shadow-md rounded-[2px]'
                                    : modified
                                      ? 'z-20 ring-1 ring-emerald-500/60'
                                      : showGuides && activeTool === 'text'
                                        ? 'z-10 hover:bg-sky-500/12 hover:ring-1 hover:ring-sky-500/70'
                                        : 'z-10 hover:bg-sky-500/10'
                                }`}
                              >
                                {/* Floating Mini-Toolbar hovering directly above active line (Sejda signature UX) */}
                                {isSelected && (
                                  <div
                                    onClick={(e) => e.stopPropagation()}
                                    onMouseDown={(e) => e.stopPropagation()}
                                    className="absolute -top-10 left-0 z-50 flex items-center gap-1 bg-white border border-slate-300 rounded-lg px-1.5 py-1 shadow-xl whitespace-nowrap text-slate-700"
                                  >
                                    <select
                                      aria-label="Font family"
                                      value={run.overrideFamily ?? 'auto'}
                                      onChange={(e) => {
                                        const v = e.target.value;
                                        updateRun(run.id, {
                                          overrideFamily: v === 'auto' ? null : (v as MappedFontFamily)
                                        });
                                      }}
                                      className="text-[11px] border border-slate-200 rounded px-1 py-0.5 bg-slate-50 text-slate-800"
                                    >
                                      <option value="auto">Auto</option>
                                      {FONT_FAMILY_OPTIONS.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                          {opt.value === 'sans' ? 'Sans' : opt.value === 'serif' ? 'Serif' : 'Mono'}
                                        </option>
                                      ))}
                                    </select>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateRun(run.id, {
                                          overrideBold: !(run.overrideBold ?? run.matchedFont.bold)
                                        })
                                      }
                                      className={`p-1 rounded cursor-pointer ${
                                        (run.overrideBold ?? run.matchedFont.bold)
                                          ? 'bg-[#e6f4ee] text-[#0f7651]'
                                          : 'hover:bg-slate-100'
                                      }`}
                                      title="Bold"
                                    >
                                      <Bold className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateRun(run.id, {
                                          overrideItalic: !(run.overrideItalic ?? run.matchedFont.italic)
                                        })
                                      }
                                      className={`p-1 rounded cursor-pointer ${
                                        (run.overrideItalic ?? run.matchedFont.italic)
                                          ? 'bg-[#e6f4ee] text-[#0f7651]'
                                          : 'hover:bg-slate-100'
                                      }`}
                                      title="Italic"
                                    >
                                      <Italic className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateRun(run.id, {
                                          overrideFontSize: Math.max(5, getEffectiveFontSize(run) - 1)
                                        })
                                      }
                                      className="p-0.5 rounded hover:bg-slate-100 cursor-pointer"
                                      title="Smaller"
                                    >
                                      <Minus className="w-3 h-3" />
                                    </button>
                                    <span className="text-[10px] font-mono w-6 text-center tabular-nums">
                                      {Math.round(getEffectiveFontSize(run))}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateRun(run.id, {
                                          overrideFontSize: Math.min(96, getEffectiveFontSize(run) + 1)
                                        })
                                      }
                                      className="p-0.5 rounded hover:bg-slate-100 cursor-pointer"
                                      title="Larger"
                                    >
                                      <Plus className="w-3 h-3" />
                                    </button>
                                    <input
                                      type="color"
                                      value={run.colorHex}
                                      onChange={(e) => updateRun(run.id, { colorHex: e.target.value }, false)}
                                      className="w-5 h-5 rounded cursor-pointer border border-slate-200"
                                      title="Text color"
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateRun(run.id, {
                                          text: run.originalText,
                                          overrideFamily: null,
                                          overrideBold: null,
                                          overrideItalic: null,
                                          overrideFontSize: null,
                                          colorHex: run.originalColorHex,
                                          offsetXPt: 0,
                                          offsetYPt: 0,
                                          deleted: false
                                        })
                                      }
                                      className="p-1 rounded hover:bg-slate-100 text-slate-600 cursor-pointer"
                                      title="Restore original"
                                    >
                                      <RotateCcw className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        updateRun(run.id, { deleted: true });
                                        setSelectedRunId(null);
                                      }}
                                      className="p-1 rounded hover:bg-rose-50 text-rose-600 cursor-pointer"
                                      title="Delete line"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                )}

                                {isSelected ? (
                                  <input
                                    ref={inlineInputRef}
                                    type="text"
                                    value={run.text}
                                    onFocus={() => pushHistory()}
                                    onChange={(e) =>
                                      updateRun(run.id, { text: e.target.value, deleted: false }, false)
                                    }
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter' || e.key === 'Escape') {
                                        setSelectedRunId(null);
                                      }
                                    }}
                                    style={{
                                      fontFamily: spec.cssFamily,
                                      fontWeight: spec.bold ? 700 : 400,
                                      fontStyle: spec.italic ? 'italic' : 'normal',
                                      color: run.colorHex,
                                      fontSize: `${fontPx}px`,
                                      lineHeight: 1,
                                      backgroundColor: run.backgroundColorHex
                                    }}
                                    className="w-full h-full px-0.5 border-0 outline-none bg-transparent"
                                  />
                                ) : modified && !run.deleted ? (
                                  <span
                                    style={{
                                      fontFamily: spec.cssFamily,
                                      fontWeight: spec.bold ? 700 : 400,
                                      fontStyle: spec.italic ? 'italic' : 'normal',
                                      color: run.colorHex,
                                      fontSize: `${fontPx}px`,
                                      lineHeight: 1,
                                      whiteSpace: 'nowrap'
                                    }}
                                    className={
                                      fit?.status === 'overflow'
                                        ? 'underline decoration-wavy decoration-amber-500'
                                        : ''
                                    }
                                  >
                                    {run.text}
                                  </span>
                                ) : run.deleted ? (
                                  <span
                                    className="w-full h-full block opacity-95"
                                    style={{ backgroundColor: run.backgroundColorHex }}
                                  />
                                ) : null}
                              </div>
                            );
                          })}

                        {/* User-Added Overlays with Direct Drag + Resize Handle + Floating Mini-Toolbar */}
                        {pageOverlays.map((ov) => {
                          const isSelected = selectedOverlayId === ov.id;
                          return (
                            <div
                              key={ov.id}
                              onMouseDown={(e) => beginOverlayDrag(ov, op.key, 'move', e)}
                              onClick={(e) => e.stopPropagation()}
                              style={{
                                left: `${ov.xPercent}%`,
                                top: `${ov.yPercent}%`,
                                width: `${ov.widthPercent}%`,
                                height: `${ov.heightPercent}%`,
                                borderColor:
                                  ov.kind === 'rect' || ov.kind === 'circle'
                                    ? ov.strokeColorHex || ov.colorHex || '#0f172a'
                                    : undefined
                              }}
                              className={`absolute flex items-center cursor-move ${
                                isSelected ? 'z-40 ring-2 ring-[#0f7651] shadow-md' : 'z-30 hover:ring-1 hover:ring-sky-500/80'
                              } ${
                                ov.kind === 'highlight'
                                  ? 'bg-yellow-300/40'
                                  : ov.kind === 'whiteout'
                                    ? 'bg-white border border-slate-300/80'
                                    : ov.kind === 'rect'
                                      ? 'border-2'
                                      : ov.kind === 'circle'
                                        ? 'border-2 rounded-full'
                                        : ''
                              }`}
                            >
                              {/* Floating Mini-Toolbar right above selected overlay */}
                              {isSelected && (
                                <div
                                  onClick={(e) => e.stopPropagation()}
                                  onMouseDown={(e) => e.stopPropagation()}
                                  className="absolute -top-10 left-0 z-50 flex items-center gap-1 bg-white border border-slate-300 rounded-lg px-1.5 py-1 shadow-xl whitespace-nowrap text-slate-700"
                                >
                                  <Move className="w-3 h-3 text-slate-400 mr-0.5" />
                                  {ov.kind === 'text' && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => updateOverlay(ov.id, { bold: !ov.bold }, true)}
                                        className={`p-1 rounded cursor-pointer ${ov.bold ? 'bg-[#e6f4ee] text-[#0f7651]' : 'hover:bg-slate-100'}`}
                                      >
                                        <Bold className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => updateOverlay(ov.id, { italic: !ov.italic }, true)}
                                        className={`p-1 rounded cursor-pointer ${ov.italic ? 'bg-[#e6f4ee] text-[#0f7651]' : 'hover:bg-slate-100'}`}
                                      >
                                        <Italic className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => updateOverlay(ov.id, { fontSize: Math.max(6, (ov.fontSize || 13) - 1) }, true)}
                                        className="p-0.5 rounded hover:bg-slate-100 cursor-pointer"
                                      >
                                        <Minus className="w-3 h-3" />
                                      </button>
                                      <span className="text-[10px] font-mono w-5 text-center">{ov.fontSize || 13}</span>
                                      <button
                                        type="button"
                                        onClick={() => updateOverlay(ov.id, { fontSize: Math.min(72, (ov.fontSize || 13) + 1) }, true)}
                                        className="p-0.5 rounded hover:bg-slate-100 cursor-pointer"
                                      >
                                        <Plus className="w-3 h-3" />
                                      </button>
                                    </>
                                  )}
                                  {ov.kind === 'link' && (
                                    <>
                                      <input
                                        type="text"
                                        value={ov.text || ''}
                                        onChange={(e) => updateOverlay(ov.id, { text: e.target.value })}
                                        placeholder="Link label"
                                        className="text-[11px] px-1.5 py-0.5 border border-slate-200 rounded w-24 text-slate-800"
                                      />
                                      <input
                                        type="url"
                                        value={ov.linkUrl || ''}
                                        onChange={(e) => updateOverlay(ov.id, { linkUrl: e.target.value })}
                                        placeholder="https://example.com"
                                        className="text-[11px] px-1.5 py-0.5 border border-slate-200 rounded w-36 text-slate-800"
                                      />
                                    </>
                                  )}
                                  {ov.kind !== 'image' && (
                                    <input
                                      type="color"
                                      value={ov.colorHex || ov.strokeColorHex || '#0f172a'}
                                      onChange={(e) =>
                                        updateOverlay(ov.id, {
                                          colorHex: e.target.value,
                                          strokeColorHex: e.target.value,
                                          fillColorHex: ov.kind === 'whiteout' ? e.target.value : ov.fillColorHex
                                        })
                                      }
                                      className="w-5 h-5 rounded cursor-pointer border border-slate-200"
                                      title="Color"
                                    />
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      pushHistory();
                                      setOverlays((prev) => prev.filter((o) => o.id !== ov.id));
                                      setSelectedOverlayId(null);
                                      setDownloadUrl(null);
                                    }}
                                    className="p-1 rounded hover:bg-rose-50 text-rose-600 cursor-pointer"
                                    title="Remove item"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              )}

                              {ov.kind === 'text' && (
                                isSelected ? (
                                  <input
                                    ref={overlayTextInputRef}
                                    type="text"
                                    value={ov.text || ''}
                                    onMouseDown={(e) => e.stopPropagation()}
                                    onChange={(e) => updateOverlay(ov.id, { text: e.target.value })}
                                    style={{
                                      color: ov.colorHex || '#0f172a',
                                      fontSize: `${Math.max(10, (ov.fontSize || 13) * renderedScale)}px`,
                                      fontWeight: ov.bold ? 700 : 400,
                                      fontStyle: ov.italic ? 'italic' : 'normal'
                                    }}
                                    className="w-full h-full px-1 bg-white/80 outline-none border-0"
                                  />
                                ) : (
                                  <span
                                    style={{
                                      color: ov.colorHex || '#0f172a',
                                      fontSize: `${Math.max(10, (ov.fontSize || 13) * renderedScale)}px`,
                                      fontWeight: ov.bold ? 700 : 400,
                                      fontStyle: ov.italic ? 'italic' : 'normal'
                                    }}
                                    className="px-1 truncate w-full"
                                  >
                                    {ov.text}
                                  </span>
                                )
                              )}

                              {ov.kind === 'link' && (
                                <span
                                  style={{
                                    color: ov.colorHex || '#0369a1',
                                    fontSize: `${Math.max(10, (ov.fontSize || 12) * renderedScale)}px`
                                  }}
                                  className="px-1 truncate underline font-medium w-full bg-sky-100/40"
                                >
                                  {ov.text || ov.linkUrl}
                                </span>
                              )}

                              {ov.kind === 'underline' && (
                                <div className="w-full self-end h-[2.5px]" style={{ backgroundColor: ov.colorHex || '#0f766e' }} />
                              )}
                              {ov.kind === 'strikethrough' && (
                                <div className="w-full h-[2.5px]" style={{ backgroundColor: ov.colorHex || '#e11d48' }} />
                              )}
                              {ov.kind === 'line' && (
                                <div className="w-full h-[2.5px]" style={{ backgroundColor: ov.strokeColorHex || ov.colorHex || '#0f172a' }} />
                              )}
                              {ov.kind === 'rect' && (
                                <div className="w-full h-full" style={{ borderColor: ov.strokeColorHex || ov.colorHex || '#0f172a' }} />
                              )}
                              {ov.kind === 'circle' && (
                                <div className="w-full h-full rounded-full" style={{ borderColor: ov.strokeColorHex || ov.colorHex || '#0f172a' }} />
                              )}
                              {ov.kind === 'check' && (
                                <Check className="w-full h-full p-0.5" style={{ color: ov.colorHex || '#0f172a' }} strokeWidth={3} />
                              )}
                              {ov.kind === 'cross' && (
                                <X className="w-full h-full p-0.5" style={{ color: ov.colorHex || '#0f172a' }} strokeWidth={3} />
                              )}
                              {ov.kind === 'dot' && (
                                <div className="w-full h-full flex items-center justify-center">
                                  <div className="w-3/5 h-3/5 rounded-full" style={{ backgroundColor: ov.colorHex || '#0f172a' }} />
                                </div>
                              )}
                              {ov.kind === 'image' && ov.imageDataUrl && (
                                <img
                                  src={ov.imageDataUrl}
                                  alt="PDF graphic overlay"
                                  className="w-full h-full object-contain pointer-events-none"
                                />
                              )}

                              {/* Bottom-right corner resize handle */}
                              {isSelected && (
                                <button
                                  type="button"
                                  aria-label="Resize element"
                                  onMouseDown={(e) => beginOverlayDrag(ov, op.key, 'resize', e)}
                                  className="absolute -right-1.5 -bottom-1.5 w-3.5 h-3.5 rounded-sm bg-[#0f7651] border-2 border-white shadow cursor-nwse-resize z-50"
                                />
                              )}
                            </div>
                          );
                        })}

                        {/* Live Drag-to-Draw Ghost Preview */}
                        {drawBox && drawBox.pageKey === op.key && (
                          <div
                            style={{
                              left: `${Math.min(drawBox.startX, drawBox.currX)}%`,
                              top: `${Math.min(drawBox.startY, drawBox.currY)}%`,
                              width: `${Math.abs(drawBox.currX - drawBox.startX)}%`,
                              height: `${Math.abs(drawBox.currY - drawBox.startY)}%`
                            }}
                            className={`absolute pointer-events-none z-50 border-2 border-dashed border-[#0f7651] ${
                              activeTool === 'highlight'
                                ? 'bg-yellow-300/40'
                                : activeTool === 'whiteout'
                                  ? 'bg-white/90'
                                  : activeTool === 'circle'
                                    ? 'rounded-full bg-emerald-500/10'
                                    : 'bg-emerald-500/10'
                            }`}
                          />
                        )}
                      </div>

                      {/* Centered Bottom "Insert page here" Button (Sejda signature UX) */}
                      <div className="flex justify-center pt-1">
                        <button
                          type="button"
                          onClick={() => insertBlankPageAfter(originalIdx)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-sky-300/80 bg-white text-sky-700 hover:bg-sky-50 text-[11px] font-semibold cursor-pointer shadow-xs"
                        >
                          <FilePlus2 className="w-3.5 h-3.5" />
                          <span>Insert page here</span>
                        </button>
                      </div>
                    </div>
                  );
                })}

                {isLoadingMorePages && (
                  <div className="text-center text-xs font-mono text-slate-600 py-2">
                    Loading pages ({loadProgress.done}/{loadProgress.total})...
                  </div>
                )}
              </div>

              {/* Minimal Right-Edge Quick Rail (Sejda-inspired) */}
              <div className="hidden sm:flex flex-col items-center gap-1.5 bg-[#dde0e4] border-l border-slate-300 p-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowThumbsRail((v) => !v)}
                  title="Toggle page list"
                  className={`p-2 rounded-lg border cursor-pointer ${
                    showThumbsRail ? 'bg-[#e6f4ee] border-[#0f7651] text-[#0f7651]' : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowGuides((g) => !g)}
                  title={showGuides ? 'Hide text hover guides' : 'Show text hover guides'}
                  className={`p-2 rounded-lg border cursor-pointer ${
                    showGuides ? 'bg-[#e6f4ee] border-[#0f7651] text-[#0f7651]' : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {showGuides ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>

              {/* Optional Collapsible Page Jump Strip */}
              {showThumbsRail && (
                <div className="hidden sm:block w-36 bg-[#f1f3f5] border-l border-slate-300 p-2.5 overflow-y-auto max-h-[820px] space-y-2">
                  <div className="text-[10px] font-mono uppercase font-bold text-slate-500">
                    Pages ({activePageOps.length})
                  </div>
                  {activePageOps.map((op, i) => (
                    <button
                      key={op.key}
                      type="button"
                      onClick={() => {
                        setFocusedPageKey(op.key);
                        const el = pageElMapRef.current.get(op.key);
                        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        if (op.sourcePageNumber) loadPageRange(op.sourcePageNumber, op.sourcePageNumber);
                      }}
                      className={`w-full rounded-lg border p-2 text-left text-[11px] font-mono cursor-pointer transition-colors ${
                        focusedPageKey === op.key
                          ? 'border-[#0f7651] bg-[#e6f4ee] text-[#0f7651] font-bold'
                          : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {op.kind === 'blank' ? `Page ${i + 1} (blank)` : `Page ${i + 1}`}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 3. STICKY BOTTOM "Apply changes >" BAR (Sejda's signature unmistakable CTA) */}
            <div className="sticky bottom-0 z-40 bg-[#f6f1e4] border-t border-amber-200 px-4 py-3 flex flex-wrap items-center justify-center gap-3 shadow-lg">
              <button
                type="button"
                disabled={isExporting}
                onClick={() => executeExport(false)}
                className="px-8 py-2.5 rounded-lg bg-[#0f7651] hover:bg-[#0b5e40] disabled:opacity-60 text-white font-bold text-sm inline-flex items-center gap-1.5 shadow-md cursor-pointer transition-colors"
              >
                <span>
                  {isExporting
                    ? 'Applying changes...'
                    : totalChanges > 0
                      ? `Apply changes (${totalChanges})`
                      : 'Apply changes'}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
              {downloadUrl && exportReport && (
                <a
                  href={downloadUrl}
                  download={file.name.replace(/\.pdf$/i, '') + '-edited-fixpdf.pdf'}
                  className="px-6 py-2.5 rounded-lg bg-[#0f3d2e] hover:bg-[#09291e] text-amber-300 font-bold text-sm inline-flex items-center gap-2 shadow-md transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Download PDF ({(exportReport.byteSize / 1024).toFixed(0)} KB)</span>
                </a>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Compact Optional Info Toggle (keeps canvas clean & calm) */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 rounded-xl border border-[#2c6e58] bg-[#132922]/90 text-[11px] text-emerald-100">
        <div className="flex flex-wrap items-center gap-2 font-mono">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>100% browser-local · {quota.tasksUsedThisHour}/{quota.maxTasksPerHour} exports this hr</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowDetails((v) => !v)}
            className="text-amber-300 hover:underline font-semibold cursor-pointer"
          >
            {showDetails ? 'Hide notes' : 'Font & privacy notes'}
          </button>
          <button
            type="button"
            onClick={() => {
              setProModalReason(null);
              setShowProModal(true);
            }}
            className="inline-flex items-center gap-1 text-emerald-200 hover:text-white cursor-pointer"
          >
            <Laptop className="w-3.5 h-3.5" />
            <span>Desktop App</span>
          </button>
        </div>
      </div>

      {showDetails && (
        <div className="rounded-xl border border-[#2c6e58] bg-[#132922]/92 p-4 text-xs text-emerald-100 space-y-1.5 leading-relaxed">
          <div className="flex items-center gap-1.5 font-bold text-amber-300">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>Honest Technical Notes</span>
          </div>
          <p>
            Standard PDF fonts (Helvetica, Times, Courier) approximate embedded proprietary fonts. Use the floating mini-toolbar to fine-tune font family, size, bold/italic, or color right above your active line.
          </p>
          <p>
            Whiteout covers text visually for printing/sharing — for permanent redaction of sensitive content, flatten or use dedicated redaction workflows.
          </p>
        </div>
      )}

      {/* Draw / Type Signature Modal */}
      {showDrawSign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white text-slate-900 p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Create Signature</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSignTab('draw')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                    signTab === 'draw' ? 'bg-[#0f7651] text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Draw
                </button>
                <button
                  type="button"
                  onClick={() => setSignTab('type')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                    signTab === 'type' ? 'bg-[#0f7651] text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Type
                </button>
                <input
                  type="color"
                  value={signInkColor}
                  onChange={(e) => setSignInkColor(e.target.value)}
                  className="w-6 h-6 rounded cursor-pointer border border-slate-300"
                  aria-label="Signature ink color"
                />
              </div>
            </div>

            {signTab === 'draw' ? (
              <div className="rounded-xl bg-slate-50 p-2 border border-slate-300">
                <canvas
                  ref={drawCanvasRef}
                  width={420}
                  height={150}
                  onMouseDown={startDrawSign}
                  onMouseMove={moveDrawSign}
                  onMouseUp={() => setIsDrawingSign(false)}
                  onMouseLeave={() => setIsDrawingSign(false)}
                  onTouchStart={startDrawSign}
                  onTouchMove={moveDrawSign}
                  onTouchEnd={() => setIsDrawingSign(false)}
                  className="w-full h-36 cursor-crosshair touch-none bg-white rounded-lg"
                />
              </div>
            ) : (
              <input
                type="text"
                value={typedSignature}
                onChange={(e) => setTypedSignature(e.target.value)}
                placeholder="Type your full name"
                style={{ fontFamily: 'Georgia, "Times New Roman", serif', color: signInkColor }}
                className="w-full px-4 py-5 rounded-xl border border-slate-300 bg-slate-50 text-3xl italic text-center focus:outline-none focus:border-[#0f7651]"
              />
            )}

            <div className="flex items-center justify-between text-xs">
              {signTab === 'draw' ? (
                <button
                  type="button"
                  onClick={() => {
                    const ctx = drawCanvasRef.current?.getContext('2d');
                    if (ctx && drawCanvasRef.current) {
                      ctx.clearRect(0, 0, drawCanvasRef.current.width, drawCanvasRef.current.height);
                    }
                  }}
                  className="text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Clear
                </button>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowDrawSign(false)}
                  className="px-3.5 py-2 rounded-lg text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={commitSignature}
                  className="px-4 py-2 rounded-lg bg-[#0f7651] hover:bg-[#0b5e40] text-white font-bold cursor-pointer shadow-sm"
                >
                  Save &amp; Place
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
