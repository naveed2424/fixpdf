import React, { useState, useRef, useEffect, useMemo, lazy, Suspense } from 'react';
import {
  UploadCloud,
  Download,
  ArrowLeft,
  CheckCircle,
  FileText,
  Sliders,
  Layers,
  Sparkles,
  Archive,
  RefreshCw,
  Info,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  FileCheck,
  Zap,
  AlertTriangle,
  Copy,
  Check,
  BookOpen,
  Calendar,
  ArrowRight,
  ExternalLink,
  BarChart3
} from 'lucide-react';
import { ToolDefinition, ConvertedFile, ConversionSettings } from '../types';
import { TOOL_PRIMARY_BLOG_MAP } from '../data/toolBlogLinks';
import {
  getTranslation,
  getLocalizedTool,
  TOOL_TRANSLATIONS,
  normalizeUiLangCode,
  hasUiDictionary
} from '../data/languages';
import { getLocalizedToolCategory, hasBlogDictionary } from '../data/blogI18n';
import { rescanDomTranslation } from '../services/autoTranslation';
import { getToolDeepGuide, getEnrichedToolSpecs } from '../data/toolContentEnrichment';
import { EDITORIAL_IMAGES } from '../data/editorialAssets';
import { getToolClosestMedia, resolveAbsoluteMediaUrl } from '../utils/toolMediaMapper';
import { SocialShareBar } from './SocialShareBar';
import { ToolReviewsSection } from './ToolReviewsSection';
import { ToolTryItPreview } from './ToolTryItPreview';

import { BatchQueuePanel } from './BatchQueuePanel';
import {
  BatchQueueItem,
  BatchWorkerPool,
  createBatchQueueItem,
  getRecommendedConcurrency,
  revokeConvertedUrls
} from '../services/batchWorkerPool';

const SmartAssistantTool = lazy(() =>
  import('./tools/SmartAssistantTool').then((m) => ({ default: m.SmartAssistantTool }))
);
const WebsiteImageAuditTool = lazy(() =>
  import('./tools/WebsiteImageAuditTool').then((m) => ({ default: m.WebsiteImageAuditTool }))
);
const ImageOptimizationStudio = lazy(() =>
  import('./tools/ImageOptimizationStudio').then((m) => ({ default: m.ImageOptimizationStudio }))
);
const ImageCompressTargetTool = lazy(() =>
  import('./tools/ImageCompressTargetTool').then((m) => ({ default: m.ImageCompressTargetTool }))
);
const SocialMediaResizerTool = lazy(() =>
  import('./tools/SocialMediaResizerTool').then((m) => ({ default: m.SocialMediaResizerTool }))
);
const ExifViewerRemoverTool = lazy(() =>
  import('./tools/ExifViewerRemoverTool').then((m) => ({ default: m.ExifViewerRemoverTool }))
);
const QrCodeTool = lazy(() =>
  import('./tools/QrCodeTool').then((m) => ({ default: m.QrCodeTool }))
);
const ColorPaletteTool = lazy(() =>
  import('./tools/ColorPaletteTool').then((m) => ({ default: m.ColorPaletteTool }))
);
const SvgOptimizerTool = lazy(() =>
  import('./tools/SvgOptimizerTool').then((m) => ({ default: m.SvgOptimizerTool }))
);
const ImageToBase64Tool = lazy(() =>
  import('./tools/ImageToBase64Tool').then((m) => ({ default: m.ImageToBase64Tool }))
);
const FaviconAppIconTool = lazy(() =>
  import('./tools/FaviconAppIconTool').then((m) => ({ default: m.FaviconAppIconTool }))
);
const GifToolsStudio = lazy(() =>
  import('./tools/GifToolsStudio').then((m) => ({ default: m.GifToolsStudio }))
);
const ImageUpscalerTool = lazy(() =>
  import('./tools/ImageUpscalerTool').then((m) => ({ default: m.ImageUpscalerTool }))
);
const OcrExtractTool = lazy(() =>
  import('./tools/OcrExtractTool').then((m) => ({ default: m.OcrExtractTool }))
);
const PdfCompressTool = lazy(() =>
  import('./tools/PdfCompressTool').then((m) => ({ default: m.PdfCompressTool }))
);
const PdfOrganizerTool = lazy(() =>
  import('./tools/PdfOrganizerTool').then((m) => ({ default: m.PdfOrganizerTool }))
);
const PdfSignTool = lazy(() =>
  import('./tools/PdfSignTool').then((m) => ({ default: m.PdfSignTool }))
);
const PdfCropTool = lazy(() =>
  import('./tools/PdfCropTool').then((m) => ({ default: m.PdfCropTool }))
);
const PdfMergeTool = lazy(() =>
  import('./tools/PdfMergeTool').then((m) => ({ default: m.PdfMergeTool }))
);
const PdfSplitTool = lazy(() =>
  import('./tools/PdfSplitTool').then((m) => ({ default: m.PdfSplitTool }))
);
const PdfDeletePagesTool = lazy(() =>
  import('./tools/PdfDeletePagesTool').then((m) => ({ default: m.PdfDeletePagesTool }))
);
const PdfRotateTool = lazy(() =>
  import('./tools/PdfRotateTool').then((m) => ({ default: m.PdfRotateTool }))
);
const PdfWatermarkTool = lazy(() =>
  import('./tools/PdfWatermarkTool').then((m) => ({ default: m.PdfWatermarkTool }))
);
const PdfToTextTool = lazy(() =>
  import('./tools/PdfToTextTool').then((m) => ({ default: m.PdfToTextTool }))
);
const EditPdfTextTool = lazy(() =>
  import('./tools/EditPdfTextTool').then((m) => ({ default: m.EditPdfTextTool }))
);

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

interface DedicatedToolPageProps {
  tool: ToolDefinition;
  allTools: ToolDefinition[];
  currentLang: string;
  onBack: () => void;
  onSelectTool: (tool: ToolDefinition) => void;
  onSelectToolSlug: (slug: string) => void;
  onSelectBlogPost?: (slug: string) => void;
  initialFiles?: File[];
  onConsumeInitialFiles?: () => void;
}

const DIRECT_TOOL_CANONICAL_SLUGS = new Set([
  'smart-assistant',
  'website-image-audit',
  'optimization-studio',
  'compress-image-to-100kb',
  'heic-to-jpg',
  'bulk-image-converter',
  'remove-image-metadata',
  'resize-image-for-instagram',
  'pdf-to-jpg',
  'merge-pdf',
  'edit-pdf-text'
]);

const SPECIALIZED_TOOL_IDS = new Set([
  'smart-assistant',
  'website-image-audit',
  'optimization-studio',
  'compress-image-to-100kb',
  'resize-image-for-instagram',
  'remove-image-metadata',
  'image-exif-stripper',
  'qr-code-generator',
  'color-palette-generator',
  'image-color-extractor',
  'svg-optimizer',
  'image-to-base64',
  'favicon-generator',
  'png-to-ico',
  'app-icon-generator',
  'gif-maker',
  'gif-compressor',
  'image-upscaler',
  'ocr-extract-text',
  'pdf-compress',
  'pdf-organizer',
  'pdf-sign',
  'pdf-crop',
  'pdf-merge',
  'pdf-split',
  'pdf-delete-pages',
  'pdf-rotate',
  'pdf-watermark',
  'pdf-to-text',
  'edit-pdf-text'
]);

const MULTI_INPUT_MERGE_TOOL_IDS = new Set([
  'image-to-pdf',
  'webp-to-pdf',
  'svg-to-pdf',
  'image-collage-grid'
]);

export const DedicatedToolPage: React.FC<DedicatedToolPageProps> = ({
  tool,
  allTools,
  currentLang,
  onBack,
  onSelectTool,
  onSelectToolSlug,
  onSelectBlogPost,
  initialFiles,
  onConsumeInitialFiles
}) => {
  const [queueItems, setQueueItems] = useState<BatchQueueItem[]>([]);
  const [mergeResults, setMergeResults] = useState<ConvertedFile[]>([]);
  const [concurrency, setConcurrency] = useState<number>(() => getRecommendedConcurrency());
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMsg, setProgressMsg] = useState('');
  const [isZipping, setIsZipping] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);
  const [matrixTextArt, setMatrixTextArt] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedAscii, setCopiedAscii] = useState(false);

  const poolRef = useRef<BatchWorkerPool | null>(null);
  const queueRef = useRef<BatchQueueItem[]>([]);
  queueRef.current = queueItems;

  const isMultiMergeTool = MULTI_INPUT_MERGE_TOOL_IDS.has(tool.id);
  const files = queueItems.map((q) => q.file);
  const convertedResults: ConvertedFile[] = isMultiMergeTool
    ? mergeResults
    : queueItems.flatMap((q) => q.results);
  const toolMedia = getToolClosestMedia(tool);
  const absToolImage = resolveAbsoluteMediaUrl(toolMedia.imageUrl);

  const deepGuide = useMemo(() => getToolDeepGuide(tool), [tool]);
  const enrichedSpecs = useMemo(() => getEnrichedToolSpecs(tool), [tool]);
  const linkedBlogCards = useMemo(() => {
    const cards: { slug: string; title: string; readTime: string; isPrimary: boolean; subtitle: string }[] = [];
    const seen = new Set<string>();
    const primary = TOOL_PRIMARY_BLOG_MAP[tool.slug] || TOOL_PRIMARY_BLOG_MAP[tool.id];
    if (primary) {
      seen.add(primary.slug);
      cards.push({
        slug: primary.slug,
        title: primary.title,
        readTime: primary.readTime,
        isPrimary: true,
        subtitle:
          primary.guideCount > 1
            ? `Dedicated guide + ${primary.guideCount - 1} related walkthrough(s) for ${tool.name}.`
            : `Step-by-step engineering guide and benchmarks for ${tool.name}.`
      });
    }
    for (const relSlug of deepGuide.relatedBlogSlugs) {
      if (seen.has(relSlug) || cards.length >= 3) continue;
      seen.add(relSlug);
      const niceTitle = relSlug
        .split('-')
        .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
        .join(' ');
      cards.push({
        slug: relSlug,
        title: niceTitle,
        readTime: 'Guide',
        isPrimary: false,
        subtitle: 'Related workflow walkthrough and privacy best practices.'
      });
    }
    return cards;
  }, [tool.slug, tool.id, tool.name, deepGuide.relatedBlogSlugs]);

  useEffect(() => {
    poolRef.current?.terminateAll();
    poolRef.current = new BatchWorkerPool();
    queueRef.current.forEach((q) => revokeConvertedUrls(q.results));
    revokeConvertedUrls(mergeResults);

    const seeded =
      initialFiles && initialFiles.length > 0 && !SPECIALIZED_TOOL_IDS.has(tool.id)
        ? initialFiles.map((f, idx) => createBatchQueueItem(f, idx))
        : [];
    if (seeded.length > 0 && onConsumeInitialFiles) {
      onConsumeInitialFiles();
    }

    setQueueItems(seeded);
    setMergeResults([]);
    setMatrixTextArt('');
    setErrorMsg(null);
    setProgress(0);
    setProgressMsg('');
    setIsConverting(false);

    const prevTitle = document.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    const prevDesc = metaDesc?.getAttribute('content') || '';

    document.title = deepGuide ? deepGuide.seoTitle : `${tool.name} – Free Browser Tool | fixpdf`;
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        deepGuide ? deepGuide.metaDescription : tool.shortDescription
      );
    }

    const scriptId = 'fixpdf-tool-schema-jsonld';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }

    const canonicalSlugPath = DIRECT_TOOL_CANONICAL_SLUGS.has(tool.slug)
      ? `/${tool.slug}`
      : `/tool/${tool.slug}`;
    const toolUrl = `https://fixpdf.org${canonicalSlugPath}`;
    const graph: any[] = [
      {
        '@type': 'SoftwareApplication',
        '@id': `${toolUrl}#app`,
        name: tool.name,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any (Browser-Based)',
        url: toolUrl,
        ...(absToolImage ? { image: absToolImage } : {}),
        description: deepGuide ? deepGuide.metaDescription : tool.longDescription,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD'
        },
        author: {
          '@type': 'Person',
          name: 'Naveed Afzal',
          jobTitle: 'Administrator, Founder & Lead Writer at fixpdf'
        }
      },
      {
        '@type': 'HowTo',
        name: `How to Convert ${tool.fromFormat} to ${tool.toFormat} with ${tool.name}`,
        step: enrichedSpecs.steps.map((st) => ({
          '@type': 'HowToStep',
          position: st.step,
          name: st.title,
          text: st.description
        }))
      }
    ];

    if (enrichedSpecs.faq.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: enrichedSpecs.faq.map((q) => ({
          '@type': 'Question',
          name: q.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: q.answer
          }
        }))
      });
    }

    if (deepGuide) {
      graph.push({
        '@type': 'TechArticle',
        headline: deepGuide.editorialTitle,
        description: deepGuide.llmSummary,
        ...(absToolImage ? { image: absToolImage } : {}),
        datePublished: deepGuide.publishedDate,
        dateModified: deepGuide.updatedDate,
        keywords: [deepGuide.primaryKeyword, ...deepGuide.longTailKeywords].join(', '),
        author: {
          '@type': 'Person',
          name: 'Naveed Afzal',
          jobTitle: 'Administrator, Founder & Lead Writer at fixpdf'
        },
        publisher: {
          '@type': 'Organization',
          name: 'fixpdf',
          url: 'https://fixpdf.org/'
        }
      });
    }

    scriptEl.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });

    return () => {
      document.title = prevTitle;
      if (metaDesc && prevDesc) metaDesc.setAttribute('content', prevDesc);
      const el = document.getElementById(scriptId);
      if (el) el.remove();
      poolRef.current?.terminateAll();
    };
  }, [tool, deepGuide, enrichedSpecs, absToolImage]);

  const [settings, setSettings] = useState<ConversionSettings>({
    dpi: 150,
    quality: 90,
    scale: 1.0,
    backgroundColor: 'transparent',
    icoSizes: [16, 32, 48, 64],
    svgMode: 'vector-trace',
    colorThreshold: 128,
    matrixDensity: 80,
    matrixCharSet: 'katakana-binary'
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const t = (key: string) => getTranslation(currentLang, key);
  const localized = getLocalizedTool(tool, currentLang);
  const normLang = normalizeUiLangCode(currentLang);
  const hasUiDict = hasUiDictionary(normLang);
  const hasCatDict = hasBlogDictionary(normLang);
  const hasNativeToolTranslation = Boolean(TOOL_TRANSLATIONS[normLang]?.[tool.id]);
  const sharePath = DIRECT_TOOL_CANONICAL_SLUGS.has(tool.slug) ? `/${tool.slug}` : `/tool/${tool.slug}`;
  const shareUrl =
    normLang && normLang !== 'en'
      ? `https://fixpdf.org${sharePath}?lang=${encodeURIComponent(normLang)}`
      : `https://fixpdf.org${sharePath}`;

  useEffect(() => {
    if (normLang !== 'en') {
      rescanDomTranslation(currentLang, 180);
    }
  }, [tool.id, currentLang, normLang, convertedResults.length]);

  const enqueueFiles = (incoming: File[]) => {
    if (incoming.length === 0) return;
    const added = incoming.map((f, idx) => createBatchQueueItem(f, idx));
    setQueueItems((prev) => [...prev, ...added]);
    if (isMultiMergeTool) {
      revokeConvertedUrls(mergeResults);
      setMergeResults([]);
    }
    setMatrixTextArt('');
    setErrorMsg(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      enqueueFiles(Array.from(e.target.files));
      e.target.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      enqueueFiles(Array.from(e.dataTransfer.files));
    }
  };

  const patchQueueItem = (itemId: string, patch: Partial<BatchQueueItem>) => {
    setQueueItems((prev) => prev.map((it) => (it.id === itemId ? { ...it, ...patch } : it)));
  };

  const handleRemoveQueueItem = (itemId: string) => {
    setQueueItems((prev) => {
      const target = prev.find((q) => q.id === itemId);
      if (target) revokeConvertedUrls(target.results);
      return prev.filter((q) => q.id !== itemId);
    });
  };

  const handleClearQueue = () => {
    poolRef.current?.terminateAll();
    queueItems.forEach((q) => revokeConvertedUrls(q.results));
    revokeConvertedUrls(mergeResults);
    setQueueItems([]);
    setMergeResults([]);
    setMatrixTextArt('');
    setErrorMsg(null);
    setProgress(0);
    setProgressMsg('');
  };

  const runMainThreadSingleFile = async (
    item: BatchQueueItem,
    onItemProgress: (pct: number, msg?: string) => void
  ): Promise<{ results: ConvertedFile[] }> => {
    const file = item.file;

    if (
      [
        'pdf-2-up-handout',
        'pdf-to-markdown',
        'pdf-to-json',
        'pdf-to-html',
        'pdf-to-word-rtf',
        'pdf-to-csv',
        'pdf-to-base64',
        'markdown-to-pdf',
        'html-to-pdf',
        'txt-to-pdf',
        'csv-to-pdf',
        'json-to-pdf',
        'json-to-csv',
        'csv-to-json',
        'html-to-markdown'
      ].includes(tool.id)
    ) {
      const extra = await import('../services/extraConvertersEngine');
      if (tool.id === 'pdf-2-up-handout') {
        onItemProgress(50, `Creating 2-up sheets for ${file.name}...`);
        return { results: [await extra.createTwoUpPdf(file)] };
      }
      if (tool.id === 'pdf-to-markdown') {
        return { results: [await extra.convertPdfToMarkdown(file, onItemProgress)] };
      }
      if (tool.id === 'pdf-to-json') {
        return { results: [await extra.convertPdfToJson(file, onItemProgress)] };
      }
      if (tool.id === 'pdf-to-html') {
        return { results: [await extra.convertPdfToHtml(file, onItemProgress)] };
      }
      if (tool.id === 'pdf-to-word-rtf') {
        return { results: [await extra.convertPdfToWordRtf(file, onItemProgress)] };
      }
      if (tool.id === 'pdf-to-csv') {
        return { results: [await extra.convertPdfToCsv(file, onItemProgress)] };
      }
      if (tool.id === 'pdf-to-base64') {
        onItemProgress(55, `Encoding ${file.name}...`);
        return { results: [await extra.convertPdfToBase64(file)] };
      }
      if (tool.id === 'markdown-to-pdf') {
        onItemProgress(55, `Rendering Markdown PDF...`);
        return { results: [await extra.convertMarkdownToPdf(file)] };
      }
      if (tool.id === 'html-to-pdf') {
        onItemProgress(55, `Sanitizing & paginating HTML...`);
        return { results: [await extra.convertHtmlToPdf(file)] };
      }
      if (tool.id === 'txt-to-pdf') {
        onItemProgress(55, `Wrapping text pages...`);
        return { results: [await extra.convertTxtToPdf(file)] };
      }
      if (tool.id === 'csv-to-pdf') {
        onItemProgress(55, `Formatting CSV table grid...`);
        return { results: [await extra.convertCsvToPdf(file)] };
      }
      if (tool.id === 'json-to-pdf') {
        onItemProgress(55, `Formatting JSON to PDF...`);
        return { results: [await extra.convertJsonToPdf(file)] };
      }
      if (tool.id === 'json-to-csv') {
        onItemProgress(55, `Flattening JSON to CSV...`);
        return { results: [await extra.convertJsonToCsv(file)] };
      }
      if (tool.id === 'csv-to-json') {
        onItemProgress(55, `Parsing CSV to JSON...`);
        return { results: [await extra.convertCsvToJson(file)] };
      }
      if (tool.id === 'html-to-markdown') {
        onItemProgress(55, `Converting HTML to Markdown...`);
        return { results: [await extra.convertHtmlToMarkdown(file)] };
      }
    }

    if (
      [
        'png-to-jpg',
        'webp-to-avif',
        'avif-to-webp',
        'gif-to-png',
        'jpg-to-svg',
        'image-round-corners',
        'pdf-blank-page-remover',
        'markdown-to-html',
        'xml-to-json',
        'json-to-xml',
        'svg-to-css-uri'
      ].includes(tool.id)
    ) {
      const b12 = await import('../services/batch12Engine');
      if (tool.id === 'png-to-jpg') return { results: [await b12.convertPngToJpg(file, settings)] };
      if (tool.id === 'webp-to-avif') return { results: [await b12.convertWebpToAvif(file, settings)] };
      if (tool.id === 'avif-to-webp') return { results: [await b12.convertAvifToWebp(file, settings)] };
      if (tool.id === 'gif-to-png') return { results: [await b12.convertGifToPng(file, settings)] };
      if (tool.id === 'jpg-to-svg') return { results: [await b12.vectorizeJpgToSvg(file, settings)] };
      if (tool.id === 'image-round-corners') return { results: [await b12.applyRoundedCornersPng(file, 'rounded')] };
      if (tool.id === 'pdf-blank-page-remover') {
        return { results: [await b12.removeBlankPdfPages(file, onItemProgress)] };
      }
      if (tool.id === 'markdown-to-html') return { results: [await b12.convertMarkdownToHtml(file)] };
      if (tool.id === 'xml-to-json') return { results: [await b12.convertXmlToJson(file)] };
      if (tool.id === 'json-to-xml') return { results: [await b12.convertJsonToXml(file)] };
      if (tool.id === 'svg-to-css-uri') return { results: [await b12.convertSvgToCssUri(file)] };
    }

    if (
      [
        'image-circle-crop',
        'image-pixelate-mosaic',
        'image-brightness-auto-enhance',
        'image-vignette-studio',
        'image-posterize-popart',
        'pdf-reverse-pages',
        'pdf-extract-odd-even',
        'json-formatter-minifier',
        'csv-to-markdown-table',
        'yaml-to-json'
      ].includes(tool.id)
    ) {
      const b13 = await import('../services/batch13Engine');
      if (tool.id === 'image-circle-crop') return { results: [await b13.cropCircleAvatar(file)] };
      if (tool.id === 'image-pixelate-mosaic') return { results: [await b13.applyMosaicPixelate(file)] };
      if (tool.id === 'image-brightness-auto-enhance') return { results: [await b13.applyAutoEnhance(file)] };
      if (tool.id === 'image-vignette-studio') return { results: [await b13.applyVignetteEffect(file)] };
      if (tool.id === 'image-posterize-popart') return { results: [await b13.applyPosterizeEffect(file)] };
      if (tool.id === 'pdf-reverse-pages') return { results: [await b13.reversePdfPages(file, onItemProgress)] };
      if (tool.id === 'pdf-extract-odd-even') return { results: [await b13.extractOddPdfPages(file, onItemProgress)] };
      if (tool.id === 'json-formatter-minifier') return { results: [await b13.formatAndValidateJson(file)] };
      if (tool.id === 'csv-to-markdown-table') return { results: [await b13.convertCsvToMarkdownTable(file)] };
      if (tool.id === 'yaml-to-json') return { results: [await b13.convertYamlToJson(file)] };
    }

    const conv = await import('../services/converterEngine');

    if (tool.id === 'pdf-metadata-editor') {
      onItemProgress(55, `Sanitizing PDF metadata...`);
      return {
        results: [
          await conv.editPdfMetadata(file, {
            title: file.name.replace(/\.[^/.]+$/, ''),
            author: 'fixpdf Local Engine',
            subject: 'Cleaned Document',
            keywords: 'pdf, cleaned, local'
          })
        ]
      };
    }
    if (tool.id === 'pdf-page-numberer') {
      onItemProgress(55, `Applying page numbers...`);
      return { results: [await conv.numberPdfPages(file, 'bottom-center')] };
    }
    if (tool.id === 'pdf-flatten') {
      onItemProgress(55, `Flattening annotations & form fields...`);
      return { results: [await conv.flattenPdf(file)] };
    }
    if (tool.id === 'pdf-page-reorder') {
      onItemProgress(55, `Reversing page order...`);
      return { results: [await conv.reorderPdfPages(file, 'reverse')] };
    }
    if (tool.id === 'pdf-grayscale') {
      return {
        results: [await conv.convertPdfMonochrome(file, 'grayscale', (pct) => onItemProgress(pct, 'Converting to grayscale...'))]
      };
    }
    if (tool.id === 'pdf-invert-colors') {
      return {
        results: [await conv.convertPdfMonochrome(file, 'invert', (pct) => onItemProgress(pct, 'Generating dark-mode PDF...'))]
      };
    }
    if (tool.fromFormat === 'PDF') {
      const toFmtLower = tool.toFormat.toLowerCase();
      const targetFmt: 'png' | 'jpg' | 'svg' | 'webp' | 'bmp' =
        toFmtLower === 'svg'
          ? 'svg'
          : toFmtLower === 'jpg' || toFmtLower === 'jpeg'
          ? 'jpg'
          : toFmtLower === 'webp'
          ? 'webp'
          : toFmtLower === 'bmp'
          ? 'bmp'
          : 'png';

      const pdfPages = await conv.convertPdf(file, targetFmt, settings, (pct, page, total) => {
        onItemProgress(Math.round(15 + pct * 0.8), `Rendering page ${page} of ${total}...`);
      });
      return { results: pdfPages };
    }
    if (tool.id === 'image-matrix-art') {
      onItemProgress(55, `Generating Matrix code art...`);
      const art = await conv.generateMatrixAsciiArt(file, settings.matrixDensity, settings.matrixCharSet);
      return {
        results: [{ ...art.renderedImage, textContent: art.textArt }]
      };
    }
    if (tool.id === 'image-grayscale') {
      return { results: [await conv.applyImageFilter(file, 'grayscale')] };
    }
    if (tool.id === 'image-rotate') {
      return { results: [await conv.applyImageFilter(file, 'rotate-90')] };
    }
    if (tool.id === 'image-crop') {
      return { results: [await conv.applyImageFilter(file, 'crop-center')] };
    }
    if (
      [
        'image-aspect-ratio-padder',
        'image-color-inverter',
        'image-sepia-vintage',
        'image-brightness-contrast',
        'image-threshold-binary',
        'image-blur-redact',
        'image-sharpen-unsharp',
        'image-dpi-density-changer',
        'image-border-polaroid',
        'image-watermark-overlay',
        'image-flip-mirror',
        'image-color-tint-duotone',
        'image-transparent-png-maker'
      ].includes(tool.id)
    ) {
      onItemProgress(55, `Applying ${tool.name}...`);
      return {
        results: [
          await conv.applyAdvancedImageFilter(file, tool.id, {
            ratio: '1:1',
            threshold: settings.colorThreshold || 128
          })
        ]
      };
    }

    return { results: [await conv.convertRasterImage(file, tool.toFormat, settings)] };
  };

  const executeBatchItems = async (targetIds: string[]) => {
    if (targetIds.length === 0) return;
    if (!poolRef.current) poolRef.current = new BatchWorkerPool();

    setIsConverting(true);
    setErrorMsg(null);
    setProgress(10);
    setProgressMsg(`Processing ${targetIds.length} file(s) across ${Math.min(concurrency, targetIds.length)} Worker(s)...`);

    try {
      const summary = await poolRef.current.runBatch({
        itemIdsToProcess: targetIds,
        getItemsSnapshot: () => queueRef.current,
        concurrency,
        buildRequest: (item) => ({
          toolId: tool.id,
          toFormat: tool.toFormat,
          fileName: item.file.name,
          fileSize: item.file.size,
          mimeType: item.file.type || '',
          settings
        }),
        mainThreadFallback: runMainThreadSingleFile,
        onItemPatch: patchQueueItem
      });

      if (summary.cancelled) {
        setProgressMsg('Batch stopped by user');
      } else {
        setProgress(100);
        setProgressMsg('Completed');
      }

      const latestResults = queueRef.current.flatMap((q) => q.results);
      const firstTextResult = latestResults.find((r) => typeof r.textContent === 'string' && r.textContent.length > 0);
      if (firstTextResult?.textContent) {
        const txt = firstTextResult.textContent;
        setMatrixTextArt(
          tool.id !== 'image-matrix-art' && txt.length > 120000
            ? `${txt.slice(0, 120000)}\n\n... [Preview truncated at 120 KB — click Download to save complete file]`
            : txt
        );
      }

      if (summary.failedCount > 0 && summary.completedCount === 0 && !summary.cancelled) {
        const firstErr = queueRef.current.find((q) => q.status === 'failed')?.error;
        if (firstErr) setErrorMsg(firstErr);
      }
    } catch (err: any) {
      console.error('Batch conversion error:', err);
      setErrorMsg(
        err?.message ||
          'Conversion could not complete. Please verify that your file is valid and matches the accepted format.'
      );
    } finally {
      setIsConverting(false);
    }
  };

  const handleConvert = async () => {
    if (queueItems.length === 0) return;

    if (isMultiMergeTool) {
      setIsConverting(true);
      setProgress(25);
      setProgressMsg(`Packaging ${files.length} file(s)...`);
      setErrorMsg(null);
      revokeConvertedUrls(mergeResults);
      setMergeResults([]);

      try {
        const started = performance.now();
        setQueueItems((prev) =>
          prev.map((q) => ({ ...q, status: 'processing', progress: 50, progressMessage: 'Packaging...' }))
        );

        let packaged: ConvertedFile;
        if (tool.id === 'image-to-pdf') {
          const { mergeImagesToPdf } = await import('../services/converterEngine');
          packaged = await mergeImagesToPdf(files);
        } else if (tool.id === 'webp-to-pdf' || tool.id === 'svg-to-pdf') {
          const { convertRasterOrSvgToPdf } = await import('../services/extraConvertersEngine');
          packaged = await convertRasterOrSvgToPdf(files, tool.id === 'svg-to-pdf');
        } else {
          const { buildImageCollageGrid } = await import('../services/batch12Engine');
          packaged = await buildImageCollageGrid(files, settings.backgroundColor);
        }

        const durationMs = Math.max(1, Math.round(performance.now() - started));
        setMergeResults([packaged]);
        setQueueItems((prev) =>
          prev.map((q) => ({ ...q, status: 'completed', progress: 100, progressMessage: 'Included', durationMs }))
        );
        setProgress(100);
        setProgressMsg('Completed');
      } catch (err: any) {
        setQueueItems((prev) =>
          prev.map((q) => ({ ...q, status: 'failed', progress: 0, error: err?.message || 'Packaging failed' }))
        );
        setErrorMsg(err?.message || 'Could not combine selected files.');
      } finally {
        setIsConverting(false);
      }
      return;
    }

    const pendingIds = queueItems
      .filter((q) => q.status === 'queued' || q.status === 'failed' || q.status === 'cancelled')
      .map((q) => q.id);

    if (pendingIds.length > 0) {
      await executeBatchItems(pendingIds);
    } else {
      // Re-run entire queue cleanly (e.g., if user tweaked Quality or DPI settings)
      const allIds = queueItems.map((q) => q.id);
      setQueueItems((prev) =>
        prev.map((q) => {
          revokeConvertedUrls(q.results);
          return { ...q, status: 'queued', progress: 0, results: [], error: undefined };
        })
      );
      await executeBatchItems(allIds);
    }
  };

  const handleRetrySingleItem = async (itemId: string) => {
    patchQueueItem(itemId, { status: 'queued', progress: 0, error: undefined });
    await executeBatchItems([itemId]);
  };

  const handleRetryAllFailed = async () => {
    const failedIds = queueRef.current
      .filter((q) => q.status === 'failed' || q.status === 'cancelled')
      .map((q) => q.id);
    if (failedIds.length === 0) return;
    setQueueItems((prev) =>
      prev.map((q) => (failedIds.includes(q.id) ? { ...q, status: 'queued', progress: 0, error: undefined } : q))
    );
    await executeBatchItems(failedIds);
  };

  const handleCancelBatch = () => {
    poolRef.current?.terminateAll();
    poolRef.current = new BatchWorkerPool();
    setQueueItems((prev) =>
      prev.map((q) =>
        q.status === 'processing' || q.status === 'queued'
          ? { ...q, status: 'cancelled', progress: 0, progressMessage: 'Stopped' }
          : q
      )
    );
    setIsConverting(false);
    setProgressMsg('Batch stopped');
  };

  const handleDownloadSingle = (file: ConvertedFile) => {
    const url = URL.createObjectURL(file.blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.convertedName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const handleDownloadAllZip = async () => {
    if (convertedResults.length === 0) return;
    setIsZipping(true);
    try {
      const { createZipBundle } = await import('../services/converterEngine');
      const zipBlob = await createZipBundle(convertedResults);
      const zipUrl = URL.createObjectURL(zipBlob);
      const link = document.createElement('a');
      link.href = zipUrl;
      link.download = `${tool.slug}-batch-${Date.now()}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(zipUrl), 4000);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to package ZIP archive.');
    } finally {
      setIsZipping(false);
    }
  };

  const renderSpecializedStudio = () => {
    switch (tool.id) {
      case 'smart-assistant':
        return <SmartAssistantTool onSelectToolSlug={onSelectToolSlug} />;
      case 'website-image-audit':
        return <WebsiteImageAuditTool onSelectToolSlug={onSelectToolSlug} />;
      case 'optimization-studio':
        return (
          <ImageOptimizationStudio
            initialFiles={initialFiles}
            onConsumeInitialFiles={onConsumeInitialFiles}
          />
        );
      case 'compress-image-to-100kb':
        return (
          <ImageCompressTargetTool
            initialFiles={initialFiles}
            onConsumeInitialFiles={onConsumeInitialFiles}
          />
        );
      case 'resize-image-for-instagram':
        return <SocialMediaResizerTool />;
      case 'remove-image-metadata':
      case 'image-exif-stripper':
        return <ExifViewerRemoverTool />;
      case 'qr-code-generator':
        return <QrCodeTool />;
      case 'color-palette-generator':
      case 'image-color-extractor':
        return <ColorPaletteTool />;
      case 'svg-optimizer':
        return <SvgOptimizerTool />;
      case 'image-to-base64':
        return <ImageToBase64Tool />;
      case 'favicon-generator':
      case 'png-to-ico':
        return <FaviconAppIconTool initialMode="favicon" />;
      case 'app-icon-generator':
        return <FaviconAppIconTool initialMode="app-icons" />;
      case 'gif-maker':
        return <GifToolsStudio initialMode="maker" />;
      case 'gif-compressor':
        return <GifToolsStudio initialMode="compressor" />;
      case 'image-upscaler':
        return <ImageUpscalerTool />;
      case 'ocr-extract-text':
        return <OcrExtractTool />;
      case 'pdf-compress':
        return <PdfCompressTool />;
      case 'pdf-organizer':
        return <PdfOrganizerTool />;
      case 'pdf-sign':
        return <PdfSignTool onBack={onBack} embedded />;
      case 'pdf-crop':
        return <PdfCropTool onBack={onBack} embedded />;
      case 'pdf-merge':
        return <PdfMergeTool onBack={onBack} embedded />;
      case 'pdf-split':
        return <PdfSplitTool onBack={onBack} embedded />;
      case 'pdf-delete-pages':
        return <PdfDeletePagesTool onBack={onBack} embedded />;
      case 'pdf-rotate':
        return <PdfRotateTool onBack={onBack} embedded />;
      case 'pdf-watermark':
        return <PdfWatermarkTool onBack={onBack} embedded />;
      case 'pdf-to-text':
        return <PdfToTextTool onBack={onBack} embedded />;
      case 'edit-pdf-text':
        return <EditPdfTextTool onBack={onBack} onSelectToolSlug={onSelectToolSlug} embedded />;
      default:
        return null;
    }
  };

  const relatedTools = allTools
    .filter((x) => x.id !== tool.id && (x.fromFormat === tool.fromFormat || x.toFormat === tool.toFormat || x.category === tool.category))
    .slice(0, 3);

  const processingLabel =
    tool.processingMode === 'network-fetch' || tool.processingMode === 'optional-network'
      ? 'Network URL Fetch (SSRF-Protected)'
      : tool.processingMode === 'browser-local-plus-cdn'
      ? 'Local WASM + Language Dictionary Fetch'
      : 'Browser-Local (Zero Upload)';

  return (
    <article className="py-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      {/* Breadcrumb Navigation */}
      <nav className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 mb-6">
        <button
          onClick={onBack}
          className="hover:text-blue-600 dark:hover:text-sky-400 transition-colors inline-flex items-center gap-1.5 cursor-pointer bg-white dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
          <span className={hasUiDict ? 'notranslate' : ''} translate={hasUiDict ? 'no' : 'yes'}>{t('backToAll')}</span>
        </button>
        <span>/</span>
        <span className={hasCatDict ? 'notranslate' : ''} translate={hasCatDict ? 'no' : 'yes'}>
          {getLocalizedToolCategory(tool.category, currentLang, tool.categoryName)}
        </span>
        <span>/</span>
        <span
          className={`text-slate-900 dark:text-white font-semibold ${hasNativeToolTranslation ? 'notranslate' : ''}`}
          translate={hasNativeToolTranslation ? 'no' : 'yes'}
        >
          {localized.name}
        </span>
      </nav>

      {/* Main Tool Header with Closest Visual Preview */}
      <header className="mb-8 p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <h1
                className={`text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight ${hasNativeToolTranslation ? 'notranslate' : ''}`}
                translate={hasNativeToolTranslation ? 'no' : 'yes'}
              >
                {localized.name}
              </h1>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{processingLabel}</span>
              </span>
            </div>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
              {tool.longDescription}
            </p>

            <div className="mt-4 p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-950/25 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
              <strong className="text-emerald-700 dark:text-emerald-400 font-mono uppercase tracking-wider text-[11px] mr-1.5">
                Direct Answer:
              </strong>
              <span>{enrichedSpecs.directAnswer}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-500 dark:text-slate-400 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <span>
                Input: <strong className="text-slate-900 dark:text-white">{tool.fromFormat}</strong>
              </span>
              <span>·</span>
              <span>
                Output: <strong className="text-blue-600 dark:text-sky-400">{tool.toFormat}</strong>
              </span>
              {tool.maxRecommendedSizeMb && (
                <>
                  <span>·</span>
                  <span>Recommended max: {tool.maxRecommendedSizeMb} MB per batch</span>
                </>
              )}
              <span>·</span>
              <span>
                Author: <strong className="text-slate-800 dark:text-slate-200">Naveed Afzal</strong>
              </span>
              <span>·</span>
              <span>
                Updated: <time dateTime={deepGuide.updatedDate} className="text-emerald-700 dark:text-emerald-400 font-semibold">{deepGuide.updatedDate}</time>
              </span>
            </div>

            <SocialShareBar
              url={shareUrl}
              title={localized.name}
              description={localized.shortDescription || tool.shortDescription}
              className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800"
            />
          </div>

          <figure className="lg:col-span-4 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 shadow-sm">
            <img
              src={toolMedia.imageUrl}
              alt={toolMedia.alt}
              loading="eager"
              referrerPolicy="no-referrer"
              className="w-full h-44 sm:h-48 object-cover block"
            />
            <figcaption className="px-3 py-2 text-[11px] font-mono text-slate-300 bg-slate-950/95 border-t border-slate-800 leading-snug">
              {toolMedia.caption}
            </figcaption>
          </figure>
        </div>
      </header>

      {/* Interactive Tool Workspace */}
      <section
        data-adsense-exclude="true"
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-md mb-12 text-slate-900 dark:text-slate-100"
      >
        <ToolTryItPreview tool={tool} hasRealFiles={files.length > 0} />

        {SPECIALIZED_TOOL_IDS.has(tool.id) ? (
          <Suspense
            fallback={
              <div className="py-12 text-center text-xs font-mono text-emerald-400">
                Loading {tool.name} studio...
              </div>
            }
          >
            {renderSpecializedStudio()}
          </Suspense>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Zap className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                <span>Interactive Conversion Studio</span>
              </h2>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                Free · Client-Side
              </span>
            </div>

            {errorMsg && (
              <div className="mb-5 p-3.5 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-950/30 text-xs text-rose-700 dark:text-rose-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Dropzone */}
            <div
              data-adsense-exclude="true"
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingOver(true);
              }}
              onDragLeave={() => setIsDraggingOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`rounded-xl border-2 border-dashed p-8 text-center transition-all cursor-pointer group mb-6 ${
                isDraggingOver
                  ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/20 scale-[1.01]'
                  : 'border-blue-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60 hover:border-blue-500'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept={tool.acceptedFileTypes.join(',')}
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="flex flex-col items-center justify-center gap-2">
                <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center group-hover:scale-105 transition-transform">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {files.length === 0
                    ? t('dropTitle')
                    : `${files.length} file(s) staged — drop or click to add more`}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                  Accepted: {tool.acceptedFileTypes.join(', ')} · Parallel Web Worker Queue
                </p>
              </div>
            </div>

            {/* Parallel Batch Queue */}
            <BatchQueuePanel
              items={queueItems}
              isRunning={isConverting}
              concurrency={concurrency}
              onChangeConcurrency={setConcurrency}
              onAddMoreFiles={() => fileInputRef.current?.click()}
              onRemoveItem={handleRemoveQueueItem}
              onRetryItem={handleRetrySingleItem}
              onRetryAllFailed={handleRetryAllFailed}
              onCancelBatch={handleCancelBatch}
              onClearQueue={handleClearQueue}
              onDownloadSingle={handleDownloadSingle}
              isMultiInputMergeTool={isMultiMergeTool}
              clearLabel={t('clearQueue')}
              queueTitle={t('inputQueue')}
            />

            {/* Tool Options */}
            {(tool.options.supportsDpi || tool.options.supportsBackground || tool.options.supportsQuality) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 mb-6 text-xs font-mono">
                {tool.options.supportsDpi && (
                  <div className="space-y-1.5">
                    <label className="text-slate-800 dark:text-slate-200 flex items-center gap-1.5 font-semibold">
                      <Sliders className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
                      <span>{t('dpi')}:</span>
                    </label>
                    <div className="grid grid-cols-3 gap-1">
                      {[
                        { label: '72 (Web)', val: 72 },
                        { label: '150 (Med)', val: 150 },
                        { label: '300 (Print)', val: 300 }
                      ].map((dpiOpt) => (
                        <button
                          key={dpiOpt.val}
                          type="button"
                          onClick={() => setSettings({ ...settings, dpi: dpiOpt.val })}
                          className={`p-1.5 rounded-lg text-center transition-colors cursor-pointer ${
                            settings.dpi === dpiOpt.val
                              ? 'bg-blue-600 text-white font-bold'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {dpiOpt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {tool.options.supportsBackground && (
                  <div className="space-y-1.5">
                    <label className="text-slate-800 dark:text-slate-200 flex items-center gap-1.5 font-semibold">
                      <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
                      <span>{t('background')}:</span>
                    </label>
                    <div className="grid grid-cols-2 gap-1">
                      <button
                        type="button"
                        onClick={() => setSettings({ ...settings, backgroundColor: 'transparent' })}
                        className={`p-1.5 rounded-lg text-center transition-colors cursor-pointer ${
                          settings.backgroundColor === 'transparent'
                            ? 'bg-blue-600 text-white font-bold'
                            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {t('transparent')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSettings({ ...settings, backgroundColor: 'white' })}
                        className={`p-1.5 rounded-lg text-center transition-colors cursor-pointer ${
                          settings.backgroundColor === 'white'
                            ? 'bg-blue-600 text-white font-bold'
                            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {t('white')}
                      </button>
                    </div>
                  </div>
                )}

                {tool.options.supportsQuality && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-slate-800 dark:text-slate-200">
                      <label className="flex items-center gap-1.5 font-semibold">
                        <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
                        <span>{t('quality')}:</span>
                      </label>
                      <span className="text-blue-600 dark:text-sky-400 font-bold tabular-nums">
                        {settings.quality}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="30"
                      max="100"
                      step="5"
                      value={settings.quality}
                      onChange={(e) => setSettings({ ...settings, quality: parseInt(e.target.value, 10) })}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Action Row */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                Processed locally on background Web Workers ({concurrency} concurrent threads)
              </span>

              <button
                onClick={handleConvert}
                disabled={files.length === 0 || isConverting}
                className={`w-full sm:w-auto px-7 py-3 rounded-xl font-mono text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  files.length === 0 || isConverting
                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
                }`}
              >
                {isConverting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{progressMsg || t('converting')}</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    <span>
                      {queueItems.some((q) => q.status === 'queued')
                        ? `${t('convertNow')} (${queueItems.filter((q) => q.status === 'queued').length})`
                        : convertedResults.length > 0 && !isMultiMergeTool
                        ? `Reprocess Batch (${files.length})`
                        : t('convertNow')}
                    </span>
                  </>
                )}
              </button>
            </div>

            {isConverting && isMultiMergeTool && (
              <div className="mt-4 space-y-1">
                <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div className="bg-blue-600 h-2 transition-all duration-300" style={{ width: `${progress}%` }} />
                </div>
                <div className="flex justify-between text-[11px] font-mono text-slate-500">
                  <span>{progressMsg}</span>
                  <span className="tabular-nums">{progress}%</span>
                </div>
              </div>
            )}

            {/* Results */}
            {convertedResults.length > 0 && (
              <div className="mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      <span>
                        {t('readyForDownload')} ({convertedResults.length})
                      </span>
                    </h4>
                  </div>

                  {convertedResults.length > 1 && (
                    <button
                      onClick={handleDownloadAllZip}
                      disabled={isZipping}
                      className="flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 font-mono text-xs font-semibold cursor-pointer"
                    >
                      <Archive className="w-4 h-4" />
                      <span>{isZipping ? 'Packaging ZIP...' : t('downloadAllZip')}</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {convertedResults.map((res) => (
                    <div
                      key={res.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 flex flex-col justify-between"
                    >
                      <div className="relative aspect-video rounded-lg bg-white dark:bg-slate-900 overflow-hidden mb-3 border border-slate-200 dark:border-slate-800 flex items-center justify-center p-1">
                        <img src={res.previewUrl} alt={res.convertedName} className="max-h-full max-w-full object-contain" />
                        {res.pageNumber && (
                          <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-slate-900/80 text-white font-mono text-[10px]">
                            Page {res.pageNumber}
                          </span>
                        )}
                      </div>

                      <div>
                        <div className="font-mono text-xs text-slate-900 dark:text-white truncate font-semibold mb-1">
                          {res.convertedName}
                        </div>
                        <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 mb-2 tabular-nums">
                          <span>{formatFileSize(res.convertedSize)}</span>
                          {res.width && res.height && (
                            <span>
                              {res.width} × {res.height} px
                            </span>
                          )}
                        </div>
                        {res.note && (
                          <p className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 mb-2.5 leading-snug">
                            {res.note}
                          </p>
                        )}
                      </div>

                      <button
                        onClick={() => handleDownloadSingle(res)}
                        className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-mono text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span className={hasUiDict ? 'notranslate' : ''} translate={hasUiDict ? 'no' : 'yes'}>{t('download')}</span>
                      </button>
                    </div>
                  ))}
                </div>

                {matrixTextArt && (
                  <div className="mt-6 p-4 rounded-xl bg-slate-900 border border-slate-700">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono text-emerald-400 font-bold">
                        {tool.id === 'image-matrix-art'
                          ? 'Terminal ASCII Text Art'
                          : `Extracted ${tool.toFormat} Output Preview`}
                      </span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(matrixTextArt);
                          setCopiedAscii(true);
                          setTimeout(() => setCopiedAscii(false), 2000);
                        }}
                        className="text-xs font-mono text-emerald-300 inline-flex items-center gap-1 hover:text-white cursor-pointer"
                      >
                        {copiedAscii ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>
                          {copiedAscii ? 'Copied' : tool.id === 'image-matrix-art' ? 'Copy ASCII' : 'Copy Output'}
                        </span>
                      </button>
                    </div>
                    <pre
                      className={`${
                        tool.id === 'image-matrix-art' ? 'text-[7px] leading-tight' : 'text-xs leading-relaxed whitespace-pre-wrap break-words'
                      } font-mono text-emerald-300 overflow-x-auto max-h-72 p-3 bg-black/60 rounded`}
                    >
                      {matrixTextArt}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </section>

      {/* Honest Limitations & Troubleshooting Disclosures */}
      {(tool.limitations?.length || tool.troubleshooting?.length) && (
        <section className="mb-10 grid grid-cols-1 md:grid-cols-2 gap-5">
          {tool.limitations && tool.limitations.length > 0 && (
            <div className="p-5 rounded-2xl border border-amber-200 dark:border-amber-800/40 bg-amber-50/70 dark:bg-amber-950/20">
              <h2 className="text-sm font-bold text-amber-900 dark:text-amber-200 mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Known Limitations</span>
              </h2>
              <ul className="space-y-1.5 text-xs text-amber-900/90 dark:text-amber-200/90 list-disc pl-4 leading-relaxed">
                {tool.limitations.map((lim, i) => (
                  <li key={i}>{lim}</li>
                ))}
              </ul>
            </div>
          )}

          {tool.troubleshooting && tool.troubleshooting.length > 0 && (
            <div className="p-5 rounded-2xl border border-blue-200 dark:border-slate-800 bg-blue-50/70 dark:bg-slate-900">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                <Info className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                <span>Troubleshooting Tips</span>
              </h2>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4 leading-relaxed">
                {tool.troubleshooting.map((tip, i) => (
                  <li key={i}>
                    {typeof tip === 'string' ? (
                      tip
                    ) : (
                      <>
                        <strong>{tip.issue}:</strong> {tip.fix}
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Which Problems This Tool Solves */}
      <section className="mb-10">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />
          <span>Which Problems Does {localized.name} Solve?</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
          <strong className="text-slate-900 dark:text-white">Direct Answer:</strong> {localized.name} eliminates {tool.fromFormat} to {tool.toFormat} compatibility barriers, manual quality loss, and third-party server upload exposure in one browser tab.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {enrichedSpecs.problemsSolved.map((item, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-amber-500 font-bold">
                  Problem 0{idx + 1}
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {item.problem}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  <strong className="text-slate-700 dark:text-slate-300">Cause:</strong> {item.whyItHappens}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-emerald-700 dark:text-emerald-300 leading-relaxed">
                <strong className="text-emerald-800 dark:text-emerald-200">fixpdf Solution:</strong> {item.solution}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Who Can Use */}
      <section className="mb-10">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
          <Info className="w-5 h-5 text-blue-600 dark:text-sky-400" />
          <span>{t('whoCanUse')} — Who Uses {localized.name}?</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
          <strong className="text-slate-900 dark:text-white">Direct Answer:</strong> Web engineers, designers, compliance teams, and everyday users rely on {localized.name} when converting {tool.fromFormat} to {tool.toFormat} privately without desktop software.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {enrichedSpecs.whoCanUse.map((item, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs"
            >
              <h3 className="text-sm font-bold text-blue-700 dark:text-sky-400 mb-1.5">{item.persona}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{item.useCase}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Where To Use */}
      <section className="mb-10">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
          <FileCheck className="w-5 h-5 text-blue-600 dark:text-sky-400" />
          <span>{t('whereToUse')} — Where Should You Use {localized.name} Outputs?</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
          <strong className="text-slate-900 dark:text-white">Direct Answer:</strong> Exported {tool.toFormat} assets work seamlessly across production websites, client email packets, CMS uploads, print layouts, and archival folders.
        </p>
        <div className="space-y-3">
          {enrichedSpecs.whereToUse.map((item, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="font-semibold text-sm text-slate-900 dark:text-white">{item.scenario}</div>
              <div className="text-xs text-slate-600 dark:text-slate-400 sm:max-w-md sm:text-right">{item.benefit}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Steps */}
      <section className="mb-10">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
          {t('howToConvert')} — How Do You Use {localized.name} ({tool.fromFormat} → {tool.toFormat})?
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
          <strong className="text-slate-900 dark:text-white">Direct Answer:</strong> Load your {tool.fromFormat} files into the studio above, adjust quality or DPI options if needed, and download your converted {tool.toFormat} output locally.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {enrichedSpecs.steps.map((st) => (
            <div
              key={st.step}
              className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs"
            >
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-mono font-bold flex items-center justify-center text-xs mb-4">
                0{st.step}
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">{st.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{st.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Format Comparison */}
      <section className="mb-10">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
          {t('formatComparison')} — What Is the Difference Between {tool.fromFormat} and {tool.toFormat}?
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
          <strong className="text-slate-900 dark:text-white">Direct Answer:</strong> Comparing {tool.fromFormat} against {tool.toFormat} clarifies compression density, transparency support, vector scaling, and browser playback compatibility.
        </p>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-bold">
                <th className="p-3.5">Feature</th>
                <th className="p-3.5">Source: {tool.fromFormat}</th>
                <th className="p-3.5">Target: {tool.toFormat}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {tool.formatComparison.map((row, idx) => (
                <tr key={idx}>
                  <td className="p-3.5 font-semibold text-slate-900 dark:text-white">{row.feature}</td>
                  <td className="p-3.5">{row.fromVal}</td>
                  <td className="p-3.5 text-blue-600 dark:text-sky-400 font-semibold">{row.toVal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Verified Engineering Benchmarks & Authoritative Standards */}
      <section className="mb-10">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-emerald-500 shrink-0" />
          <span>What Are the Verified Technical Benchmarks for {localized.name}?</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
          <strong className="text-slate-900 dark:text-white">Direct Answer:</strong> Verified across Chrome, Safari, Firefox, and Edge, {localized.name} logs zero server file transfers for local pipelines and supports batch workloads up to {tool.maxRecommendedSizeMb || 60} MB per session.
        </p>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mb-5">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-bold">
                <th className="p-3.5">Verified Metric</th>
                <th className="p-3.5">fixpdf Measured Architecture</th>
                <th className="p-3.5">Standards &amp; Browser Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {enrichedSpecs.verifiedBenchmarks.map((row, idx) => (
                <tr key={idx}>
                  <td className="p-3.5 font-semibold text-slate-900 dark:text-white">{row.metric}</td>
                  <td className="p-3.5 text-emerald-700 dark:text-emerald-400 font-semibold">{row.fixpdfValue}</td>
                  <td className="p-3.5">{row.standardReference}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {enrichedSpecs.authoritativeSpecs.length > 0 && (
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-mono">
            <h3 className="text-slate-600 dark:text-slate-400 font-bold uppercase mb-3 text-[11px]">
              Authoritative Standards &amp; Engineering References
            </h3>
            <ul className="space-y-2">
              {enrichedSpecs.authoritativeSpecs.map((spec, idx) => (
                <li key={idx} className="flex items-center justify-between gap-3 text-slate-700 dark:text-slate-300">
                  <a
                    href={spec.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-blue-600 dark:text-sky-400 hover:underline"
                  >
                    <span>{spec.title}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                  <span className="text-[11px] text-slate-400 shrink-0 hidden sm:inline">{spec.authority}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* FAQ */}
      <section className="mb-10">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
          {t('faqTitle')} — Frequently Asked Questions About {localized.name}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
          <strong className="text-slate-900 dark:text-white">Direct Answer:</strong> These Q&amp;As summarize privacy guarantees, format quality settings, and browser requirements for {localized.name}.
        </p>
        <div className="space-y-3">
          {enrichedSpecs.faq.map((item, idx) => {
            const isOpen = expandedFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
              >
                <button
                  onClick={() => setExpandedFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between p-4 text-left font-semibold text-sm text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-sky-400 cursor-pointer"
                >
                  <span>{item.question}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Worldwide Community Reviews */}
      <div data-adsense-exclude="true">
        <ToolReviewsSection tool={tool} />
      </div>

      {/* Deep E-E-A-T, SEO & LLM Reference Guide */}
      {deepGuide && (
        <section
          aria-label="In-Depth Technical Documentation"
          className="mb-12 rounded-2xl border border-emerald-500/25 bg-slate-900/95 p-6 sm:p-8 shadow-md space-y-6"
        >
          {/* E-E-A-T Author & Review Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
            <div className="flex items-center gap-3.5">
              <img
                src={EDITORIAL_IMAGES.authorAvatar}
                alt="Naveed Afzal — Administrator, Founder & Lead Writer at fixpdf"
                className="w-12 h-12 rounded-full object-cover border border-emerald-400/50 shrink-0"
              />
              <div>
                <div className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
                  <span>Naveed Afzal</span>
                  <span className="text-[11px] font-mono text-emerald-300 bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded-md">
                    Verified Technical Guide
                  </span>
                </div>
                <div className="text-xs text-slate-400">
                  Administrator, Founder &amp; Lead Writer at fixpdf
                </div>
              </div>
            </div>

            <div className="text-xs font-mono text-slate-400 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                <span>Updated: {deepGuide.updatedDate}</span>
              </span>
              <span>·</span>
              <span className="text-emerald-400">{deepGuide.primaryKeyword}</span>
            </div>
          </div>

          {/* LLM / AI Overview Direct Summary & Key Takeaways */}
          <div className="rounded-xl border border-emerald-500/30 bg-slate-950/80 p-5 space-y-3">
            <div className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-bold flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              <span>Quick Technical Reference &amp; Summary</span>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed font-medium">
              {deepGuide.llmSummary}
            </p>
            <div className="pt-2 border-t border-slate-800/80">
              <div className="text-xs font-mono text-slate-400 mb-2">Key Technical Takeaways:</div>
              <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-5 leading-relaxed">
                {deepGuide.keyTakeaways.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Full 750+ Word Deep Editorial Body */}
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mb-4">
              {deepGuide.editorialTitle}
            </h2>
            <div
              className="space-y-4 text-sm text-slate-300 leading-relaxed [&_h2]:text-lg [&_h2]:sm:text-xl [&_h2]:font-bold [&_h2]:text-white [&_h2]:mt-7 [&_h2]:mb-2 [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-emerald-300 [&_h3]:mt-5 [&_p]:leading-relaxed [&_strong]:text-white [&_code]:font-mono [&_code]:text-xs [&_code]:bg-slate-950 [&_code]:text-emerald-300 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded"
              dangerouslySetInnerHTML={{ __html: deepGuide.content }}
            />
          </div>

          {/* Review Verification & Long-Tail Topic Tags */}
          <div className="pt-5 border-t border-slate-800 space-y-3">
            <div className="text-xs text-slate-400 font-mono">
              <strong className="text-emerald-400">Verification Note:</strong> {deepGuide.reviewerNote}
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
                Related Long-Tail Search Topics
              </div>
              <div className="flex flex-wrap gap-2">
                {enrichedSpecs.longTailKeywords.map((kw, i) => (
                  <span
                    key={i}
                    className="text-[11px] font-mono text-slate-300 bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-md"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          </div>

        </section>
      )}

      {/* Dedicated Tool Blog Post & Recommended Guides (bidirectional internal link bridge) */}
      {linkedBlogCards.length > 0 && (
        <section data-adsense-exclude="true" className="mb-10 p-6 rounded-2xl border border-slate-800 bg-slate-900/70">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-400" />
            <span>Dedicated Blog Post &amp; Engineering Guides for {localized.name}</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {linkedBlogCards.map((bp) => {
              const isPrimaryMatch = bp.isPrimary;
              return (
                <button
                  key={bp.slug}
                  type="button"
                  onClick={() => {
                    if (onSelectBlogPost) {
                      onSelectBlogPost(bp.slug);
                    } else {
                      window.history.pushState({}, '', `/blog/${bp.slug}`);
                      window.dispatchEvent(new PopStateEvent('popstate'));
                    }
                  }}
                  className={`text-left p-4 rounded-xl border ${
                    isPrimaryMatch
                      ? 'border-emerald-500/50 bg-slate-950/95'
                      : 'border-slate-800 bg-slate-950/80'
                  } hover:border-emerald-400 transition-colors cursor-pointer group flex flex-col justify-between gap-2.5`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-emerald-400 tabular-nums">{bp.readTime}</span>
                      {isPrimaryMatch && (
                        <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/40 text-emerald-300">
                          Dedicated Guide
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors line-clamp-2">
                      {bp.title}
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">
                      {bp.subtitle}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-sky-400">
                    <span>{isPrimaryMatch ? 'Read dedicated blog post' : 'Read full guide'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Related Tools */}
      {relatedTools.length > 0 && (
        <section data-adsense-exclude="true" className="pt-6 border-t border-slate-200 dark:border-slate-800">
          <h2 className={`text-lg font-bold text-slate-900 dark:text-white mb-4 ${hasUiDict ? 'notranslate' : ''}`} translate={hasUiDict ? 'no' : 'yes'}>{t('relatedTools')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {relatedTools.map((rt) => {
              const rLocalized = getLocalizedTool(rt, currentLang);
              const hasRelNative = Boolean(TOOL_TRANSLATIONS[normLang]?.[rt.id]);
              return (
                <div
                  key={rt.id}
                  onClick={() => onSelectTool(rt)}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-400 transition-colors cursor-pointer group"
                >
                  <div className="font-mono text-xs text-blue-600 dark:text-sky-400 font-bold mb-1">
                    {rt.fromFormat} → {rt.toFormat}
                  </div>
                  <div
                    className={`font-bold text-sm text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-sky-400 transition-colors line-clamp-1 ${hasRelNative ? 'notranslate' : ''}`}
                    translate={hasRelNative ? 'no' : 'yes'}
                  >
                    {rLocalized.name}
                  </div>
                  <p
                    className={`text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 ${hasRelNative ? 'notranslate' : ''}`}
                    translate={hasRelNative ? 'no' : 'yes'}
                  >
                    {rLocalized.shortDescription}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
};
