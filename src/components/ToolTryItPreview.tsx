import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  RotateCcw,
  FileText,
  Image as ImageIcon,
  Code2,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Cpu,
  Layers
} from 'lucide-react';
import { ToolDefinition } from '../types';

interface ToolTryItPreviewProps {
  tool: ToolDefinition;
  hasRealFiles?: boolean;
}

interface SamplePreset {
  id: string;
  label: string;
  inputName: string;
  inputSizeLabel: string;
  inputDetail: string;
  outputName: string;
  outputSizeLabel: string;
  outputDeltaLabel: string;
  outputDetail: string;
  engineSteps: [string, string, string];
  previewType: 'image' | 'pdf' | 'code' | 'audit' | 'palette';
}

function getSafeOutputExt(toFormat: string): string {
  const clean = toFormat.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!clean || clean === 'multi' || clean === 'zip' || clean === 'report' || clean === 'audit') {
    return 'zip';
  }
  if (clean === 'wordrtf' || clean === 'rtf') return 'rtf';
  if (clean === 'markdown' || clean === 'md') return 'md';
  if (clean === 'base64') return 'txt';
  if (clean === 'jpeg') return 'jpg';
  if (clean === 'icopack' || clean === 'ico') return 'ico';
  return clean;
}

function getSafeInputExt(fromFormat: string): string {
  const clean = fromFormat.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!clean || clean === 'multi' || clean === 'urlhtml') return 'png';
  if (clean === 'markdown') return 'md';
  if (clean === 'jpeg') return 'jpg';
  return clean;
}

function buildPresetsForTool(tool: ToolDefinition): SamplePreset[] {
  const inExt = getSafeInputExt(tool.fromFormat);
  const outExt = getSafeOutputExt(tool.toFormat);
  const isPdfTool =
    tool.category === 'pdf-tools' || tool.fromFormat === 'PDF' || tool.toFormat === 'PDF';
  const isDevTool =
    tool.category === 'developer-tools' ||
    ['JSON', 'CSV', 'MD', 'HTML', 'XML', 'CSS', 'BASE64'].includes(tool.toFormat) ||
    ['JSON', 'CSV', 'MD', 'HTML', 'XML', 'TXT'].includes(tool.fromFormat);
  const isAudit = tool.id === 'website-image-audit' || tool.id === 'smart-assistant';
  const isPalette =
    tool.id === 'color-palette-generator' ||
    tool.id === 'image-color-extractor' ||
    tool.id === 'qr-code-generator';

  if (isAudit) {
    return [
      {
        id: 'preset-a',
        label: 'Landing Page Audit',
        inputName: 'https://demo-storefront.example/index.html',
        inputSizeLabel: '18 <img> assets',
        inputDetail: 'DOM + Image header inspection',
        outputName: 'image-audit-report.json',
        outputSizeLabel: 'Est. -64% payload',
        outputDeltaLabel: '12 oversized assets flagged',
        outputDetail: 'WebP/AVIF & width/height recommendations',
        engineSteps: [
          'Parsing DOM <img> & <picture> tags',
          'Checking dimensions, ALT text & codec weights',
          'Generating actionable optimization report'
        ],
        previewType: 'audit'
      },
      {
        id: 'preset-b',
        label: 'Raw HTML Snippet',
        inputName: 'product-gallery-snippet.html',
        inputSizeLabel: '42 KB HTML',
        inputDetail: '9 hero & thumbnail tags',
        outputName: 'gallery-optimization-plan.txt',
        outputSizeLabel: 'Est. -58% LCP',
        outputDeltaLabel: '3 missing ALT attributes found',
        outputDetail: 'Ready-to-apply fix checklist',
        engineSteps: [
          'Sanitizing & tokenizing pasted HTML markup',
          'Measuring layout shift & responsive srcset gaps',
          'Compiling prioritized performance checklist'
        ],
        previewType: 'audit'
      }
    ];
  }

  if (isPalette) {
    return [
      {
        id: 'preset-a',
        label: 'Brand Studio Asset',
        inputName: `studio-cover.${inExt}`,
        inputSizeLabel: '1.45 MB',
        inputDetail: '1920 × 1080 px',
        outputName: tool.id === 'qr-code-generator' ? 'brand-link-qr.svg' : 'palette-tokens.css',
        outputSizeLabel: tool.id === 'qr-code-generator' ? '4.2 KB SVG' : '5 Hex Swatches',
        outputDeltaLabel: 'Vector & token ready',
        outputDetail:
          tool.id === 'qr-code-generator'
            ? 'High-contrast scannable SVG + PNG'
            : '#0F172A · #10B981 · #38BDF8 · #FACC15',
        engineSteps: [
          'Sampling local Canvas pixel buffer',
          'Clustering dominant color & contrast ratios',
          `Exporting crisp ${tool.toFormat} deliverable`
        ],
        previewType: 'palette'
      },
      {
        id: 'preset-b',
        label: 'Mobile App Graphic',
        inputName: `app-splash.${inExt}`,
        inputSizeLabel: '680 KB',
        inputDetail: '1080 × 1080 px',
        outputName: tool.id === 'qr-code-generator' ? 'wifi-access-qr.png' : 'accent-palette.json',
        outputSizeLabel: tool.id === 'qr-code-generator' ? '18 KB PNG' : '6 Swatches',
        outputDeltaLabel: 'Instant local export',
        outputDetail: 'Clean contrast-checked design tokens',
        engineSteps: [
          'Loading sample bitmap into browser memory',
          'Quantizing dominant palette clusters',
          `Packaging ${tool.toFormat} output preview`
        ],
        previewType: 'palette'
      }
    ];
  }

  if (isPdfTool) {
    return [
      {
        id: 'preset-a',
        label: 'Quarterly Report PDF',
        inputName: `quarterly-report-2026.${inExt}`,
        inputSizeLabel: '2.40 MB',
        inputDetail: tool.fromFormat === 'PDF' ? '4 Pages · A4 Vector' : '1600 × 1200 px',
        outputName: `quarterly-report-2026.${outExt}`,
        outputSizeLabel: tool.toFormat === 'PDF' ? '920 KB' : '4 × 380 KB',
        outputDeltaLabel: tool.toFormat === 'PDF' ? '-62% smaller PDF' : '150 DPI crisp output',
        outputDetail: `Processed cleanly as ${tool.toFormat}`,
        engineSteps: [
          `Parsing ${tool.fromFormat} structure in local memory`,
          `Applying ${tool.name} WebAssembly transform`,
          `Verifying clean ${tool.toFormat} output buffer`
        ],
        previewType: 'pdf'
      },
      {
        id: 'preset-b',
        label: 'Signed Contract Draft',
        inputName: `service-agreement.${inExt}`,
        inputSizeLabel: '1.15 MB',
        inputDetail: tool.fromFormat === 'PDF' ? '2 Pages · Print Ready' : '1240 × 1754 px',
        outputName: `service-agreement.${outExt}`,
        outputSizeLabel: tool.toFormat === 'PDF' ? '640 KB' : '2 Pages Ready',
        outputDeltaLabel: 'Zero server upload',
        outputDetail: 'Sharp typography preserved locally',
        engineSteps: [
          `Inspecting ${tool.fromFormat} page geometry & fonts`,
          `Running local ${tool.toFormat} conversion pass`,
          `Building downloadable ${tool.toFormat} result`
        ],
        previewType: 'pdf'
      }
    ];
  }

  if (isDevTool) {
    return [
      {
        id: 'preset-a',
        label: 'API Configuration Sample',
        inputName: `catalog-export.${inExt}`,
        inputSizeLabel: '48 KB',
        inputDetail: '320 structured records',
        outputName: `catalog-export.${outExt}`,
        outputSizeLabel: '36 KB',
        outputDeltaLabel: 'Valid UTF-8 schema',
        outputDetail: `Clean ${tool.toFormat} serialization`,
        engineSteps: [
          `Tokenizing ${tool.fromFormat} syntax tree`,
          `Transforming nodes to ${tool.toFormat} structure`,
          `Formatting validated ${tool.toFormat} output`
        ],
        previewType: 'code'
      },
      {
        id: 'preset-b',
        label: 'Vector / Markup Asset',
        inputName: `hero-icon.${inExt}`,
        inputSizeLabel: '24 KB',
        inputDetail: 'Clean nested nodes',
        outputName: `hero-icon.${outExt}`,
        outputSizeLabel: '14 KB',
        outputDeltaLabel: '-41% footprint',
        outputDetail: `Sanitized ${tool.toFormat} ready for production`,
        engineSteps: [
          `Reading ${tool.fromFormat} payload in memory`,
          'Running deterministic AST minification & transform',
          `Emitting clean ${tool.toFormat} preview`
        ],
        previewType: 'code'
      }
    ];
  }

  return [
    {
      id: 'preset-a',
      label: 'Product Photo Sample',
      inputName: `studio-product-shot.${inExt}`,
      inputSizeLabel: '1.85 MB',
      inputDetail: '2400 × 1600 px',
      outputName: `studio-product-shot.${outExt}`,
      outputSizeLabel: outExt === 'png' || outExt === 'bmp' ? '1.12 MB' : '310 KB',
      outputDeltaLabel:
        outExt === 'png' || outExt === 'bmp' ? 'Lossless alpha ready' : '-83% weight saved',
      outputDetail: `Encoded as crisp ${tool.toFormat}`,
      engineSteps: [
        `Decoding ${tool.fromFormat} pixel buffer in Web Worker`,
        `Resampling & applying ${tool.toFormat} codec profile`,
        `Finalizing ${tool.toFormat} preview & download blob`
      ],
      previewType: 'image'
    },
    {
      id: 'preset-b',
      label: 'UI Icon / Banner',
      inputName: `app-hero-banner.${inExt}`,
      inputSizeLabel: '940 KB',
      inputDetail: '1280 × 720 px',
      outputName: `app-hero-banner.${outExt}`,
      outputSizeLabel: outExt === 'ico' ? '64 KB multi-size' : '215 KB',
      outputDeltaLabel: outExt === 'ico' ? '16px–256px packed' : 'Retina-sharp quality',
      outputDetail: `Browser-local ${tool.toFormat} output`,
      engineSteps: [
        `Inspecting ${tool.fromFormat} color channels`,
        `Executing parallel Canvas ${tool.toFormat} pipeline`,
        `Ready for inspection in ${tool.toFormat}`
      ],
      previewType: 'image'
    }
  ];
}

export const ToolTryItPreview: React.FC<ToolTryItPreviewProps> = ({ tool, hasRealFiles = false }) => {
  const presets = useMemo(() => buildPresetsForTool(tool), [tool]);
  const [selectedPresetIdx, setSelectedPresetIdx] = useState(0);
  const [status, setStatus] = useState<'idle' | 'running' | 'done'>('idle');
  const [progress, setProgress] = useState(0);
  const [isExpanded, setIsExpanded] = useState(!hasRealFiles);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const activePreset = presets[selectedPresetIdx] || presets[0];

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    stopTimer();
    setSelectedPresetIdx(0);
    setStatus('idle');
    setProgress(0);
    setIsExpanded(!hasRealFiles);
    return () => stopTimer();
  }, [tool.id, hasRealFiles]);

  const handleRunSimulation = () => {
    stopTimer();
    setStatus('running');
    setProgress(6);

    let pct = 6;
    timerRef.current = setInterval(() => {
      pct += 7;
      if (pct >= 100) {
        stopTimer();
        setProgress(100);
        setStatus('done');
      } else {
        setProgress(pct);
      }
    }, 110);
  };

  const handleReset = () => {
    stopTimer();
    setStatus('idle');
    setProgress(0);
  };

  const currentStepText =
    status === 'idle'
      ? 'Ready to simulate client-side pipeline'
      : status === 'done'
      ? activePreset.engineSteps[2]
      : progress < 35
      ? activePreset.engineSteps[0]
      : progress < 80
      ? activePreset.engineSteps[1]
      : activePreset.engineSteps[2];

  return (
    <div
      data-adsense-exclude="true"
      className="mb-6 rounded-xl border border-[#d8c6a2] bg-[#fbf7ef] overflow-hidden shadow-sm"
    >
      {/* Top Interactive Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#efe5d2] border-b border-[#d8c6a2]">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-700/15 border border-emerald-700/35 text-[11px] font-mono font-bold text-emerald-800">
            <Sparkles className="w-3 h-3" />
            <span>TRY IT</span>
          </span>
          <div>
            <div className="text-xs sm:text-sm font-bold text-[#1f1b16]">
              Interactive {tool.fromFormat} → {tool.toFormat} Live Simulation
            </div>
            <div className="text-[11px] font-mono text-[#5c4f3d]">
              Preview how {tool.name} processes a sample file before uploading your own
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isExpanded && (
            <>
              <button
                type="button"
                onClick={handleRunSimulation}
                disabled={status === 'running'}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-mono text-xs font-bold transition-colors cursor-pointer ${
                  status === 'running'
                    ? 'bg-[#e7d9be] text-emerald-900 border border-emerald-700/35 cursor-wait'
                    : 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm'
                }`}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>
                  {status === 'running'
                    ? `Simulating ${progress}%`
                    : status === 'done'
                    ? 'Replay Simulation'
                    : 'Try Sample Conversion'}
                </span>
              </button>

              {status !== 'idle' && (
                <button
                  type="button"
                  onClick={handleReset}
                  title="Reset simulation"
                  className="p-1.5 rounded-lg border border-[#cbb68d] bg-white text-[#3d3428] hover:text-[#1f1b16] hover:border-[#9e8352] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </>
          )}

          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#cbb68d] bg-white text-[11px] font-mono text-[#3d3428] hover:text-[#1f1b16] cursor-pointer"
          >
            <span>{isExpanded ? 'Hide' : 'Show'}</span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="p-4 sm:p-5 space-y-4">
          {/* Sample File Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono text-[#5c4f3d]">Sample Input:</span>
              {presets.map((preset, idx) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    stopTimer();
                    setSelectedPresetIdx(idx);
                    setStatus('idle');
                    setProgress(0);
                  }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition-colors cursor-pointer ${
                    selectedPresetIdx === idx
                      ? 'bg-[#e6f0f3] text-[#134252] border border-[#1e5f74]/40 font-semibold'
                      : 'bg-white text-[#5c4f3d] border border-[#d8c6a2] hover:text-[#1f1b16]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-800 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Zero-Upload Demo Preview</span>
            </span>
          </div>

          {/* 3-Column Visual Simulation Stage */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
            {/* Input Mockup */}
            <div className="md:col-span-4 rounded-xl border border-[#d8c6a2] bg-[#f4ebda] p-3.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#5c4f3d]">
                    1. Sample Source
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#e6f0f3] text-[#134252] font-mono text-[10px] font-bold">
                    {tool.fromFormat}
                  </span>
                </div>

                {/* Mini Visual Wireframe Preview */}
                <div className="rounded-lg border border-[#d8c6a2] bg-white p-3 mb-2.5 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#e6f0f3] border border-[#1e5f74]/25 flex items-center justify-center text-[#164e63] shrink-0">
                    {activePreset.previewType === 'pdf' ? (
                      <FileText className="w-5 h-5" />
                    ) : activePreset.previewType === 'code' || activePreset.previewType === 'audit' ? (
                      <Code2 className="w-5 h-5" />
                    ) : activePreset.previewType === 'palette' ? (
                      <Layers className="w-5 h-5" />
                    ) : (
                      <ImageIcon className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-mono font-semibold text-[#1f1b16] truncate">
                      {activePreset.inputName}
                    </div>
                    <div className="text-[11px] font-mono text-[#5c4f3d]">
                      {activePreset.inputSizeLabel} · {activePreset.inputDetail}
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-[10px] font-mono text-[#6d5f49]">
                Ready in client sandbox buffer
              </div>
            </div>

            {/* Engine Processing Pipeline */}
            <div className="md:col-span-4 rounded-xl border border-[#d8c6a2] bg-[#f4ebda] p-3.5 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#5c4f3d] flex items-center gap-1">
                    <Cpu className={`w-3 h-3 ${status === 'running' ? 'text-emerald-700 animate-pulse' : 'text-[#6d5f49]'}`} />
                    <span>2. Local Engine</span>
                  </span>
                  <span className="text-[11px] font-mono font-bold text-emerald-800 tabular-nums">
                    {progress}%
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-[#e0d0b2] overflow-hidden">
                  <div
                    className={`h-2 transition-all duration-150 ${
                      status === 'done'
                        ? 'bg-emerald-700'
                        : status === 'running'
                        ? 'bg-[#164e63]'
                        : 'bg-[#cbb68d]'
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="text-[11px] font-mono text-[#3d3428] leading-snug min-h-[2.2rem] flex items-center gap-1.5">
                  <ArrowRight
                    className={`w-3.5 h-3.5 shrink-0 ${
                      status === 'running'
                        ? 'text-emerald-700 translate-x-0.5 transition-transform'
                        : status === 'done'
                        ? 'text-emerald-700'
                        : 'text-[#8a7b63]'
                    }`}
                  />
                  <span>{currentStepText}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-[10px] font-mono text-[#6d5f49] pt-2 border-t border-[#d8c6a2]">
                <span>Web Worker Thread</span>
                <span className="text-emerald-800 font-medium">100% Private</span>
              </div>
            </div>

            {/* Output Preview */}
            <div
              className={`md:col-span-4 rounded-xl border p-3.5 flex flex-col justify-between transition-colors ${
                status === 'done'
                  ? 'border-[#6eb08d] bg-[#e5f3ec]'
                  : 'border-[#d8c6a2] bg-[#f4ebda]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#5c4f3d]">
                    3. Simulated Result
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-bold ${
                      status === 'done'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#e7d9be] text-[#5c4f3d]'
                    }`}
                  >
                    {tool.toFormat}
                  </span>
                </div>

                {status === 'done' ? (
                  <div className="rounded-lg border border-[#78b896] bg-white p-3 mb-2 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span className="text-xs font-mono font-bold text-[#1f1b16] truncate">
                        {activePreset.outputName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-emerald-800 font-semibold">{activePreset.outputSizeLabel}</span>
                      <span className="text-[#164e63] font-medium">{activePreset.outputDeltaLabel}</span>
                    </div>
                    <div className="text-[11px] font-mono text-[#5c4f3d]">
                      {activePreset.outputDetail}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed border-[#c8b082] bg-white/80 p-3 mb-2 text-center min-h-[4.6rem] flex flex-col items-center justify-center">
                    <span className="text-[11px] font-mono text-[#5c4f3d]">
                      {status === 'running'
                        ? `Encoding ${tool.toFormat} preview...`
                        : `Click "Try Sample Conversion" to preview ${tool.toFormat} output`}
                    </span>
                  </div>
                )}
              </div>

              <div className="text-[10px] font-mono text-[#5c4f3d]">
                {status === 'done'
                  ? 'Simulation complete — drop your real files below!'
                  : 'Visual demonstration only (no real file modified)'}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
