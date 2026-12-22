import React from 'react';
import { X, ShieldCheck, Laptop, Sparkles, Mail, CheckCircle2, ArrowRight } from 'lucide-react';
import { PDF_FREE_TIER_LIMITS } from '../services/pdfQuota';

interface PdfProModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinueFree?: () => void;
  tasksUsedThisHour: number;
  minutesUntilReset: number;
  triggerReason?: string | null;
}

export const PdfProModal: React.FC<PdfProModalProps> = ({
  isOpen,
  onClose,
  onContinueFree,
  tasksUsedThisHour,
  minutesUntilReset,
  triggerReason
}) => {
  if (!isOpen) return null;

  const isLimitHit = tasksUsedThisHour >= PDF_FREE_TIER_LIMITS.maxTasksPerHour;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="fixpdf-pro-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-slate-950 text-slate-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 p-6 border-b border-slate-800 bg-slate-900/70">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-emerald-400 font-semibold">
              <Laptop className="w-3.5 h-3.5" />
              <span>Free Browser Tier &amp; Offline Desktop Preview</span>
            </div>
            <h2 id="fixpdf-pro-modal-title" className="text-xl font-extrabold text-white tracking-tight">
              {isLimitHit
                ? `You've used ${tasksUsedThisHour}/${PDF_FREE_TIER_LIMITS.maxTasksPerHour} free exports this hour`
                : 'fixpdf Free vs. Planned Pro & Desktop'}
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed max-w-lg">
              {triggerReason
                ? triggerReason
                : isLimitHit
                  ? `Your browser quota resets automatically in ~${minutesUntilReset} min. No account, no watermark, and zero uploads.`
                  : 'Every edit runs 100% locally in your browser today with zero signup and zero watermarks.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-white">Free Browser Tier</span>
              <span className="text-xs font-mono font-bold text-emerald-400">$0</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>{PDF_FREE_TIER_LIMITS.maxTasksPerHour} guided exports / hour (auto-resets)</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>Up to {PDF_FREE_TIER_LIMITS.maxPagesFree} pages / {PDF_FREE_TIER_LIMITS.maxFileSizeMbFree} MB guide</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>No sign-up &amp; zero output watermarks</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>100% browser-local RAM processing</span>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-sky-500/40 bg-sky-950/25 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-white inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                <span>Pro &amp; Desktop</span>
              </span>
              <span className="text-[11px] font-mono font-semibold text-sky-300">Coming Soon</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-200">
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                <span>Unlimited hourly tasks &amp; batch editing</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                <span>Offline Windows, macOS &amp; Linux desktop app</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                <span>Zero network required for legal/HR teams</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                <span>Expanded embedded font &amp; OCR workflows</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="px-6 pb-6 flex flex-wrap items-center justify-between gap-3">
          <a
            href="mailto:Afzal460@gmail.com?subject=fixpdf%20Desktop%20%26%20Pro%20Early%20Access"
            className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs inline-flex items-center gap-2 transition-colors"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Request Early Access</span>
          </a>

          <div className="flex items-center gap-2">
            {onContinueFree && (
              <button
                type="button"
                onClick={() => {
                  onContinueFree();
                  onClose();
                }}
                className="px-4 py-2.5 rounded-xl border border-emerald-500/50 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Continue Free (Early Access)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2.5 rounded-xl border border-slate-700 text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
