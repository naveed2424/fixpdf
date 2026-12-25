import React, { useState } from 'react';
import {
  ShieldCheck,
  FileText,
  Info,
  Mail,
  Map,
  ArrowLeft,
  Send,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Cookie,
  Cpu,
  Globe,
  Lock,
  ChevronRight,
  Code2,
  BookOpen,
  User
} from 'lucide-react';
import { TOOLS_DATA, TOOL_CATEGORIES } from '../data/toolsData';
import { PRE_SEEDED_BLOG_POSTS } from '../data/blogData';
import { TOOL_PRIMARY_BLOG_MAP } from '../data/toolBlogLinks';
import { SUPPORTED_LANGUAGES } from '../data/languages';
import { EDITORIAL_IMAGES } from '../data/editorialAssets';
import { SitemapGeneratorPanel } from './SitemapGeneratorPanel';
import { SitemapEntry } from '../utils/sitemapGenerator';

export type CompanyPageType =
  | 'about'
  | 'portfolio'
  | 'terms'
  | 'disclaimer'
  | 'privacy'
  | 'privacy-center'
  | 'cookies'
  | 'contact'
  | 'sitemap';

interface CompanyPagesProps {
  pageType: CompanyPageType;
  onBackToHome: () => void;
  onSelectTool: (slug: string) => void;
  onSelectPost?: (slug: string) => void;
  onNavigateBlog?: () => void;
  onNavigateCompanyPage?: (type: CompanyPageType) => void;
  onNavigatePath?: (path: string) => void;
  onOpenCookieSettings?: () => void;
}

export const CompanyPages: React.FC<CompanyPagesProps> = ({
  pageType,
  onBackToHome,
  onSelectTool,
  onSelectPost,
  onNavigateBlog,
  onNavigateCompanyPage,
  onNavigatePath,
  onOpenCookieSettings
}) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'General Feedback',
    message: ''
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmitContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setFormError('Please complete all required fields.');
      return;
    }
    setFormError('');
    setFormSubmitted(true);
    const mailtoUrl = `mailto:Afzal460@gmail.com,support@fixpdf.org?subject=${encodeURIComponent(
      `[fixpdf Contact] ${formData.subject}`
    )}&body=${encodeURIComponent(`From: ${formData.name} <${formData.email}>\n\n${formData.message}`)}`;
    window.location.href = mailtoUrl;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans text-slate-800 dark:text-slate-200">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={onBackToHome}
          className="text-xs font-mono text-blue-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </button>

        <a
          href="https://fixpdf.org/"
          target="_blank"
          rel="noreferrer"
          className="text-xs font-mono text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-sky-400 flex items-center gap-1"
        >
          <span>fixpdf.org</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* Main Card */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 shadow-sm space-y-8">
        {/* PRIVACY CENTER */}
        {pageType === 'privacy-center' && (
          <div data-adsense-exclude="true" className="space-y-6">
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400">
                <ShieldCheck className="w-6 h-6" />
              </span>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  fixpdf Privacy Center
                </h1>
                <p className="text-xs font-mono text-emerald-700 dark:text-emerald-400">
                  Honest breakdown of browser-local vs network processing
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              We believe users deserve exact honesty rather than sweeping marketing slogans. Here is how each group of utilities on fixpdf handles your files and URLs:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl border border-emerald-200 dark:border-emerald-800/40 bg-emerald-50/70 dark:bg-emerald-950/20 space-y-2">
                <div className="flex items-center gap-2 font-bold text-sm text-emerald-900 dark:text-emerald-200">
                  <Cpu className="w-4 h-4" />
                  <span>Browser-Local Tools (0 bytes uploaded)</span>
                </div>
                <p className="text-xs text-emerald-900/80 dark:text-emerald-200/80 leading-relaxed">
                  Image Compression, Exact-Size Compressor, Social Resizer, Image Optimization Studio, EXIF Viewer &amp; Remover, Color Extractor, SVG Optimizer, Base64 Converter, QR Code Generator, Favicon/App Icon Builder, GIF Maker/Compressor, Image Upscaler, Merge/Split/Rotate/Organize/Compress/Sign PDF, and Smart File Assistant execute inside your browser sandbox using Canvas 2D, pdf-lib, pdfjs-dist, and Web Workers.
                </p>
              </div>

              <div className="p-5 rounded-2xl border border-amber-200 dark:border-amber-800/40 bg-amber-50/70 dark:bg-amber-950/20 space-y-2">
                <div className="flex items-center gap-2 font-bold text-sm text-amber-900 dark:text-amber-200">
                  <Globe className="w-4 h-4" />
                  <span>Network &amp; Hybrid Requests</span>
                </div>
                <p className="text-xs text-amber-900/90 dark:text-amber-200/90 leading-relaxed">
                  <strong>1. OCR Text Extraction:</strong> Recognition runs locally in WebAssembly, but your browser fetches Tesseract traineddata language dictionaries from jsDelivr CDN on first use unless cached.
                  <br />
                  <strong>2. Website Image Audit:</strong> When auditing a live public HTTPS URL (rather than pasting HTML locally), fixpdf validates the hostname against SSRF private IP blocks and fetches public page HTML via direct browser request or public CORS proxy fallback (e.g. AllOrigins / corsproxy). No results or URLs are stored by fixpdf.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
                <Lock className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                <span>Retention, Storage &amp; Execution Safeguards</span>
              </div>
              <ul className="list-disc pl-5 space-y-1.5">
                <li><strong>No server database or user file storage:</strong> fixpdf operates as a static client application with no backend file upload bucket.</li>
                <li><strong>SVG &amp; XSS protection:</strong> Uploaded SVGs are inspected and sanitized against embedded <code>&lt;script&gt;</code>, event handlers, and unsafe entities.</li>
                <li><strong>SSRF URL checks:</strong> Website Image Audit blocks <code>localhost</code>, loopback IPs, link-local metadata endpoints (<code>169.254.169.254</code>), and RFC1918 private LAN ranges.</li>
              </ul>
            </div>
          </div>
        )}

        {/* ABOUT US (/about & /about-us) */}
        {pageType === 'about' && (
          <div className="space-y-8">
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-blue-100 dark:bg-sky-950/60 text-blue-600 dark:text-sky-400">
                <Info className="w-6 h-6" />
              </span>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  About fixpdf &amp; Our Studio
                </h1>
                <p className="text-xs font-mono text-blue-600 dark:text-sky-400">
                  Free Online File &amp; Image Tools on fixpdf.org — Private, Fast, No Sign-Up
                </p>
              </div>
            </div>

            {/* Prominent Studio & Founder Portrait Showcase */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-6 relative min-h-[280px] sm:min-h-[340px] bg-slate-900">
                <img
                  src="/assets/aistudio/Portrait_professionnel_au_bureau_parisien_2e8850fa.png"
                  alt="Naveed Afzal — Founder, Software Engineer & Technical Writer in Paris studio office"
                  referrerPolicy="no-referrer"
                  decoding="async"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute bottom-3 left-3 right-3 px-3 py-2 rounded-xl bg-slate-950/85 backdrop-blur-sm border border-slate-800/80 text-[11px] font-mono text-slate-200">
                  Naveed Afzal · Founder &amp; Lead Engineer, fixpdf (fixpdf.org)
                </div>
              </div>

              <div className="lg:col-span-6 p-6 sm:p-7 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Built for Browser-Local Document &amp; Image Privacy</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
                    Engineering Fast, Account-Free Utilities Directly in Your Device Memory
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    <strong>fixpdf (</strong>
                    <a href="https://fixpdf.org/" className="text-blue-600 dark:text-sky-400 underline font-semibold">
                      fixpdf.org
                    </a>
                    <strong>)</strong> was founded by <strong>Naveed Afzal</strong> — a software developer, technical writer (Master&apos;s in English), and digital infrastructure specialist based in France (originally from Wah Cantt) with over 20 years of hands-on web architecture and search engineering experience.
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    We created fixpdf so everyday users, students, e-commerce teams, and developers never have to trade away confidential photos or legal PDFs to cloud servers, deceptive download buttons, or paywalls just to compress an image or reorder a document.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <button
                    onClick={onBackToHome}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Launch {TOOLS_DATA.length} Tools</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  {onNavigateCompanyPage && (
                    <button
                      onClick={() => onNavigateCompanyPage('portfolio')}
                      className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-emerald-500 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <User className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Founder Portfolio</span>
                    </button>
                  )}
                  <a
                    href="mailto:Afzal460@gmail.com"
                    className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-mono text-blue-600 dark:text-sky-400 hover:underline"
                  >
                    Afzal460@gmail.com
                  </a>
                </div>
              </div>
            </div>

            {/* Owner Admin Panel & AI Growth Center (Yellow Access Card) */}
            <div className="rounded-2xl border-2 border-amber-400 bg-amber-300/90 dark:bg-amber-400 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-start gap-3">
                <span className="p-2.5 rounded-xl bg-slate-950 text-amber-300 shrink-0">
                  <Lock className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-slate-950">
                    Admin Panel &amp; AI Growth Center
                  </h2>
                  <p className="text-xs text-amber-950/90 mt-0.5 leading-relaxed">
                    Private passcode-protected control center for SEO audits, SHA-256 task approvals, Content Studio outlines, and AI budget guardrails.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {onNavigatePath ? (
                  <button
                    onClick={() => onNavigatePath('/admin')}
                    className="px-5 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-amber-300 text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Open Admin Panel →</span>
                  </button>
                ) : (
                  <a
                    href="/admin"
                    rel="nofollow"
                    className="px-5 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-amber-300 text-xs font-bold inline-flex items-center gap-2 transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Open Admin Panel →</span>
                  </a>
                )}
              </div>
            </div>

            {/* Verified Platform Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 border-y border-slate-200 dark:border-slate-800">
              <div>
                <div className="text-2xl font-extrabold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                  {TOOLS_DATA.length}+
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Browser-local utilities
                </div>
              </div>
              <div>
                <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                  {PRE_SEEDED_BLOG_POSTS.length}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Verified engineering guides
                </div>
              </div>
              <div>
                <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                  {SUPPORTED_LANGUAGES.length}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Global UI languages
                </div>
              </div>
              <div>
                <div className="text-2xl font-extrabold font-mono tabular-nums text-blue-600 dark:text-sky-400">
                  0 Bytes
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Server upload for core tools
                </div>
              </div>
            </div>

            {/* Core Pillars */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2">
                <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                  <Cpu className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Client-Side Architecture</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Image transcoding, EXIF stripping, SVG sanitization, WebP/AVIF compression, and PDF merging run directly via HTML5 Canvas, Web Workers, and WebAssembly in your own browser.
                </p>
              </div>

              <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2">
                <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                  <ShieldCheck className="w-4 h-4 text-blue-500 shrink-0" />
                  <span>Honest Disclosures</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Every tool clearly indicates whether it executes 100% locally or triggers optional public network requests (such as Website Image Audit or OCR traineddata fetches), with strict SSRF safeguards.
                </p>
              </div>

              <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2">
                <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                  <Globe className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Global Accessibility</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  All tool pages, documentation guides, and navigation adapt cleanly across {SUPPORTED_LANGUAGES.length} international languages including full right-to-left (RTL) support for Arabic, Urdu, Persian, and Hebrew.
                </p>
              </div>
            </div>

            {/* Sister Projects & Independent Platforms */}
            <div className="space-y-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Our Sister Sites &amp; Platforms
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Explore our companion web platforms built with the same focus on speed, clarity, and practical utility.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <a
                  href="https://2qrcode.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:border-emerald-500 transition-colors flex flex-col justify-between space-y-2.5 group"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        2qrcode.com
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-500 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      Dedicated QR code creation platform for fast, scannable QR codes built for links, business cards, menus, and print campaigns.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 underline underline-offset-2">
                    https://2qrcode.com/
                  </span>
                </a>

                <a
                  href="https://naviseo.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:border-sky-500 transition-colors flex flex-col justify-between space-y-2.5 group"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-sky-400 transition-colors">
                        naviseo.org
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-500 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      Search optimization resources, technical SEO workflows, and practical guidance for site speed, crawlability, and organic growth.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-blue-600 dark:text-sky-400 underline underline-offset-2">
                    https://naviseo.org/
                  </span>
                </a>
              </div>
            </div>

            {/* Editorial Standards & Sustainability */}
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2.5">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Editorial Policy &amp; Site Sustainability
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Every technical guide published on <strong>fixpdf.org</strong> is authored and verified by <strong>Naveed Afzal</strong> against live client-side implementations in fixpdf, ISO/W3C/IETF format specifications, and reproducible browser behavior. To keep all {TOOLS_DATA.length}+ utilities and {PRE_SEEDED_BLOG_POSTS.length}+ engineering guides completely free without paywalls, fixpdf displays non-intrusive advertising via Google AdSense clearly separated from tool action controls.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-mono">
                {onNavigateCompanyPage && (
                  <>
                    <button
                      onClick={() => onNavigateCompanyPage('privacy-center')}
                      className="text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      Inspect Privacy Center →
                    </button>
                    <button
                      onClick={() => onNavigateCompanyPage('contact')}
                      className="text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
                    >
                      Contact fixpdf Support →
                    </button>
                  </>
                )}
                {onNavigatePath && (
                  <button
                    onClick={() => onNavigatePath('/methodology')}
                    className="text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    Testing Methodology &amp; Diagnostics →
                  </button>
                )}
                {onNavigatePath ? (
                  <button
                    onClick={() => onNavigatePath('/admin')}
                    className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 border border-amber-500 inline-flex items-center gap-1.5 font-bold cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Admin Panel &amp; Growth Center →</span>
                  </button>
                ) : (
                  <a
                    href="/admin"
                    rel="nofollow"
                    className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 border border-amber-500 inline-flex items-center gap-1.5 font-bold"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Admin Panel &amp; Growth Center →</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {/* FOUNDER PORTFOLIO (/portfolio) */}
        {pageType === 'portfolio' && (
          <div className="space-y-10">
            {/* Hero Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-emerald-600 dark:text-emerald-400">
                    <span>Naveed Afzal</span>
                    <span aria-hidden="true">·</span>
                    <span>Administrator, Founder &amp; Lead Technical Writer</span>
                  </div>
                  <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
                    Browser-First Software Engineering &amp; Technical Documentation
                  </h1>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Creator and maintainer of <strong>fixpdf</strong> (
                    <a
                      href="https://fixpdf.org/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 dark:text-sky-400 underline underline-offset-2"
                    >
                      fixpdf.org
                    </a>
                    ),{' '}
                    <a
                      href="https://2qrcode.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-600 dark:text-emerald-400 underline underline-offset-2"
                    >
                      2qrcode.com
                    </a>
                    , and{' '}
                    <a
                      href="https://naviseo.org/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 dark:text-sky-400 underline underline-offset-2"
                    >
                      naviseo.org
                    </a>
                    , building client-side WebAssembly, HTML5 Canvas, PDF engineering, and web-standards utilities alongside reproducible technical documentation designed for clarity, zero account friction, and transparent privacy disclosures.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    onClick={onBackToHome}
                    className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-semibold text-xs inline-flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Explore {TOOLS_DATA.length} Tools</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <a
                    href="mailto:Afzal460@gmail.com"
                    className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:border-emerald-500 text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Mail className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Afzal460@gmail.com</span>
                  </a>
                  {onNavigateBlog && (
                    <button
                      onClick={onNavigateBlog}
                      className="px-4 py-2.5 text-xs font-semibold text-blue-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Read {PRE_SEEDED_BLOG_POSTS.length} Guides</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="h-64 sm:h-80 lg:h-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950">
                  <img
                    src={EDITORIAL_IMAGES.authorAvatar}
                    alt="Naveed Afzal working in modern multi-display technical workspace"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>
            </div>

            {/* Full-Width Verified Platform Metrics Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-y border-slate-200 dark:border-slate-800">
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-emerald-500">
                  {TOOLS_DATA.length}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Browser-local &amp; client utilities
                </div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                  {TOOL_CATEGORIES.length}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Functional tool categories
                </div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                  {PRE_SEEDED_BLOG_POSTS.length}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Authored technical guides
                </div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                  {SUPPORTED_LANGUAGES.length}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Supported languages (incl. RTL)
                </div>
              </div>
            </div>

            {/* 01. Engineering Focus & Technical Stack */}
            <div className="space-y-5">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  01. Core Engineering Domains
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Capabilities shipped directly inside the live fixpdf application runtime.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <Cpu className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Canvas &amp; Raster Pipelines</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    HTML5 Canvas pixel transforms, exact-KB binary search JPEG/WebP convergence, EXIF orientation preservation, metadata scrubbing, and batch ZIP bundling via JSZip.
                  </p>
                </div>

                <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <Code2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>WebAssembly PDF &amp; OCR</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Multi-DPI vector rasterization with <code>pdfjs-dist</code>, binary PDF assembly and flattening with <code>pdf-lib</code>, structured extraction to Markdown/CSV/JSON, and Web Worker Tesseract OCR.
                  </p>
                </div>

                <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Security &amp; Web Standards</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Binary magic-byte file inspection, DOM-based SVG XSS payload removal, SSRF hostname/RFC1918 guardrails on web image audits, and ISO/IEC 18004 QR synthesis.
                  </p>
                </div>
              </div>
            </div>

            {/* 02. Selected Live Systems Built on fixpdf */}
            <div className="space-y-5">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  02. Selected Live Systems Built
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Interactive browser utilities available live on fixpdf—click any system to launch.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    slug: 'smart-assistant',
                    meta: 'Format Forensics · Magic Bytes',
                    title: 'Smart File Assistant',
                    summary:
                      'Reads raw binary file signatures locally in ArrayBuffer memory rather than trusting extensions, identifying mismatched files and routing to verified actions.'
                  },
                  {
                    slug: 'optimization-studio',
                    meta: 'Batch Pipeline · WebP / AVIF / EXIF',
                    title: 'Image Optimization Studio',
                    summary:
                      'Multi-file browser pipeline combining proportional resizing, EXIF stripping, WebP/AVIF transcoding, exact savings reporting, and clean ZIP packaging.'
                  },
                  {
                    slug: 'website-image-audit',
                    meta: 'Web Performance · SSRF Guarded',
                    title: 'Website Image Audit',
                    summary:
                      'Inspects public URL or pasted HTML media payloads, surfacing missing alt text, dimension attributes, lazy-loading flags, and measured vs. estimated savings.'
                  },
                  {
                    slug: 'pdf-to-png',
                    meta: 'WebAssembly · pdfjs-dist & pdf-lib',
                    title: 'PDF Conversion & Organization Suite',
                    summary:
                      'Covers multi-page PNG/JPG/WebP rendering at 72–300 DPI alongside page merging, splitting, margin trimming, grayscale conversion, compression, and Markdown export.'
                  },
                  {
                    slug: 'svg-optimizer',
                    meta: 'OWASP Hygiene · Vector XML',
                    title: 'SVG Optimizer & Security Sanitizer',
                    summary:
                      'Scrubs active script nodes, inline onload handlers, and editor metadata bloat from SVG markup while preserving responsive viewBox geometry.'
                  },
                  {
                    slug: 'qr-code-generator',
                    meta: 'ISO/IEC 18004 · Print SVG & PNG',
                    title: 'QR Code Engineering Generator',
                    summary:
                      'Synthesizes direct payload QR matrices (URLs, Wi-Fi WPA3, vCard 3.0) with selectable ECC levels and clean quiet-zone vector exports—zero intermediary tracking.'
                  }
                ].map((project) => (
                  <button
                    key={project.slug}
                    onClick={() => onSelectTool(project.slug)}
                    className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:border-emerald-500 transition-colors text-left flex flex-col justify-between space-y-3 cursor-pointer group"
                  >
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {project.meta}
                      </div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-400 transition-colors">
                        {project.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {project.summary}
                      </p>
                    </div>
                    <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1 pt-1">
                      <span>Launch Tool</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* 03. Technical Publications & Guides */}
            <div className="space-y-5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                    03. Selected Technical Writing
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Long-form engineering references documenting browser codecs, PDF compression, SVG sanitization, and Core Web Vitals.
                  </p>
                </div>
                {onNavigateBlog && (
                  <button
                    onClick={onNavigateBlog}
                    className="text-xs font-mono text-emerald-500 hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>View All {PRE_SEEDED_BLOG_POSTS.length} Guides</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                {PRE_SEEDED_BLOG_POSTS.slice(0, 6).map((article) => (
                  <button
                    key={article.id}
                    onClick={() => onSelectPost && onSelectPost(article.slug)}
                    className="w-full p-4 text-left hover:bg-slate-900/60 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer group"
                  >
                    <div className="space-y-1">
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        <span>{article.primaryKeyword}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="tabular-nums">{article.readTime}</span>
                      </div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-400 transition-colors">
                        {article.title}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TERMS */}
        {pageType === 'terms' && (
          <div className="space-y-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-blue-100 dark:bg-sky-950/60 text-blue-600 dark:text-sky-400">
                <FileText className="w-6 h-6" />
              </span>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">Terms of Service</h1>
                <p className="text-xs font-mono text-blue-600 dark:text-sky-400">Effective: December 2026 · fixpdf (fixpdf.org)</p>
              </div>
            </div>
            <p>
              By accessing <strong>fixpdf</strong> (<a href="https://fixpdf.org/" className="text-blue-600 dark:text-sky-400 underline">https://fixpdf.org/</a>), operated by independent developer and technical publisher Naveed Afzal, you agree to use our browser-local utilities, guides, and web audit tools lawfully, safely, and in accordance with these Terms of Service. If you do not accept these terms, please discontinue use of the site.
            </p>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">1. Intellectual Property &amp; Full File Ownership</h2>
            <p>
              You retain 100% copyright, trademark, and ownership rights over all input documents, photographs, SVG artwork, and converted output artifacts processed through fixpdf utilities. Because core PDF and image engines execute strictly inside your own device memory using HTML5 Canvas 2D, WebAssembly, and Web Workers, fixpdf never receives copies of your local files and claims zero license, royalty, or storage right over your creative or business documents. All original guides, benchmarks, source software, and interface designs published on fixpdf.org remain the intellectual property of fixpdf.
            </p>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">2. Tool Disclosures, Accuracy &amp; PDF Signatures</h2>
            <p>
              All utilities and technical documentation are provided &quot;AS IS&quot; and &quot;AS AVAILABLE&quot; without implied warranties of uninterrupted uptime or fitness for regulated legal, medical, or financial workflows. Always keep backup copies of irreplaceable original documents before running destructive transformations such as permanent flattening, grayscale conversion, margin cropping, or EXIF scrubbing. Placing a drawn or typed signature stamp inside the Fill &amp; Sign PDF tool embeds a graphical image layer visually onto PDF pages—it is not a cryptographic PKI digital signature certificate and carries no statutory legal certification.
            </p>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">3. Acceptable Use &amp; Security Boundaries</h2>
            <p>
              You agree not to weaponize any fixpdf utility to probe unauthorized internal networks, circumvent access controls, strip third-party copyright notices unlawfully, or automate denial-of-service traffic. Website Image Audit strictly inspects public HTTPS pages while rejecting loopback, link-local metadata endpoints, and RFC1918 private LAN addresses. For legal inquiries, copyright questions, or policy clarifications, reach support directly at <a href="mailto:support@fixpdf.org" className="text-blue-600 dark:text-sky-400 underline">support@fixpdf.org</a> or <a href="mailto:Afzal460@gmail.com" className="text-blue-600 dark:text-sky-400 underline">Afzal460@gmail.com</a>.
            </p>
          </div>
        )}

        {/* DISCLAIMER */}
        {pageType === 'disclaimer' && (
          <div className="space-y-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-blue-100 dark:bg-sky-950/60 text-blue-600 dark:text-sky-400">
                <ShieldCheck className="w-6 h-6" />
              </span>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">Disclaimer</h1>
                <p className="text-xs font-mono text-blue-600 dark:text-sky-400">Accuracy, Advertising &amp; Professional Advice Notices · Updated December 2026</p>
              </div>
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">1. General Information &amp; Technical Accuracy</h2>
            <p>
              All {TOOLS_DATA.length} tools, compression benchmarks, format converters, and {PRE_SEEDED_BLOG_POSTS.length} educational engineering guides published on <strong>fixpdf (https://fixpdf.org/)</strong> are authored and verified in good faith for general productivity, education, and software troubleshooting. Because HTML5 Canvas, AVIF/WebP encoders, and WebAssembly memory limits depend on the visitor&apos;s operating system, browser engine, and hardware RAM, exact output sizes and render speeds may vary slightly between Chrome, Safari, Firefox, and mobile browsers.
            </p>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">2. Estimates vs. Measured Conversion Outputs</h2>
            <p>
              Website Image Audit clearly separates measured HTTP response sizes (when <code>Content-Length</code> headers are exposed) from codec migration savings estimates. Target-KB image compression employs iterative quality binary search and optional dimension downscaling; high-entropy photographs or strict tiny KB caps may involve visible compression trade-offs. Always inspect generated visual previews before submitting official visa, passport, academic, or print files.
            </p>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">3. No Legal, Medical, Tax, or Regulatory Counsel</h2>
            <p>
              Guides discussing legal Bates stamping, IRS/tax PDF compression, HIPAA/GDPR EXIF privacy, or signature graphic placement are technical workflow references only and do not constitute formal legal, accounting, or regulatory compliance advice. Visual PDF signatures applied in browser memory embed raster strokes without cryptographic X.509 certificate authority validation.
            </p>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">4. Google AdSense &amp; Policy-Protected Screen Gating</h2>
            <p>
              fixpdf displays Google AdSense advertisements (Publisher ID <code>ca-pub-8358033803354457</code>) strictly on verified, substantive publisher-content articles, tool documentation pages, and editorial guides so every utility remains free with zero watermarks or paywalls. In strict compliance with Google AdSense Program Policies, ads are programmatically disabled and excluded on 404/error routes, loading transitions, contact forms, privacy-controls panels, interactive dropzone workspaces, modal dialogs, and pure navigation directories such as the HTML sitemap. External standards references (ISO, W3C, IETF, MDN) are cited strictly for educational attribution.
            </p>
          </div>
        )}

        {/* PRIVACY POLICY */}
        {pageType === 'privacy' && (
          <div className="space-y-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-blue-100 dark:bg-sky-950/60 text-blue-600 dark:text-sky-400">
                <ShieldCheck className="w-6 h-6" />
              </span>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">Privacy Policy</h1>
                <p className="text-xs font-mono text-blue-600 dark:text-sky-400">Effective: December 2026 · fixpdf (fixpdf.org) GDPR, CCPA &amp; Google AdSense Compliance</p>
              </div>
            </div>
            <p>
              <strong>fixpdf</strong> (accessible at <a href="https://fixpdf.org/" className="text-blue-600 dark:text-sky-400 underline">https://fixpdf.org/</a>, operated by Naveed Afzal) respects your privacy. This Privacy Policy documents what information is processed locally on your device versus what limited telemetry or advertising cookies are handled by third-party partners.
            </p>

            <h2 className="text-base font-bold text-slate-900 dark:text-white">1. Zero-Upload File Processing &amp; Account-Free Architecture</h2>
            <p>
              fixpdf requires no account registration, login, or passwords. Uploaded images, PDFs, CSVs, JSON/XML documents, and SVGs are processed directly inside your browser&apos;s RAM using HTML5 Canvas, Web Workers, and WebAssembly. Your source files and converted outputs are never stored on fixpdf servers. Tools explicitly labeled <strong>Local + Dict</strong> (OCR dictionary downloads from jsDelivr CDN) or <strong>Network Fetch</strong> (Website Image Audit for user-entered public HTTPS URLs) only initiate network requests when triggered by your action.
            </p>

            <h2 className="text-base font-bold text-slate-900 dark:text-white">2. Google AdSense, DoubleClick Cookie &amp; Personalized Advertising</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Third-party vendors, including <strong>Google</strong>, use cookies (such as the DoubleClick / AdSense cookie) to serve ads based on your prior visits to <strong>fixpdf.org</strong> or other websites on the internet.</li>
              <li>Google&apos;s use of advertising cookies enables it and its partners to serve ads tailored to your interests, or non-personalized contextual ads where consent is declined.</li>
              <li>Ads only render on substantive editorial and tool documentation views—never on 404 screens, loading states, modal dialogs, contact forms, interactive dropzones, or sitemap navigation directories.</li>
              <li>
                You may opt out of personalized advertising anytime by visiting{' '}
                <a href="https://adssettings.google.com/" target="_blank" rel="noreferrer" className="text-blue-600 dark:text-sky-400 underline">
                  Google Ads Settings
                </a>{' '}
                or the{' '}
                <a href="https://www.aboutads.info/choices/" target="_blank" rel="noreferrer" className="text-blue-600 dark:text-sky-400 underline">
                  Digital Advertising Alliance opt-out page
                </a>
                , or by adjusting your preferences inside our{' '}
                {onOpenCookieSettings ? (
                  <button onClick={onOpenCookieSettings} className="text-emerald-600 dark:text-emerald-400 font-semibold underline cursor-pointer">
                    Cookie &amp; Ad Preferences Panel
                  </button>
                ) : (
                  'Cookie Preferences panel'
                )}
                .
              </li>
            </ul>

            <h2 className="text-base font-bold text-slate-900 dark:text-white">3. Google Analytics 4 (Aggregate Traffic Measurement)</h2>
            <p>
              We use Google Analytics 4 (Measurement ID <code>G-ZM8R2JF6WT</code>) to measure anonymous page views, language usage, and tool popularity so we can improve performance. Google Analytics never inspects the contents of files processed inside fixpdf tools.
            </p>

            <h2 className="text-base font-bold text-slate-900 dark:text-white">4. GDPR (EEA / UK) &amp; CCPA / CPRA Rights</h2>
            <p>
              Under the EU/UK General Data Protection Regulation (GDPR), we process non-essential analytics and personalized advertising cookies strictly on the basis of your explicit consent via our Google Consent Mode v2 banner. Under the California Consumer Privacy Act (CCPA/CPRA), fixpdf does not sell personal information or uploaded document data. Residents may exercise access, deletion, or consent-withdrawal rights anytime by clearing local browser preferences or contacting us directly.
            </p>

            <h2 className="text-base font-bold text-slate-900 dark:text-white">5. Children&apos;s Information (COPPA)</h2>
            <p>
              fixpdf does not knowingly collect personally identifiable information from children under the age of 13. If you believe a minor has submitted personal contact correspondence, contact <a href="mailto:support@fixpdf.org" className="text-blue-600 dark:text-sky-400 underline">support@fixpdf.org</a> or <a href="mailto:Afzal460@gmail.com" className="text-blue-600 dark:text-sky-400 underline">Afzal460@gmail.com</a> for immediate removal.
            </p>
          </div>
        )}

        {/* COOKIE POLICY */}
        {pageType === 'cookies' && (
          <div className="space-y-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-blue-100 dark:bg-sky-950/60 text-blue-600 dark:text-sky-400">
                <Cookie className="w-6 h-6" />
              </span>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">Cookie Policy</h1>
                <p className="text-xs font-mono text-blue-600 dark:text-sky-400">Local Storage, Analytics &amp; Google AdSense Cookie Controls · Updated December 2026</p>
              </div>
            </div>
            <p>
              This Cookie Policy explains how <strong>fixpdf (fixpdf.org)</strong> and our third-party advertising and analytics partners use browser local storage and HTTP cookies when you read technical documentation or launch file conversion tools. Because fixpdf operates without user logins or server accounts, we rely primarily on lightweight client-side preferences rather than tracking databases.
            </p>

            <h2 className="text-base font-bold text-slate-900 dark:text-white">1. Categories of Browser Storage &amp; Cookies Used</h2>
            <p>
              We classify all storage keys and cookies into three transparent categories governed by Google Consent Mode v2 signals (<code>ad_storage</code>, <code>ad_user_data</code>, <code>ad_personalization</code>, and <code>analytics_storage</code>):
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono border border-slate-200 dark:border-slate-700 rounded-xl">
                <thead className="bg-slate-100 dark:bg-slate-950 text-emerald-700 dark:text-emerald-400">
                  <tr>
                    <th className="p-3 border-b border-slate-200 dark:border-slate-700">Category</th>
                    <th className="p-3 border-b border-slate-200 dark:border-slate-700">Provider / Key</th>
                    <th className="p-3 border-b border-slate-200 dark:border-slate-700">Purpose &amp; Retention</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  <tr>
                    <td className="p-3 font-bold">Essential Storage</td>
                    <td className="p-3"><code>fixpdf_consent_v1</code>, language key</td>
                    <td className="p-3">Remembers your chosen interface language, RTL direction, and consent decision strictly in local browser storage.</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold">Analytics</td>
                    <td className="p-3">Google Analytics 4 (<code>_ga</code>)</td>
                    <td className="p-3">Measures aggregate page views and tool popularity without reading local file payloads. Active only if analytics consent is granted.</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold">Advertising</td>
                    <td className="p-3">Google AdSense (<code>ca-pub-8358033803354457</code>)</td>
                    <td className="p-3">Delivers contextual or personalized ads on eligible content pages, caps ad frequency, and prevents invalid ad clicks.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h2 className="text-base font-bold text-slate-900 dark:text-white">2. How to Change Consent or Block Cookies in Your Browser</h2>
            <p>
              You can grant, customize, or withdraw advertising and analytics permissions anytime using the fixpdf preference panel below or through standard browser controls in Chrome, Firefox, Safari, or Edge. Disabling advertising cookies switches ad slots to non-personalized contextual serving or suppresses personalization tokens while keeping all 119 PDF and image utilities completely unlocked. Clearing <code>localStorage</code> for <code>fixpdf.org</code> resets your saved preference immediately.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {onOpenCookieSettings && (
                <button
                  onClick={onOpenCookieSettings}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs cursor-pointer"
                >
                  Open Cookie &amp; Ad Preferences
                </button>
              )}
              <a
                href="https://adssettings.google.com/"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-blue-600 dark:text-sky-400 underline"
              >
                Manage Google Ads Personalization →
              </a>
            </div>
          </div>
        )}

        {/* CONTACT */}
        {pageType === 'contact' && (
          <div data-adsense-exclude="true" className="space-y-6">
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-blue-100 dark:bg-sky-950/60 text-blue-600 dark:text-sky-400">
                <Mail className="w-6 h-6" />
              </span>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">Contact &amp; Support</h1>
                <p className="text-xs font-mono text-blue-600 dark:text-sky-400">Reach the fixpdf Team</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
              <div className="space-y-4 text-xs">
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-start gap-3.5">
                  <img
                    src="/assets/aistudio/naveed_office_7ddf5c42.png"
                    alt="Naveed Afzal — Founder & Lead Engineer, fixpdf"
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-xl object-cover object-top border border-slate-300 dark:border-slate-700 shrink-0"
                  />
                  <div className="space-y-1.5 min-w-0">
                    <div className="text-slate-500 uppercase font-mono">Founder Direct</div>
                    <div className="text-slate-900 dark:text-white font-bold text-sm">Naveed Afzal</div>
                    <a href="mailto:Afzal460@gmail.com" className="text-blue-600 dark:text-sky-400 font-mono font-bold hover:underline block truncate">
                      Afzal460@gmail.com
                    </a>
                    {onNavigateCompanyPage && (
                      <button
                        onClick={() => onNavigateCompanyPage('portfolio')}
                        className="text-emerald-600 dark:text-emerald-400 font-mono text-[11px] hover:underline inline-flex items-center gap-1 pt-1 cursor-pointer"
                      >
                        <User className="w-3 h-3" />
                        <span>Open Founder Portfolio</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-1.5">
                  <div className="text-slate-500 uppercase font-mono">General Support</div>
                  <a href="mailto:support@fixpdf.org" className="text-blue-600 dark:text-sky-400 font-mono font-bold hover:underline block">
                    support@fixpdf.org
                  </a>
                  <p className="text-slate-500">Bug reports, format compatibility questions, and partnership inquiries.</p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 space-y-4">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Send a Message</h2>

                {formSubmitted ? (
                  <div className="p-5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-center space-y-3">
                    <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto" />
                    <h3 className="text-slate-900 dark:text-white font-bold text-sm">Email Client Triggered</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Your email draft has been opened addressed to support@fixpdf.org.
                    </p>
                    <button
                      onClick={() => setFormSubmitted(false)}
                      className="px-4 py-2 rounded-lg bg-blue-600 text-white font-mono text-xs font-semibold cursor-pointer"
                    >
                      Compose Another
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitContact} className="space-y-3 text-xs">
                    {formError && (
                      <div className="p-2.5 rounded-lg border border-rose-300 bg-rose-50 text-rose-700 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{formError}</span>
                      </div>
                    )}
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Your Name *"
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
                    />
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="Your Email Address *"
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
                    />
                    <select
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
                    >
                      <option value="General Feedback">General Feedback</option>
                      <option value="Bug Report / Tool Issue">Bug Report / Tool Issue</option>
                      <option value="Feature Request">Feature Request</option>
                      <option value="AdSense / Legal Inquiry">AdSense / Legal Inquiry</option>
                    </select>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Describe your question or issue..."
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white resize-none"
                    />
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>Open Email Draft</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}

        {/* SITEMAP */}
        {pageType === 'sitemap' && (
          <div data-adsense-exclude="true" className="space-y-8">
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-blue-100 dark:bg-sky-950/60 text-blue-600 dark:text-sky-400">
                <Map className="w-6 h-6" />
              </span>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  fixpdf HTML Sitemap &amp; Dynamic XML Generator
                </h1>
                <p className="text-xs font-mono text-blue-600 dark:text-sky-400">
                  Index of all {TOOLS_DATA.length} tools, {PRE_SEEDED_BLOG_POSTS.length} guides &amp; site endpoints
                </p>
              </div>
            </div>

            <SitemapGeneratorPanel
              onNavigateEntry={(entry: SitemapEntry) => {
                if (onNavigatePath) {
                  onNavigatePath(entry.path);
                  return;
                }
                if (entry.section === 'tool') {
                  const slug = entry.path.replace(/^\/tool\//, '').replace(/^\//, '');
                  onSelectTool(slug);
                } else if (entry.section === 'blog' && onSelectPost) {
                  const slug = entry.path.replace(/^\/blog\//, '');
                  onSelectPost(slug);
                } else if (entry.path === '/blog' && onNavigateBlog) {
                  onNavigateBlog();
                } else if (entry.path === '/' || entry.path === '/tools') {
                  onBackToHome();
                } else if (entry.section === 'company' && onNavigateCompanyPage) {
                  const slug = entry.path.replace(/^\//, '') as CompanyPageType;
                  if (slug) onNavigateCompanyPage(slug);
                }
              }}
            />

            {/* All Tools HTML Links Grouped by Category with Linked Guides */}
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  All Converter &amp; Utility Pages Organized by Category ({TOOLS_DATA.length})
                </h2>
                <span className="text-xs font-mono text-emerald-500">
                  7 Categories · Direct Tool + Linked Blog Guide
                </span>
              </div>

              <div className="space-y-6">
                {TOOL_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => {
                  const catTools = TOOLS_DATA.filter((tool) => tool.category === cat.id);
                  return (
                    <div
                      key={cat.id}
                      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {cat.name}{' '}
                          <span className="text-xs font-mono text-emerald-500 font-semibold">
                            ({catTools.length} tools)
                          </span>
                        </h3>
                        <button
                          type="button"
                          onClick={() => onNavigatePath && onNavigatePath(`/category/${cat.id}`)}
                          className="text-[11px] font-mono text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
                        >
                          /category/{cat.id} →
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                        {catTools.map((tool) => {
                          const linkedBlog = TOOL_PRIMARY_BLOG_MAP[tool.slug];
                          return (
                            <div
                              key={tool.id}
                              className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-2"
                            >
                              <button
                                type="button"
                                onClick={() => onSelectTool(tool.slug)}
                                className="text-left hover:text-blue-600 dark:hover:text-sky-400 transition-colors cursor-pointer"
                              >
                                <div className="text-[10px] font-mono text-blue-600 dark:text-sky-400 font-bold">
                                  {tool.fromFormat} → {tool.toFormat}
                                </div>
                                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                  {tool.name}
                                </div>
                              </button>

                              {linkedBlog && onSelectPost && (
                                <button
                                  type="button"
                                  onClick={() => onSelectPost(linkedBlog.slug)}
                                  className="text-left pt-1.5 border-t border-slate-100 dark:border-slate-800 text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1.5 cursor-pointer"
                                >
                                  <BookOpen className="w-3 h-3 shrink-0" />
                                  <span className="truncate">{linkedBlog.title}</span>
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* All Blog Guides HTML Links */}
            <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                All Educational Guides &amp; Blog Posts ({PRE_SEEDED_BLOG_POSTS.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PRE_SEEDED_BLOG_POSTS.map((post) => {
                  const targetSlug = post.ctaLink ? post.ctaLink.replace(/^\/tool\//, '').replace(/^\//, '') : '';
                  return (
                    <div
                      key={post.id}
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex flex-col justify-between gap-1.5"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectPost && onSelectPost(post.slug)}
                        className="text-left hover:text-emerald-400 transition-colors cursor-pointer"
                      >
                        <div className="text-[10px] font-mono text-emerald-500 font-semibold mb-0.5">
                          /blog/{post.slug}
                        </div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                          {post.title}
                        </div>
                      </button>
                      {targetSlug && (
                        <button
                          type="button"
                          onClick={() => onSelectTool(targetSlug)}
                          className="text-left text-[10px] font-mono text-sky-400 hover:underline cursor-pointer"
                        >
                          Linked Tool: {post.ctaLink} →
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
