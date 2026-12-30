import React from 'react';
import { ArrowRight, BookOpen, BarChart3, HelpCircle, ChevronRight } from 'lucide-react';
import { getTranslation } from '../data/languages';

interface HowToGuidesSectionProps {
  onSelectToolBySlug: (slug: string) => void;
  currentLang: string;
}

export const HowToGuidesSection: React.FC<HowToGuidesSectionProps> = ({
  onSelectToolBySlug,
  currentLang
}) => {
  const t = (k: string) => getTranslation(currentLang, k);

  const benchmarks = [
    {
      workflow: 'BMP → Lossless PNG',
      measuredResult: 'Up to 85% file size reduction',
      runtimeScope: 'HTML5 Canvas 2D deflate · 0 bytes uploaded'
    },
    {
      workflow: 'PNG / JPG → WebP (Quality 85)',
      measuredResult: '35%–70% payload savings',
      runtimeScope: 'Web Worker WebP encoder · Alpha preserved'
    },
    {
      workflow: 'JPG / PNG → AVIF',
      measuredResult: '50%–85% smaller than baseline JPEG',
      runtimeScope: 'Chrome 120+, Safari 17+, Firefox 120+, Edge'
    },
    {
      workflow: 'PDF 2-Up Handout Imposition',
      measuredResult: '50% paper sheet reduction',
      runtimeScope: 'pdf-lib vector matrix · Zero re-rasterization'
    },
    {
      workflow: 'Platform Catalog & Localization',
      measuredResult: '119 tools · 211 guides · 30 languages',
      runtimeScope: 'Authored by Naveed Afzal · Updated 2026-12-30'
    }
  ];

  const platformFaqs = [
    {
      question: 'Does fixpdf upload my PDF or image files to external servers?',
      answer:
        'No. All core PDF, image compression, format conversion, EXIF removal, QR generation, and developer tools run 100% locally inside your browser using HTML5 Canvas 2D, pdfjs-dist WebAssembly, pdf-lib, and Web Workers.'
    },
    {
      question: 'How many free browser tools and technical guides are included on fixpdf.org?',
      answer:
        'fixpdf provides 119 individual file, PDF, image, OCR, SVG, and privacy utilities alongside 211 technical guides with format benchmarks, comparison tables, and step-by-step walkthroughs.'
    },
    {
      question: 'Is fixpdf free to use without sign-ups, daily limits, or watermarks?',
      answer:
        'Yes. Every tool on fixpdf.org is free to use without registration, email gates, file watermarks, or daily conversion caps.'
    }
  ];

  const guides = [
    {
      title: 'How to convert PDF to high-resolution PNG',
      slug: 'pdf-to-png',
      steps: [
        'Open your document with the PDF to PNG converter.',
        'Choose your desired resolution: 72 DPI for web, 150 DPI for screens, or 300 DPI for print.',
        'Select transparent margins or solid white background.',
        'Click Convert and download individual PNG pages or the complete ZIP bundle.'
      ]
    },
    {
      title: 'How to convert PDF to scalable SVG',
      slug: 'pdf-to-svg',
      steps: [
        'Upload your PDF schematic, logo, or document into the PDF to SVG converter.',
        'Preserve scalable layout proportions across pages.',
        'Export standard SVG files ready for Illustrator, Figma, or Webflow.',
        'Inspect vector results before deploying on production web pages.'
      ]
    },
    {
      title: 'How to compress images to an exact KB target',
      slug: 'compress-image-to-100kb',
      steps: [
        'Drop your JPG, PNG, or WebP photo into the Exact Size Image Compressor.',
        'Select 100 KB, 200 KB, 500 KB, or enter any custom KB target.',
        'Allow adaptive quality search and optional dimension downscaling if needed.',
        'Inspect the before/after visual comparison slider before downloading.'
      ]
    },
    {
      title: 'How to place a signature graphic on a PDF',
      slug: 'fill-and-sign-pdf',
      steps: [
        'Open your PDF document inside the Fill & Sign PDF workspace.',
        'Type, draw, or upload a signature graphic and place an optional date line.',
        'Drag and resize the placement box onto your chosen signature field.',
        'Export the stamped PDF locally in your browser (graphic placement only; not a legal certificate).'
      ]
    },
    {
      title: 'How to strip hidden EXIF & GPS camera metadata',
      slug: 'remove-image-metadata',
      steps: [
        'Upload any JPEG or PNG photo to inspect embedded camera model and GPS tags.',
        'Click Strip Metadata & Clean to re-encode pixels into a clean container.',
        'Confirm zero EXIF markers remain in the verified post-clean audit.',
        'Download the cleaned file for safer public sharing.'
      ]
    },
    {
      title: 'How to combine multiple images into one PDF',
      slug: 'image-to-pdf',
      steps: [
        'Select your collection of JPG, PNG, or WebP photos.',
        'Check file order inside your browser conversion queue.',
        'Compile pages cleanly into a single paginated PDF document.',
        'Download the merged PDF file immediately.'
      ]
    }
  ];

  return (
    <section className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-200 dark:border-slate-800 space-y-14">
      <div>
        <div className="text-center mb-10 rounded-2xl bg-[#2a2e35]/94 border border-[#4a505a] px-6 py-6 shadow-md max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-1.5 font-mono text-xs text-amber-300 mb-2 uppercase tracking-wider font-bold">
            <BookOpen className="w-4 h-4" />
            <span>Educational Workflows &amp; Guides</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            {t('howToTitle')}
          </h2>
          <p className="text-sm text-slate-100 max-w-2xl mx-auto mt-2 leading-relaxed">
            <strong className="text-white">Direct Answer:</strong> Select any guide below to convert PDFs, compress images to exact byte budgets, strip camera GPS metadata, or build print-ready bundles locally in your browser — {t('howToSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {guides.map((guide, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/90 shadow-xs flex flex-col justify-between text-slate-800 dark:text-slate-200"
            >
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
                  {guide.title}
                </h3>
                <ol className="space-y-3 mb-6">
                  {guide.steps.map((step, sIdx) => (
                    <li key={sIdx} className="flex items-start gap-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      <span className="w-6 h-6 rounded-lg bg-blue-600 text-white font-mono font-bold flex items-center justify-center shrink-0 text-xs">
                        {sIdx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <button
                onClick={() => onSelectToolBySlug(guide.slug)}
                className="text-xs font-mono text-blue-600 dark:text-sky-400 font-semibold flex items-center gap-1.5 hover:underline cursor-pointer group pt-3 border-t border-slate-100 dark:border-slate-800"
              >
                <span>{t('openTool')}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* First-Party Empirical Browser Benchmarks Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/90 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-500 shrink-0" />
            <span>What Are fixpdf&apos;s Verified Browser Conversion Benchmarks?</span>
          </h2>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Verified by Naveed Afzal · Updated <time dateTime="2026-12-20">2026-12-20</time>
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-5 leading-relaxed">
          <strong className="text-slate-900 dark:text-white">Direct Answer:</strong> Across 119 client-side tools, fixpdf achieves up to 85% lossless BMP→PNG savings and 50%–85% AVIF compression with zero bytes uploaded on all core file engines.
        </p>

        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-bold">
                <th className="p-3.5">Conversion / Platform Metric</th>
                <th className="p-3.5">First-Party Verified Outcome</th>
                <th className="p-3.5">Engine &amp; Compatibility Scope</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {benchmarks.map((row, idx) => (
                <tr key={idx}>
                  <td className="p-3.5 font-semibold text-slate-900 dark:text-white">{row.workflow}</td>
                  <td className="p-3.5 text-emerald-700 dark:text-emerald-400 font-semibold">{row.measuredResult}</td>
                  <td className="p-3.5">{row.runtimeScope}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Publisher Engineering Architecture Overview */}
      <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/90 p-6 sm:p-8 shadow-xs space-y-5 text-slate-700 dark:text-slate-300">
        <div className="space-y-2">
          <div className="text-xs font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-bold">
            First-Party Architecture &amp; Technical Standards
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            How Browser-Local PDF, Image &amp; Document Engineering Works on fixpdf
          </h2>
        </div>

        <p className="text-xs sm:text-sm leading-relaxed">
          Modern web browsers expose hardware-accelerated graphics pipelines and memory-isolated WebAssembly runtimes that make cloud file-upload queues unnecessary for everyday document and media processing. On <strong>fixpdf.org</strong>, engineered by software developer Naveed Afzal, core PDF transformations execute using <strong>pdf-lib</strong> and <strong>pdfjs-dist</strong> directly inside local browser RAM while pixel compression, resizing, crop bounding, and metadata scrubbing rely on HTML5 Canvas 2D and dedicated Web Workers. Keeping binary decoding inside the user&apos;s own sandbox eliminates upload latency on large multi-page PDF packets and removes third-party server storage risks for sensitive tax returns, passports, employment applications, and legal discovery files.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs sm:text-sm leading-relaxed">
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Exact-Byte Compression &amp; Print DPI Precision
            </h3>
            <p>
              Government visa portals, university admissions forms, and job boards frequently reject uploads over strict thresholds such as 100 KB or 200 KB while demanding sharp readable text. Instead of guessing generic slider percentages, fixpdf runs iterative binary-search quality convergence paired with proportional dimension scaling so JPEG and WebP outputs hit exact byte targets reliably. For print and desktop publishing, PDF-to-image tools expose deterministic 72 DPI web, 150 DPI screen, and 300 DPI print rasterization presets.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Honest Transparency Between Local &amp; Network Tools
            </h3>
            <p>
              Every utility across all seven categories explicitly discloses its execution boundary. Local converters operate completely offline after page load with zero external transfer. Hybrid tools — specifically Tesseract OCR dictionary downloads from jsDelivr CDN and public URL inspection inside Website Image Audit with SSRF protection against localhost and private RFC1918 ranges — document every outbound request clearly before you run a scan.
            </p>
          </div>
        </div>
      </article>

      {/* Platform FAQ matching root FAQPage Schema.org */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/90 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-2 mb-2">
          <HelpCircle className="w-5 h-5 text-blue-600 dark:text-sky-400 shrink-0" />
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            Frequently Asked Questions About fixpdf
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-5 leading-relaxed">
          <strong className="text-slate-900 dark:text-white">Direct Answer:</strong> fixpdf runs 119 browser-local PDF, image, OCR, SVG, and developer utilities for free without registration, watermarks, or server file uploads.
        </p>

        <div className="space-y-3">
          {platformFaqs.map((faq, idx) => (
            <details
              key={idx}
              open={idx === 0}
              className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 p-4"
            >
              <summary className="font-bold text-sm text-slate-900 dark:text-white cursor-pointer list-none flex items-center justify-between gap-2">
                <span>{faq.question}</span>
                <ChevronRight className="w-4 h-4 text-blue-600 dark:text-sky-400 group-open:rotate-90 transition-transform shrink-0" />
              </summary>
              <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-2 border-t border-slate-200 dark:border-slate-800">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};
