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
        className="w-full max-w-2xl rounded-2xl border border-[#d4bf96] bg-[#faf4e8] text-[#1f1b16] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 p-6 border-b border-[#d8c6a2] bg-[#efe5d2]">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-emerald-800 font-semibold">
              <Laptop className="w-3.5 h-3.5" />
              <span>Free Browser Tier &amp; Offline Desktop Preview</span>
            </div>
            <h2 id="fixpdf-pro-modal-title" className="text-xl font-extrabold text-[#1f1b16] tracking-tight">
              {isLimitHit
                ? `You've used ${tasksUsedThisHour}/${PDF_FREE_TIER_LIMITS.maxTasksPerHour} free exports this hour`
                : 'fixpdf Free vs. Planned Pro & Desktop'}
            </h2>
            <p className="text-xs text-[#544939] leading-relaxed max-w-lg">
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
            className="p-2 rounded-lg text-[#5c4f3d] hover:text-[#1f1b16] hover:bg-[#e7d9be] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-[#d8c6a2] bg-white p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#1f1b16]">Free Browser Tier</span>
              <span className="text-xs font-mono font-bold text-emerald-800">$0</span>
            </div>
            <ul className="space-y-2 text-xs text-[#3d3428]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                <span>{PDF_FREE_TIER_LIMITS.maxTasksPerHour} guided exports / hour (auto-resets)</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                <span>Up to {PDF_FREE_TIER_LIMITS.maxPagesFree} pages / {PDF_FREE_TIER_LIMITS.maxFileSizeMbFree} MB guide</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                <span>No sign-up &amp; zero output watermarks</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                <span>100% browser-local RAM processing</span>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-[#9ab8cf] bg-[#e8f1f7] p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#13384c] inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#164e63]" />
                <span>Pro &amp; Desktop</span>
              </span>
              <span className="text-[11px] font-mono font-semibold text-[#164e63]">Coming Soon</span>
            </div>
            <ul className="space-y-2 text-xs text-[#1c3d57]">
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#164e63] shrink-0 mt-0.5" />
                <span>Unlimited hourly tasks &amp; batch editing</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#164e63] shrink-0 mt-0.5" />
                <span>Offline Windows, macOS &amp; Linux desktop app</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#164e63] shrink-0 mt-0.5" />
                <span>Zero network required for legal/HR teams</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#164e63] shrink-0 mt-0.5" />
                <span>Expanded embedded font &amp; OCR workflows</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="px-6 pb-6 flex flex-wrap items-center justify-between gap-3">
          <a
            href="mailto:Afzal460@gmail.com?subject=fixpdf%20Desktop%20%26%20Pro%20Early%20Access"
            className="px-4 py-2.5 rounded-xl bg-[#164e63] hover:bg-[#0e394a] text-white font-bold text-xs inline-flex items-center gap-2 transition-colors shadow-sm"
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
                className="px-4 py-2.5 rounded-xl border border-[#6eb08d] bg-[#e5f3ec] hover:bg-[#d2ebde] text-[#124229] font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Continue Free (Early Access)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2.5 rounded-xl border border-[#cbb68d] bg-white text-xs text-[#3d3428] hover:text-[#1f1b16] hover:bg-[#efe5d2] cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
