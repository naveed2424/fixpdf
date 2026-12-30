/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { MatrixBackground } from './components/MatrixBackground';
import { Navbar } from './components/Navbar';
import { LanguageBanner } from './components/LanguageBanner';
import { HeroSection } from './components/HeroSection';
import { ToolsGrid } from './components/ToolsGrid';
import { HowToGuidesSection } from './components/HowToGuidesSection';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { AdSenseAutoAdsHelper } from './components/AdSenseAutoAdsHelper';
import { Footer } from './components/Footer';
import { TOOLS_DATA, TOOL_CATEGORIES } from './data/toolsData';
import type { BlogPost } from './data/blogData';
import type { LegalPageType } from './components/LegalPagesModal';
import type { CompanyPageType } from './components/CompanyPages';
import { ToolDefinition } from './types';
import {
  initAutoTranslate,
  applySiteLanguage,
  getSavedLanguage,
  rescanDomTranslation,
  applyDocumentLanguageMeta,
  fromGoogleLangCode,
  subscribeLanguageStorage
} from './services/autoTranslation';
import { updatePageSeo } from './services/seoManager';
import {
  resolveReferralIntentRoute,
  syncDiscoveryItemListSchema,
  trackReferralIntent
} from './services/trafficReferralAgent';
import { ArrowLeft } from 'lucide-react';

const DedicatedToolPage = lazy(() =>
  import('./components/DedicatedToolPage').then((m) => ({ default: m.DedicatedToolPage }))
);
const EditPdfTextTool = lazy(() =>
  import('./components/tools/EditPdfTextTool').then((m) => ({ default: m.EditPdfTextTool }))
);
const BlogHub = lazy(() =>
  import('./components/BlogHub').then((m) => ({ default: m.BlogHub }))
);
const BlogPostView = lazy(() =>
  import('./components/BlogPostView').then((m) => ({ default: m.BlogPostView }))
);
const CompanyPages = lazy(() =>
  import('./components/CompanyPages').then((m) => ({ default: m.CompanyPages }))
);
const MethodologyFeedbackPage = lazy(() =>
  import('./components/MethodologyFeedbackPage').then((m) => ({ default: m.MethodologyFeedbackPage }))
);
const MatrixArtStudio = lazy(() =>
  import('./components/MatrixArtStudio').then((m) => ({ default: m.MatrixArtStudio }))
);
const AutoDetectionModal = lazy(() =>
  import('./components/AutoDetectionModal').then((m) => ({ default: m.AutoDetectionModal }))
);
const LegalPagesModal = lazy(() =>
  import('./components/LegalPagesModal').then((m) => ({ default: m.LegalPagesModal }))
);
const AdminPanelPage = lazy(() =>
  import('./components/AdminPanelPage').then((m) => ({ default: m.AdminPanelPage }))
);

let cachedBlogPosts: BlogPost[] | null = null;
async function loadBlogPostsLazy(): Promise<BlogPost[]> {
  if (cachedBlogPosts) return cachedBlogPosts;
  const mod = await import('./data/blogData');
  cachedBlogPosts = mod.PRE_SEEDED_BLOG_POSTS;
  return cachedBlogPosts;
}

async function applyToolSeoMetadata(found: ToolDefinition, canonicalToolPath: string) {
  const [
    { getToolClosestMedia, resolveAbsoluteMediaUrl },
    { getEnrichedToolSpecs, getToolDeepGuide },
    { getToolSeoTarget }
  ] = await Promise.all([
    import('./utils/toolMediaMapper'),
    import('./data/toolContentEnrichment'),
    import('./data/toolSeoTargets')
  ]);

  const seoTarget = getToolSeoTarget(found);
  const specs = getEnrichedToolSpecs(found);
  const deepGuide = getToolDeepGuide(found);
  const toolOgImage = resolveAbsoluteMediaUrl(getToolClosestMedia(found).imageUrl);
  const mergedKeywords = Array.from(
    new Set([seoTarget.primaryKeyword, ...seoTarget.secondaryKeywords, ...specs.longTailKeywords])
  ).slice(0, 12);

  updatePageSeo({
    title: seoTarget.seoTitle,
    description: seoTarget.seoDescription,
    canonicalPath: canonicalToolPath,
    ogImage: toolOgImage,
    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: found.categoryName, url: `/category/${found.category}` },
      { name: found.name, url: canonicalToolPath }
    ],
    softwareApp: {
      name: found.name,
      description: seoTarget.seoDescription,
      category: found.categoryName,
      dateModified: '2026-12-24'
    },
    article: {
      headline: deepGuide.editorialTitle,
      description: seoTarget.directAnswer,
      datePublished: deepGuide.publishedDate,
      dateModified: '2026-12-24',
      keywords: mergedKeywords
    },
    howTo: {
      name: `How to Use ${found.name} (${found.fromFormat} to ${found.toFormat})`,
      description: seoTarget.seoDescription,
      steps: specs.steps
    },
    faqs: specs.faq
  });
}

const RouteLoadingFallback: React.FC = () => (
  <div
    data-adsense-exclude="true"
    data-route-loading="true"
    className="max-w-4xl mx-auto px-4 py-14 space-y-6 text-left"
  >
    <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl border border-emerald-400/40 bg-[#0b2f24]/95 text-xs font-mono text-emerald-300 font-semibold">
      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
      <span>Preparing fixpdf browser workspace...</span>
    </div>
    <div className="rounded-2xl border border-[#2c6e58] bg-[#0b2f24]/95 p-6 space-y-3 shadow-md">
      <h2 className="text-lg font-bold text-white">fixpdf Browser-Local File &amp; PDF Engineering Suite</h2>
      <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
        Every core conversion utility on fixpdf.org runs directly inside device RAM using HTML5 Canvas 2D, pdfjs-dist WebAssembly, pdf-lib, and background Web Workers so confidential PDFs, photos, and structured datasets stay private without external storage uploads.
      </p>
    </div>
  </div>
);

export type AppView =
  | 'home'
  | 'tool'
  | 'blog'
  | 'blog-post'
  | 'company-page'
  | 'methodology'
  | 'admin'
  | 'not-found';

const DIRECT_TOOL_PATHS = new Set([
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

const COMPANY_PAGE_PATHS = new Set<CompanyPageType>([
  'about',
  'portfolio',
  'terms',
  'disclaimer',
  'privacy',
  'privacy-center',
  'cookies',
  'contact',
  'sitemap'
]);

const COMPANY_ALIASES: Record<string, CompanyPageType> = {
  'privacy-policy': 'privacy',
  'terms-of-service': 'terms',
  'cookie-policy': 'cookies',
  'about-us': 'about',
  'contact-us': 'contact'
};

interface InitialRouteSnapshot {
  view: AppView;
  category: string;
  tool: ToolDefinition | null;
  postSlug: string | null;
  companyPage: CompanyPageType;
  isToolsDirectory: boolean;
}

function getInitialRouteSnapshot(): InitialRouteSnapshot {
  if (typeof window === 'undefined') {
    return { view: 'home', category: 'all', tool: null, postSlug: null, companyPage: 'about', isToolsDirectory: false };
  }
  const rawHash = window.location.hash || '';
  const rawPath = rawHash.startsWith('#/') ? rawHash.slice(1) : window.location.pathname;
  const rawPathname = ((rawPath || '/').replace(/\/+$/, '') || '/').toLowerCase();
  const rawSegments = rawPathname.split('/').filter(Boolean);
  const hasLangPrefix = rawSegments[0] === 'en' || rawSegments[0] === 'zh';
  const segments = hasLangPrefix ? rawSegments.slice(1) : rawSegments;
  const pathname = segments.length > 0 ? `/${segments.join('/')}` : '/';

  if (pathname === '/' || pathname === '/tools') {
    return {
      view: 'home',
      category: 'all',
      tool: null,
      postSlug: null,
      companyPage: 'about',
      isToolsDirectory: pathname === '/tools'
    };
  }
  if (segments.length === 1 && segments[0] === 'edit-pdf-online') {
    const found = TOOLS_DATA.find((t) => t.slug === 'edit-pdf-text');
    if (found) {
      return { view: 'tool', category: 'all', tool: found, postSlug: null, companyPage: 'about', isToolsDirectory: false };
    }
  }
  if (segments[0] === 'category' && segments[1]) {
    const cat = TOOL_CATEGORIES.find((c) => c.id === segments[1]);
    if (cat) {
      return { view: 'home', category: cat.id, tool: null, postSlug: null, companyPage: 'about', isToolsDirectory: false };
    }
  }
  if (segments.length === 1 && DIRECT_TOOL_PATHS.has(segments[0])) {
    const found = TOOLS_DATA.find((t) => t.slug === segments[0] || t.id === segments[0]);
    if (found) {
      return { view: 'tool', category: 'all', tool: found, postSlug: null, companyPage: 'about', isToolsDirectory: false };
    }
  }
  if ((segments[0] === 'tool' || segments[0] === 'tools') && segments[1]) {
    const found = TOOLS_DATA.find((t) => t.slug === segments[1] || t.id === segments[1]);
    if (found) {
      return { view: 'tool', category: 'all', tool: found, postSlug: null, companyPage: 'about', isToolsDirectory: false };
    }
  }
  if (pathname === '/blog' || pathname === '/articles' || pathname === '/guides') {
    return { view: 'blog', category: 'all', tool: null, postSlug: null, companyPage: 'about', isToolsDirectory: false };
  }
  if (segments[0] === 'blog' && segments[1]) {
    return { view: 'blog-post', category: 'all', tool: null, postSlug: segments[1], companyPage: 'about', isToolsDirectory: false };
  }
  if (pathname === '/methodology' || pathname === '/feedback' || pathname === '/diagnostics') {
    return { view: 'methodology', category: 'all', tool: null, postSlug: null, companyPage: 'about', isToolsDirectory: false };
  }
  if (pathname === '/admin') {
    return { view: 'admin', category: 'all', tool: null, postSlug: null, companyPage: 'about', isToolsDirectory: false };
  }
  if (segments.length === 1) {
    const resolvedCompany = COMPANY_PAGE_PATHS.has(segments[0] as CompanyPageType)
      ? (segments[0] as CompanyPageType)
      : COMPANY_ALIASES[segments[0]];
    if (resolvedCompany) {
      return { view: 'company-page', category: 'all', tool: null, postSlug: null, companyPage: resolvedCompany, isToolsDirectory: false };
    }
  }
  return { view: 'not-found', category: 'all', tool: null, postSlug: null, companyPage: 'about', isToolsDirectory: false };
}

export default function App() {
  const [initialRoute] = useState<InitialRouteSnapshot>(() => getInitialRouteSnapshot());
  const [currentLang, setCurrentLang] = useState<string>(() => {
    const saved = getSavedLanguage();
    applyDocumentLanguageMeta(saved);
    return saved;
  });
  const [activeCategory, setActiveCategory] = useState<string>(initialRoute.category);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTool, setActiveTool] = useState<ToolDefinition | null>(initialRoute.tool);
  const [showMatrixArtStudio, setShowMatrixArtStudio] = useState<boolean>(false);
  const [droppedFiles, setDroppedFiles] = useState<File[]>([]);
  const [showAutoDetectModal, setShowAutoDetectModal] = useState<boolean>(false);
  const [legalModalType, setLegalModalType] = useState<LegalPageType | null>(null);

  const [activeView, setActiveView] = useState<AppView>(initialRoute.view);
  const [activePostSlug, setActivePostSlug] = useState<string | null>(initialRoute.postSlug);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(() => cachedBlogPosts || []);
  const [companyPageType, setCompanyPageType] = useState<CompanyPageType>(initialRoute.companyPage);
  const [isToolsDirectoryRoute, setIsToolsDirectoryRoute] = useState<boolean>(initialRoute.isToolsDirectory);
  const [forceOpenCookies, setForceOpenCookies] = useState<boolean>(false);

  // Lock dark Matrix class on document root without client-side theme switching
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  // Initialize translation engine and subscribe to cross-tab localStorage changes
  useEffect(() => {
    initAutoTranslate((detected) => {
      setCurrentLang(fromGoogleLangCode(detected));
    });
    return subscribeLanguageStorage((updatedLang) => {
      setCurrentLang(updatedLang);
    });
  }, []);

  const handleSelectLang = (code: string) => {
    const normalized = fromGoogleLangCode(code);
    setCurrentLang(normalized);
    applySiteLanguage(normalized);
  };

  // Trigger DOM translation rescan whenever SPA route, filters, or language changes
  useEffect(() => {
    if (currentLang !== 'en') {
      rescanDomTranslation(currentLang, 140);
    }
  }, [currentLang, activeView, activePostSlug, activeTool?.id, companyPageType, activeCategory]);

  const trackPageView = (path: string) => {
    if (typeof (window as any).gtag === 'function') {
      (window as any).gtag('config', 'G-ZM8R2JF6WT', {
        page_path: path
      });
    }
  };

  const resolveRouteFromUrl = useCallback(async () => {
    // Normalize legacy hash URLs (e.g. #/tool/pdf-to-png) into clean pathnames
    const rawHash = window.location.hash;
    if (rawHash.startsWith('#/')) {
      const cleanPath = rawHash.slice(1) || '/';
      window.history.replaceState({}, '', cleanPath);
    }

    const rawPathname = window.location.pathname.replace(/\/+$/, '') || '/';
    const rawLower = rawPathname.toLowerCase();
    const rawSegments = rawLower.split('/').filter(Boolean);
    const hasLangPrefix = rawSegments[0] === 'en' || rawSegments[0] === 'zh';
    if (hasLangPrefix) {
      const targetLang = rawSegments[0];
      if (getSavedLanguage() !== targetLang) {
        setCurrentLang(targetLang);
        applySiteLanguage(targetLang);
      }
    }
    const segments = hasLangPrefix ? rawSegments.slice(1) : rawSegments;
    const pathname = segments.length > 0 ? `/${segments.join('/')}` : '/';

    setLegalModalType(null);
    setIsToolsDirectoryRoute(pathname === '/tools');

    // Home or Tools Directory (with Search Engine & LLM Referral Intent Routing)
    if (pathname === '/' || pathname === '/tools') {
      const urlParams = new URLSearchParams(window.location.search);
      const hasReferralQuery = Boolean(
        urlParams.get('q') ||
          urlParams.get('query') ||
          urlParams.get('intent') ||
          urlParams.get('search') ||
          urlParams.get('s') ||
          urlParams.get('utm_term')
      );

      if (hasReferralQuery) {
        const posts = await loadBlogPostsLazy();
        setBlogPosts(posts);
        const intentMatch = resolveReferralIntentRoute(
          TOOLS_DATA,
          posts,
          DIRECT_TOOL_PATHS,
          getSavedLanguage()
        );

        if (intentMatch && intentMatch.targetType === 'tool' && intentMatch.matchedTool) {
          trackReferralIntent(intentMatch);
          window.history.replaceState({}, '', intentMatch.targetPath);
          const found = intentMatch.matchedTool;
          const canonicalToolPath = DIRECT_TOOL_PATHS.has(found.slug)
            ? `/${found.slug}`
            : `/tool/${found.slug}`;
          setActiveTool(found);
          setActiveView('tool');
          setActivePostSlug(null);
          applyToolSeoMetadata(found, canonicalToolPath);
          trackPageView(canonicalToolPath);
          return;
        }

        if (intentMatch && intentMatch.targetType === 'blog' && intentMatch.matchedPost) {
          trackReferralIntent(intentMatch);
          window.history.replaceState({}, '', intentMatch.targetPath);
          const post = intentMatch.matchedPost;
          setActivePostSlug(post.slug);
          setActiveView('blog-post');
          setActiveTool(null);
          const { resolveAbsoluteMediaUrl } = await import('./utils/toolMediaMapper');
          updatePageSeo({
            title: `${post.metaTitle || post.title} | fixpdf`,
            description: post.metaDescription,
            canonicalPath: `/blog/${post.slug}`,
            type: 'article',
            ogImage: resolveAbsoluteMediaUrl(post.heroImage?.url),
            breadcrumbs: [
              { name: 'Home', url: '/' },
              { name: 'Guides', url: '/blog' },
              { name: post.title, url: `/blog/${post.slug}` }
            ]
          });
          trackPageView(intentMatch.targetPath);
          return;
        }

        if (intentMatch?.query) {
          trackReferralIntent(intentMatch);
          setSearchQuery(intentMatch.query);
        }
      }

      if (pathname === '/tools') {
        window.history.replaceState({}, '', `/${window.location.search}`);
      }
      setActiveView('home');
      setActiveCategory('all');
      setActiveTool(null);
      setActivePostSlug(null);
      updatePageSeo({
        title: 'fixpdf — Online PDF Text Editor & Free Image Tools | No Sign-Up',
        description:
          'fixpdf (fixpdf.org) is a free browser-local workspace offering 119 PDF, in-place PDF text editor, image compression, OCR extraction, and developer tools.',
        canonicalPath: '/',
        article: {
          headline: 'fixpdf: 119 Free Browser-Local PDF & Image Utilities and Benchmarks',
          description:
            `Browser-local media processing suite built by Naveed Afzal executing conversions inside device RAM with zero uploads, zero watermarks, and ${cachedBlogPosts?.length || 211} technical guides.`,
          datePublished: '2026-10-01',
          dateModified: '2026-12-30',
          keywords: [
            'online pdf editor edit existing text free',
            'free online pdf and image tools without uploading files',
            'client side webassembly file converter',
            'compress image to 100kb without watermark'
          ]
        },
        faqs: [
          {
            question: 'Does fixpdf upload my PDF or image files to external servers?',
            answer:
              'No. All core PDF, in-place text editing, image compression, format conversion, EXIF removal, QR generation, and developer tools run 100% locally inside your browser using HTML5 Canvas 2D, pdfjs-dist WebAssembly, pdf-lib, and Web Workers.'
          },
          {
            question: 'How many free browser tools and guides are on fixpdf.org?',
            answer:
              `fixpdf provides ${TOOLS_DATA.length} individual browser-local file tools paired with ${cachedBlogPosts?.length || 211} technical guides featuring format benchmarks, comparison tables, and troubleshooting FAQs.`
          },
          {
            question: 'Which formats shrink the fastest for Core Web Vitals on fixpdf?',
            answer:
              'In fixpdf internal benchmarks, converting BMP screenshots to lossless PNG cuts size up to 85%, while converting PNG or JPG hero images to WebP or AVIF reduces image payloads by 35% to 85%.'
          }
        ]
      });
      syncDiscoveryItemListSchema(TOOLS_DATA, cachedBlogPosts || []);
      trackPageView(pathname);
      if (pathname === '/tools' || hasReferralQuery) {
        setTimeout(() => document.getElementById('tools-section')?.scrollIntoView({ behavior: 'smooth' }), 80);
      }
      return;
    }

    // Category direct links: /category/image-tools
    if (segments[0] === 'category' && segments[1]) {
      const cat = TOOL_CATEGORIES.find((c) => c.id === segments[1]);
      if (cat) {
        setActiveCategory(cat.id);
        setActiveView('home');
        setActiveTool(null);
        updatePageSeo({
          title: `${cat.name} | fixpdf Free Online File Tools`,
          description: `Browse ${cat.count} browser-local ${cat.name.toLowerCase()} on fixpdf. Private, fast, no sign-up required.`,
          canonicalPath: pathname
        });
        trackPageView(pathname);
        setTimeout(() => document.getElementById('tools-section')?.scrollIntoView({ behavior: 'smooth' }), 80);
        return;
      }
    }

    // Direct top-level tool paths (/edit-pdf-text, /smart-assistant, /compress-image-to-100kb, etc.)
    if (segments.length === 1 && (DIRECT_TOOL_PATHS.has(segments[0]) || segments[0] === 'edit-pdf-online')) {
      const targetSlug = segments[0] === 'edit-pdf-online' ? 'edit-pdf-text' : segments[0];
      const found = TOOLS_DATA.find((t) => t.slug === targetSlug || t.id === targetSlug);
      if (found) {
        const canonicalToolPath = `/${found.slug}`;
        if (window.location.pathname !== canonicalToolPath && !hasLangPrefix) {
          window.history.replaceState({}, '', `${canonicalToolPath}${window.location.search}`);
        }
        setActiveTool(found);
        setActiveView('tool');
        applyToolSeoMetadata(found, canonicalToolPath);
        trackPageView(canonicalToolPath);
        return;
      }
    }

    // Standard /tool/:slug or plural /tools/:slug route (normalizes URL & canonicalPath)
    if ((segments[0] === 'tool' || segments[0] === 'tools') && segments[1]) {
      const slug = segments[1];
      const found = TOOLS_DATA.find((t) => t.slug === slug || t.id === slug);
      if (found) {
        const canonicalToolPath = DIRECT_TOOL_PATHS.has(found.slug)
          ? `/${found.slug}`
          : `/tool/${found.slug}`;
        if (window.location.pathname !== canonicalToolPath) {
          window.history.replaceState({}, '', `${canonicalToolPath}${window.location.search}`);
        }
        setActiveTool(found);
        setActiveView('tool');
        applyToolSeoMetadata(found, canonicalToolPath);
        trackPageView(canonicalToolPath);
        return;
      }
    }

    // Blog hub
    if (pathname === '/blog' || pathname === '/articles' || pathname === '/guides') {
      if (window.location.pathname !== '/blog') {
        window.history.replaceState({}, '', `/blog${window.location.search}`);
      }
      setActiveView('blog');
      setActiveTool(null);
      setActivePostSlug(null);
      updatePageSeo({
        title: 'Guides & Educational Articles | fixpdf',
        description: 'Practical guides on image optimization, PDF workflows, format comparisons, and browser privacy.',
        canonicalPath: '/blog'
      });
      const posts = await loadBlogPostsLazy();
      setBlogPosts(posts);
      trackPageView('/blog');
      return;
    }

    // Single Blog post (/blog/:slug)
    if (segments[0] === 'blog' && segments[1]) {
      updatePageSeo({
        title: 'Technical Guide | fixpdf',
        description: 'Browser-local PDF, image, OCR, SVG, and privacy workflow engineering guide on fixpdf.',
        canonicalPath: `/blog/${segments[1]}`,
        type: 'article'
      });
      const posts = await loadBlogPostsLazy();
      setBlogPosts(posts);
      const post = posts.find((p) => p.slug === segments[1]);
      if (post) {
        setActivePostSlug(post.slug);
        setActiveView('blog-post');
        setActiveTool(null);
        const { resolveAbsoluteMediaUrl } = await import('./utils/toolMediaMapper');
        updatePageSeo({
          title: `${post.metaTitle || post.title} | fixpdf`,
          description: post.metaDescription,
          canonicalPath: `/blog/${post.slug}`,
          type: 'article',
          ogImage: resolveAbsoluteMediaUrl(post.heroImage?.url),
          breadcrumbs: [
            { name: 'Home', url: '/' },
            { name: 'Guides', url: '/blog' },
            { name: post.title, url: `/blog/${post.slug}` }
          ]
        });
        trackPageView(pathname);
        return;
      }
    }

    // Diagnostics & Methodology / Feedback
    if (pathname === '/methodology' || pathname === '/feedback' || pathname === '/diagnostics') {
      if (window.location.pathname !== '/methodology') {
        window.history.replaceState({}, '', `/methodology${window.location.search}`);
      }
      setActiveView('methodology');
      setActiveTool(null);
      updatePageSeo({
        title: 'Testing Methodology, Browser Diagnostics & Feedback | fixpdf',
        description: 'Live browser capability probes, verification methodology, and feedback submission for fixpdf.',
        canonicalPath: '/methodology'
      });
      trackPageView('/methodology');
      return;
    }

    // Private Admin Panel & AI Growth Center (noindex, protected by server-side auth)
    if (pathname === '/admin') {
      setActiveView('admin');
      setActiveTool(null);
      updatePageSeo({
        title: 'Admin Panel & AI Growth Center | fixpdf',
        description: 'Private administration workspace for fixpdf.',
        canonicalPath: '/admin',
        noindex: true
      });
      return;
    }

    // Company & Legal routes (including standard AdSense reviewer URL aliases)
    const resolvedCompany =
      segments.length === 1
        ? COMPANY_PAGE_PATHS.has(segments[0] as CompanyPageType)
          ? (segments[0] as CompanyPageType)
          : COMPANY_ALIASES[segments[0]]
        : undefined;

    if (resolvedCompany) {
      if (window.location.pathname !== `/${resolvedCompany}`) {
        window.history.replaceState({}, '', `/${resolvedCompany}${window.location.search}`);
      }
      setCompanyPageType(resolvedCompany);
      setActiveView('company-page');
      setActiveTool(null);
      const titles: Record<CompanyPageType, string> = {
        about: 'About fixpdf & Editorial Standards | fixpdf',
        portfolio: 'Naveed Afzal — Founder & Developer Portfolio | fixpdf',
        terms: 'Terms of Service | fixpdf',
        disclaimer: 'Disclaimer & AdSense Disclosures | fixpdf',
        privacy: 'Privacy Policy — GDPR, CCPA & AdSense | fixpdf',
        'privacy-center': 'Privacy Center — Local vs Network Processing | fixpdf',
        cookies: 'Cookie Policy & Advertising Controls | fixpdf',
        contact: 'Contact & Support | fixpdf',
        sitemap: 'HTML Sitemap Directory | fixpdf'
      };
      updatePageSeo({
        title: titles[resolvedCompany],
        description:
          resolvedCompany === 'portfolio'
            ? 'Founder portfolio of Naveed Afzal, creator and lead writer at fixpdf — browser-local WebAssembly PDF, Canvas image optimization, and web security tools.'
            : 'Transparency, privacy policy, cookie preferences, terms, and support information for fixpdf (fixpdf.org).',
        canonicalPath: `/${resolvedCompany}`
      });
      trackPageView(`/${resolvedCompany}`);
      return;
    }

    // Fallback 404 (noindex + self-canonical to prevent soft-404 / homepage canonical confusion)
    setActiveView('not-found');
    setActiveTool(null);
    setActivePostSlug(null);
    updatePageSeo({
      title: 'Page Not Found | fixpdf',
      description: 'The requested page could not be found on fixpdf.',
      canonicalPath: pathname,
      noindex: true
    });
  }, []);

  useEffect(() => {
    void resolveRouteFromUrl();
    const handlePopOrHash = () => {
      void resolveRouteFromUrl();
    };
    window.addEventListener('popstate', handlePopOrHash);
    window.addEventListener('hashchange', handlePopOrHash);
    return () => {
      window.removeEventListener('popstate', handlePopOrHash);
      window.removeEventListener('hashchange', handlePopOrHash);
    };
  }, [resolveRouteFromUrl]);

  const navigateTo = (path: string) => {
    const clean = path.startsWith('/') ? path : `/${path}`;
    if (window.location.pathname !== clean || window.location.hash) {
      window.history.pushState({}, '', clean);
    }
    void resolveRouteFromUrl();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTool = (tool: ToolDefinition) => {
    const path = DIRECT_TOOL_PATHS.has(tool.slug) ? `/${tool.slug}` : `/tool/${tool.slug}`;
    navigateTo(path);
  };

  const handleSelectToolBySlug = (slug: string) => {
    const found = TOOLS_DATA.find((t) => t.slug === slug || t.id === slug);
    if (found) {
      handleSelectTool(found);
    }
  };

  const handleBackToAllTools = () => {
    navigateTo('/');
  };

  const handleFileDropped = (fileList: FileList) => {
    setDroppedFiles(Array.from(fileList));
    setShowAutoDetectModal(true);
  };

  const handleSelectToolForFiles = (tool: ToolDefinition) => {
    setShowAutoDetectModal(false);
    handleSelectTool(tool);
  };

  const scrollToTools = () => {
    const el = document.getElementById('tools-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const activePost = activePostSlug
    ? blogPosts.find((p) => p.slug === activePostSlug) || null
    : null;

  return (
    <div className="min-h-screen bg-[#0f3d2e] text-slate-100 relative selection:bg-amber-400/30 selection:text-amber-100">
      {/* Sparkling Multi-Color Rain on Vert Sapin Pine Green */}
      <MatrixBackground />

      <div className="relative z-10 flex flex-col min-h-screen">
        <div
          id="google_translate_element"
          className="fixed -left-[9999px] top-0 w-px h-px overflow-hidden opacity-0 pointer-events-none"
          aria-hidden="true"
        />

        <LanguageBanner currentLang={currentLang} onSelectLang={handleSelectLang} />

        <Navbar
          currentLang={currentLang}
          onSelectLang={handleSelectLang}
          onNavigateHome={handleBackToAllTools}
          onNavigateCategory={(catId) => {
            if (catId === 'all') {
              setActiveCategory('all');
              navigateTo('/');
            } else {
              navigateTo(`/category/${catId}`);
            }
          }}
          onSelectToolBySlug={handleSelectToolBySlug}
          onOpenMatrixArt={() => setShowMatrixArtStudio(true)}
          onNavigateBlog={() => navigateTo('/blog')}
          onNavigatePrivacyCenter={() => navigateTo('/privacy-center')}
          onNavigateMethodology={() => navigateTo('/methodology')}
          onSearchInDirectory={(q) => {
            setSearchQuery(q);
            setActiveCategory('all');
            if (activeView !== 'home') {
              navigateTo('/');
            }
            setTimeout(scrollToTools, 120);
          }}
        />

        <main className="flex-1">
          <Suspense fallback={<RouteLoadingFallback />}>
            {activeView === 'tool' && activeTool && (
              <DedicatedToolPage
                key={activeTool.id}
                tool={activeTool}
                allTools={TOOLS_DATA}
                currentLang={currentLang}
                onBack={handleBackToAllTools}
                onSelectTool={handleSelectTool}
                onSelectToolSlug={handleSelectToolBySlug}
                onSelectBlogPost={(slug) => navigateTo(`/blog/${slug}`)}
                initialFiles={droppedFiles}
                onConsumeInitialFiles={() => setDroppedFiles([])}
              />
            )}

            {activeView === 'blog' && (
              blogPosts.length > 0 ? (
                <BlogHub
                  key={`${currentLang}-blog-hub`}
                  posts={blogPosts}
                  currentLang={currentLang}
                  onSelectPost={(slug) => navigateTo(`/blog/${slug}`)}
                  onSelectTool={handleSelectToolBySlug}
                  onNavigateHome={handleBackToAllTools}
                />
              ) : (
                <RouteLoadingFallback />
              )
            )}

            {activeView === 'blog-post' && (
              activePost ? (
                <BlogPostView
                  key={`${currentLang}-blog-${activePost.slug}`}
                  post={activePost}
                  allPosts={blogPosts}
                  currentLang={currentLang}
                  onBackToBlog={() => navigateTo('/blog')}
                  onSelectPost={(slug) => navigateTo(`/blog/${slug}`)}
                  onSelectTool={handleSelectToolBySlug}
                  onNavigatePath={navigateTo}
                />
              ) : (
                <RouteLoadingFallback />
              )
            )}

            {activeView === 'company-page' && (
              <CompanyPages
                key={`${currentLang}-company-${companyPageType}`}
                pageType={companyPageType}
                onBackToHome={handleBackToAllTools}
                onSelectTool={handleSelectToolBySlug}
                onSelectPost={(slug) => navigateTo(`/blog/${slug}`)}
                onNavigateBlog={() => navigateTo('/blog')}
                onNavigateCompanyPage={(type) => navigateTo(`/${type}`)}
                onNavigatePath={navigateTo}
                onOpenCookieSettings={() => setForceOpenCookies(true)}
              />
            )}

            {activeView === 'methodology' && (
              <MethodologyFeedbackPage
                key={`${currentLang}-methodology`}
                onBackToHome={handleBackToAllTools}
                onNavigatePrivacyCenter={() => navigateTo('/privacy-center')}
              />
            )}

            {activeView === 'admin' && (
              <AdminPanelPage
                onBackToHome={handleBackToAllTools}
                onNavigateAbout={() => navigateTo('/about')}
              />
            )}
          </Suspense>

          {activeView === 'not-found' && (
            <div data-adsense-exclude="true" className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
              <div className="text-4xl font-extrabold text-blue-600 dark:text-sky-400 font-mono">404</div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Page Not Found</h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                The page or tool link you opened does not exist on fixpdf. Return to the full directory to launch any utility.
              </p>
              <button
                onClick={handleBackToAllTools}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Return to fixpdf Home</span>
              </button>
            </div>
          )}

          {activeView === 'home' && (
            <>
              <HeroSection
                currentLang={currentLang}
                activeCategory={activeCategory}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onFileDropped={handleFileDropped}
                onSelectTool={handleSelectTool}
                onSelectToolSlug={handleSelectToolBySlug}
                allTools={TOOLS_DATA}
                onScrollToTools={scrollToTools}
                featuredWorkspace={
                  activeCategory === 'all' && !isToolsDirectoryRoute ? (
                    <Suspense
                      fallback={
                        <div className="rounded-2xl border border-[#dccba8] bg-[#f6efe2] p-10 text-center text-xs font-mono text-emerald-800 shadow-2xl shadow-black/35">
                          Loading browser-local PDF Text Editor...
                        </div>
                      }
                    >
                      <EditPdfTextTool
                        embedded
                        onBack={scrollToTools}
                        onSelectToolSlug={handleSelectToolBySlug}
                      />
                    </Suspense>
                  ) : undefined
                }
              />

              <ToolsGrid
                tools={TOOLS_DATA}
                activeCategory={activeCategory}
                onSelectCategory={setActiveCategory}
                onSelectTool={handleSelectTool}
                onSelectToolSlug={handleSelectToolBySlug}
                onSelectBlogPost={(slug) => navigateTo(`/blog/${slug}`)}
                currentLang={currentLang}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
              />

              <HowToGuidesSection onSelectToolBySlug={handleSelectToolBySlug} currentLang={currentLang} />
            </>
          )}
        </main>

        <Footer
          onSelectTool={handleSelectTool}
          onSelectLang={handleSelectLang}
          onNavigateCompanyPage={(type) => navigateTo(`/${type}`)}
          onNavigateBlog={() => navigateTo('/blog')}
          onNavigateMethodology={() => navigateTo('/methodology')}
          onOpenCookieSettings={() => setForceOpenCookies(true)}
          currentLang={currentLang}
        />

        <CookieConsentBanner
          forceOpen={forceOpenCookies}
          onCloseForced={() => setForceOpenCookies(false)}
          onNavigatePrivacy={() => navigateTo('/privacy')}
          onNavigateCookies={() => navigateTo('/cookies')}
        />

        <AdSenseAutoAdsHelper
          activeView={activeView}
          isOverlayModalOpen={showMatrixArtStudio || showAutoDetectModal || Boolean(legalModalType)}
          isRouteLoading={(activeView === 'blog' && blogPosts.length === 0) || (activeView === 'blog-post' && !activePost)}
          routeKey={
            activeView === 'tool' && activeTool
              ? `/tool/${activeTool.slug}`
              : activeView === 'blog-post' && activePostSlug
                ? `/blog/${activePostSlug}`
                : activeView === 'company-page'
                  ? `/${companyPageType}`
                  : activeView === 'home'
                    ? searchQuery.trim()
                      ? '/search'
                      : isToolsDirectoryRoute
                        ? '/tools'
                        : activeCategory !== 'all'
                          ? `/category/${activeCategory}`
                          : '/'
                    : `/${activeView}`
          }
        />

        <Suspense fallback={null}>
          {showMatrixArtStudio && (
            <MatrixArtStudio isOpen={showMatrixArtStudio} onClose={() => setShowMatrixArtStudio(false)} />
          )}

          {showAutoDetectModal && (
            <AutoDetectionModal
              files={droppedFiles}
              isOpen={showAutoDetectModal}
              onClose={() => setShowAutoDetectModal(false)}
              allTools={TOOLS_DATA}
              onSelectToolForFiles={handleSelectToolForFiles}
              currentLang={currentLang}
            />
          )}

          {legalModalType && (
            <LegalPagesModal
              pageType={legalModalType}
              onClose={() => setLegalModalType(null)}
              onSelectTool={handleSelectTool}
            />
          )}
        </Suspense>
      </div>
    </div>
  );
}
