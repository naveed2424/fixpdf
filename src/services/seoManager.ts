/**
 * Dynamic SEO, OpenGraph, Hreflang, Canonical URL & Schema.org Structured Data Manager for fixpdf
 */
import { SUPPORTED_LANGUAGES } from '../data/languages';

export interface PageSeoMetadata {
  title: string;
  description: string;
  canonicalPath: string;
  type?: 'website' | 'article';
  noindex?: boolean;
  ogImage?: string;
  breadcrumbs?: { name: string; url: string }[];
  softwareApp?: {
    name: string;
    description: string;
    category?: string;
    dateModified?: string;
  };
  article?: {
    headline: string;
    description: string;
    datePublished: string;
    dateModified: string;
    keywords?: string[];
  };
  howTo?: {
    name: string;
    description: string;
    steps: { step: number; title: string; description: string }[];
  };
  faqs?: { question: string; answer: string }[];
}

const SITE_ORIGIN = 'https://fixpdf.org';
const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/og-fixpdf.png`;

function setMetaTag(selector: string, attrName: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function syncHreflangLinks(baseCanonicalUrl: string, noindex?: boolean) {
  document.querySelectorAll('link[data-fixpdf-hreflang="true"]').forEach((node) => node.remove());
  if (noindex) return;

  const appendAlternate = (hreflang: string, href: string) => {
    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', hreflang);
    link.setAttribute('href', href);
    link.setAttribute('data-fixpdf-hreflang', 'true');
    document.head.appendChild(link);
  };

  appendAlternate('x-default', baseCanonicalUrl);
  for (const lang of SUPPORTED_LANGUAGES) {
    const href = lang.code === 'en' ? baseCanonicalUrl : `${baseCanonicalUrl}?lang=${encodeURIComponent(lang.code)}`;
    appendAlternate(lang.code, href);
  }
}

export function updatePageSeo(meta: PageSeoMetadata) {
  const fullTitle = meta.title.toLowerCase().includes('fixpdf') ? meta.title : `${meta.title} | fixpdf`;
  const cleanPath = meta.canonicalPath.startsWith('/') ? meta.canonicalPath : `/${meta.canonicalPath}`;
  const baseCanonicalUrl = `${SITE_ORIGIN}${cleanPath === '/' ? '/' : cleanPath}`;

  let activeUrlLocale: string | null = null;
  try {
    const paramLang = new URLSearchParams(window.location.search).get('lang')?.trim().toLowerCase();
    if (paramLang && paramLang !== 'en' && SUPPORTED_LANGUAGES.some((l) => l.code === paramLang)) {
      activeUrlLocale = paramLang;
    }
  } catch {
    // ignore URL search parse errors
  }

  const canonicalUrl = activeUrlLocale
    ? `${baseCanonicalUrl}?lang=${encodeURIComponent(activeUrlLocale)}`
    : baseCanonicalUrl;
  const socialImage = meta.ogImage || DEFAULT_OG_IMAGE;

  document.title = fullTitle;
  setMetaTag(
    'meta[name="robots"]',
    'name',
    'robots',
    meta.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1'
  );
  setMetaTag('meta[name="description"]', 'name', 'description', meta.description);
  setMetaTag('meta[property="og:title"]', 'property', 'og:title', fullTitle);
  setMetaTag('meta[property="og:description"]', 'property', 'og:description', meta.description);
  setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMetaTag('meta[property="og:type"]', 'property', 'og:type', meta.type || 'website');
  setMetaTag('meta[property="og:image"]', 'property', 'og:image', socialImage);
  setMetaTag('meta[property="og:image:width"]', 'property', 'og:image:width', '1200');
  setMetaTag('meta[property="og:image:height"]', 'property', 'og:image:height', '630');
  setMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
  setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
  setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);
  setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', socialImage);

  let linkCanonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!linkCanonical) {
    linkCanonical = document.createElement('link');
    linkCanonical.setAttribute('rel', 'canonical');
    document.head.appendChild(linkCanonical);
  }
  linkCanonical.setAttribute('href', canonicalUrl);

  syncHreflangLinks(baseCanonicalUrl, meta.noindex);

  // Inject dynamic BreadcrumbList / WebApplication / Article / HowTo / FAQPage JSON-LD
  const scriptId = 'fixpdf-route-jsonld';
  let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
  const graph: any[] = [];

  if (meta.breadcrumbs && meta.breadcrumbs.length > 0) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: meta.breadcrumbs.map((crumb, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: crumb.name,
        item: crumb.url.startsWith('http') ? crumb.url : `${SITE_ORIGIN}${crumb.url}`
      }))
    });
  }

  if (meta.softwareApp) {
    graph.push({
      '@type': 'WebApplication',
      '@id': `${canonicalUrl}#webapp`,
      name: meta.softwareApp.name,
      applicationCategory: meta.softwareApp.category || 'UtilitiesApplication',
      operatingSystem: 'All',
      browserRequirements: 'Requires HTML5 Canvas and JavaScript enabled.',
      dateModified: meta.softwareApp.dateModified || '2026-12-16',
      url: canonicalUrl,
      image: socialImage,
      description: meta.softwareApp.description,
      author: {
        '@type': 'Person',
        name: 'Naveed Afzal',
        url: `${SITE_ORIGIN}/portfolio`
      },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD'
      },
      publisher: {
        '@type': 'Organization',
        name: 'fixpdf',
        url: `${SITE_ORIGIN}/`
      }
    });
  }

  if (meta.article) {
    graph.push({
      '@type': 'Article',
      '@id': `${canonicalUrl}#article`,
      headline: meta.article.headline,
      description: meta.article.description,
      datePublished: meta.article.datePublished,
      dateModified: meta.article.dateModified,
      mainEntityOfPage: canonicalUrl,
      image: [socialImage],
      author: {
        '@type': 'Person',
        name: 'Naveed Afzal',
        jobTitle: 'Founder & Lead Writer at fixpdf',
        url: `${SITE_ORIGIN}/portfolio`
      },
      publisher: {
        '@type': 'Organization',
        name: 'fixpdf',
        url: `${SITE_ORIGIN}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_ORIGIN}/favicon.svg`
        }
      },
      ...(meta.article.keywords && meta.article.keywords.length > 0
        ? { keywords: meta.article.keywords.join(', ') }
        : {})
    });
  }

  if (meta.howTo && meta.howTo.steps.length > 0) {
    graph.push({
      '@type': 'HowTo',
      '@id': `${canonicalUrl}#howto`,
      name: meta.howTo.name,
      description: meta.howTo.description,
      step: meta.howTo.steps.map((st) => ({
        '@type': 'HowToStep',
        position: st.step,
        name: st.title,
        text: st.description
      }))
    });
  }

  if (meta.faqs && meta.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      url: canonicalUrl,
      mainEntity: meta.faqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer
        }
      }))
    });
  }

  if (graph.length > 0) {
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph
    });
  } else if (scriptEl) {
    scriptEl.remove();
  }
}
