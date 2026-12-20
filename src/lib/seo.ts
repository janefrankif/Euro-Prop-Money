import type { Metadata } from 'next';
import { parsePath } from './routes';

export interface SEOConfig {
  title: string;
  description: string;
  canonicalPath?: string;
  keywords?: string[];
  ogImage?: string;
  noIndex?: boolean;
  type?: 'website' | 'article';
}

const BASE_URL = 'https://www.europropmoney.de';
const DEFAULT_OG_IMAGE = `${BASE_URL}/hero_cover_hd.jpg`;

function fitTitle(raw: string, maxLen = 60): string {
  const clean = raw.trim().replace(/\s+/g, ' ');
  if (clean.length <= maxLen) return clean;
  // Strip trailing "| Brand" suffix if that alone brings length within limit
  const parts = clean.split(' | ');
  if (parts.length > 1 && parts[0].length <= maxLen && parts[0].length >= 25) {
    return parts[0];
  }
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  if (lastSpace > 24) {
    let trimmed = sliced.slice(0, lastSpace).replace(/[,:;|\-–]+$/, '').trim();
    trimmed = trimmed.replace(/\s+(?:and|or|for|in|of|to|with|on|the|a|an|&)$/i, '').trim();
    return trimmed;
  }
  return clean.slice(0, maxLen);
}

function fitDescription(raw: string, maxLen = 160): string {
  const clean = raw.trim().replace(/\s+/g, ' ');
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 3);
  const lastSpace = sliced.lastIndexOf(' ');
  if (lastSpace > 90) {
    return `${sliced.slice(0, lastSpace).replace(/[,:;|\-–]+$/, '')}...`;
  }
  return `${sliced}...`;
}

/**
 * Resolves exact title, description, canonical path, OG image, and indexability for any route path.
 * Used identically in Next.js server generateMetadata() and client RouterProvider updates.
 */
export function resolveRouteSEO(fullPath: string): SEOConfig & { is404: boolean } {
  const route = parsePath(fullPath);

  if (route.keywordTarget) {
    const kt = route.keywordTarget;
    const brandSuffix = ' | CINE EURO';
    const baseTitle =
      kt.metaTitle.length + brandSuffix.length <= 60 ? `${kt.metaTitle}${brandSuffix}` : kt.metaTitle;
    const isDedicatedPage =
      (route.view === 'product' && Boolean(route.product)) || kt.targetView === 'compliance';
    const canonicalPath =
      route.view === 'product' && route.product
        ? `/products/${route.product.slug}`
        : kt.targetView === 'compliance'
        ? '/compliance'
        : '/shop';

    return {
      title: fitTitle(baseTitle),
      description: fitDescription(kt.metaDescription),
      canonicalPath,
      keywords: [kt.keyword, 'prop money uk', 'prop money euro', 'ecb 2013/10 prop money'],
      ogImage: route.product?.image || DEFAULT_OG_IMAGE,
      noIndex: !isDedicatedPage,
      type: 'website',
      is404: false,
    };
  }

  switch (route.view) {
    case 'home':
      return {
        title: 'Prop Money UK & Prop Money Euro | Cinema Prop Banknotes',
        description:
          'Order studio-grade prop money UK (£5–£50) and prop money euro (€5–€500). ECB 2013/10 & Bank of England compliant 8K film currency stacks with 24H dispatch.',
        canonicalPath: '/',
        keywords: [
          'prop money uk',
          'prop money euro',
          'buy prop money uk',
          'buy prop money euro',
          'film prop banknotes',
        ],
        ogImage: DEFAULT_OG_IMAGE,
        type: 'website',
        is404: false,
      };

    case 'shop': {
      // Unmatched user search queries should canonicalize to /shop and remain noindex to prevent crawl bloat
      if (route.searchQuery) {
        return {
          title: `Search Prop Money Catalog | CINE EURO`,
          description:
            'Search ECB 2013/10 & Bank of England compliant Prop Money UK (£5–£50), Prop Money Euro (€5–€500), and Holographic Stickers with 24H courier dispatch.',
          canonicalPath: '/shop',
          ogImage: DEFAULT_OG_IMAGE,
          noIndex: true,
          type: 'website',
          is404: false,
        };
      }

      if (route.category === 'prop-money-uk') {
        return {
          title: 'Prop Money UK | £5–£50 British Pound Film Notes',
          description:
            'Order studio-grade Prop Money UK (£5, £10, £20, £50) calibrated for 8K film & TV sets. Non-glare matte finish with fast UK & EU courier dispatch.',
          canonicalPath: '/shop?category=prop-money-uk',
          keywords: ['prop money uk', 'british prop money', '£20 prop notes', '£50 prop money uk'],
          ogImage: `${BASE_URL}/images/prop-money-uk-stacks.jpg`,
          type: 'website',
          is404: false,
        };
      }

      if (route.category === 'single') {
        return {
          title: 'Prop Money Euro | €5–€500 Studio Film Banknotes',
          description:
            'Shop ECB 2013/10 certified Prop Money Euro (€5–€500) stacks. Non-reflective 120gsm matte cellulose notes calibrated for ARRI & RED 8K cameras.',
          canonicalPath: '/shop?category=single',
          keywords: ['prop money euro', 'euro prop money', '50 euro prop money', '100 euro prop money'],
          ogImage: DEFAULT_OG_IMAGE,
          type: 'website',
          is404: false,
        };
      }

      if (route.category === 'holographic-stickers') {
        return {
          title: 'Holographic Stickers | £10 & £20 Prop Foil Strips',
          description:
            'Precision die-cut £10 and £20 holographic foil security stickers for hero top prop banknotes. Zero hotspot glare under 8K macro cinema lenses.',
          canonicalPath: '/shop?category=holographic-stickers',
          keywords: ['holographic stickers', 'prop money hologram', 'uk prop money foil stickers'],
          ogImage: 'https://lh3.googleusercontent.com/d/1oBUbTrlfJfEvGHV4jAlzalH5jPbOBaOH',
          type: 'website',
          is404: false,
        };
      }

      return {
        title: 'Shop Prop Money UK & Prop Money Euro Catalog',
        description:
          'Browse ECB 2013/10 & Bank of England compliant Prop Money UK (£5–£50), Prop Money Euro (€5–€500), and Holographic Stickers with 24H courier dispatch.',
        canonicalPath: '/shop',
        keywords: ['prop money uk', 'prop money euro', 'buy prop money online', 'holographic stickers'],
        ogImage: DEFAULT_OG_IMAGE,
        type: 'website',
        is404: false,
      };
    }

    case 'product': {
      const p = route.product!;
      const priceStr = p.price % 1 === 0 ? `€${p.price.toFixed(0)}` : `€${p.price.toFixed(2)}`;
      const categoryLabel =
        p.coreCategory === 'prop-money-uk'
          ? 'Prop Money UK'
          : p.coreCategory === 'holographic-stickers'
          ? 'Studio Foil'
          : 'Prop Money Euro';
      const titleCandidate = `${p.name} (${priceStr}) | ${categoryLabel}`;
      const rawDesc = `Order ${p.name} (${p.faceValue}, ${p.billsPerUnit} ${
        p.unitLabel || 'Notes'
      }) from ${priceStr}. Anti-glare matte finish for 8K cameras. ${p.compliance.standard} with 24H dispatch.`;

      return {
        title: fitTitle(titleCandidate),
        description: fitDescription(rawDesc),
        canonicalPath: `/products/${p.slug}`,
        keywords: [
          p.name.toLowerCase(),
          categoryLabel.toLowerCase(),
          'prop money uk',
          'prop money euro',
        ],
        ogImage: p.image,
        type: 'website',
        is404: false,
      };
    }

    case 'about':
      return {
        title: 'About CINE EURO | Prop Money UK & Euro Studio Supply',
        description:
          'Founded in Berlin in 2018, CINE EURO supplies camera-calibrated prop money UK and prop money euro stacks to 450+ films, TV series, and AI studios.',
        canonicalPath: '/about',
        keywords: ['about cine euro', 'euro prop money studio', 'prop money uk supplier'],
        ogImage: 'https://lh3.googleusercontent.com/d/1ul64PsZazjArasKwjjWiDmW-ZzH1FOdj',
        type: 'website',
        is404: false,
      };

    case 'contact':
      return {
        title: 'Contact Soundstage Dispatch & Studio PO Desk | CINE EURO',
        description:
          '24/7 dispatch support for prop money UK and prop money euro orders. Berlin, London & Paris hubs with same-day soundstage courier and VAT invoicing.',
        canonicalPath: '/contact',
        keywords: ['contact prop money supplier', 'soundstage courier dispatch', 'studio po quote'],
        ogImage: DEFAULT_OG_IMAGE,
        type: 'website',
        is404: false,
      };

    case 'blog':
      if (route.blogPost) {
        const post = route.blogPost;
        return {
          title: fitTitle(post.title),
          description: fitDescription(post.summary),
          canonicalPath: `/blog/${post.slug}`,
          keywords: [...post.tags, 'prop money uk', 'prop money euro'],
          ogImage: post.image || DEFAULT_OG_IMAGE,
          type: 'article',
          is404: false,
        };
      }
      return {
        title: 'Prop Money Blog & Film Production Guides | CINE EURO',
        description:
          'Expert guides for prop masters and line producers on ECB Decision 2013/10 compliance, 8K camera testing, and soundstage prop currency logistics.',
        canonicalPath: '/blog',
        keywords: ['prop money blog', 'ecb decision 2013/10 guide', 'film production prop guides'],
        ogImage: DEFAULT_OG_IMAGE,
        type: 'website',
        is404: false,
      };

    case 'compliance':
      return {
        title: 'ECB Decision 2013/10 & UK Prop Money Legal Compliance',
        description:
          'Official guide to ECB Decision 2013/10 & Bank of England banknote reproduction rules. Learn legal scale variance, indelible markings & customs clearance.',
        canonicalPath: '/compliance',
        keywords: ['is prop money legal', 'ecb decision 2013/10', 'bank of england prop money rules'],
        ogImage: DEFAULT_OG_IMAGE,
        type: 'website',
        is404: false,
      };

    case 'cart':
      return {
        title: 'Shopping Cart | CINE EURO Prop Money',
        description: 'Review your studio prop money order items, select package quantities, and proceed to checkout.',
        canonicalPath: '/cart',
        keywords: ['prop money cart', 'order euro prop money'],
        ogImage: DEFAULT_OG_IMAGE,
        type: 'website',
        is404: false,
        noIndex: true,
      };

    case 'checkout':
      return {
        title: 'Checkout | CINE EURO Prop Money',
        description: 'Enter soundstage delivery details and complete your studio prop money order.',
        canonicalPath: '/checkout',
        keywords: ['prop money checkout', 'buy prop money'],
        ogImage: DEFAULT_OG_IMAGE,
        type: 'website',
        is404: false,
        noIndex: true,
      };

    case '404':
    default:
      return {
        title: 'Page Not Found | CINE EURO Prop Money',
        description:
          'The requested prop money UK or prop money euro product page could not be located. Browse our compliant studio film prop catalog.',
        canonicalPath: route.path,
        ogImage: DEFAULT_OG_IMAGE,
        noIndex: true,
        type: 'website',
        is404: true,
      };
  }
}

/**
 * Enterprise programmatic metadata generator adhering strictly to Google SERP guidelines:
 * - Title tags <= 60 characters
 * - Meta descriptions <= 160 characters
 */
export function buildMetadata({
  title,
  description,
  canonicalPath = '/',
  keywords = [],
  ogImage = DEFAULT_OG_IMAGE,
  noIndex = false,
  type = 'website',
}: SEOConfig): Metadata {
  const cleanTitle = fitTitle(title);
  const cleanDescription = fitDescription(description);
  const canonicalUrl = `${BASE_URL}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`;
  const resolvedOgImage = ogImage.startsWith('http') ? ogImage : `${BASE_URL}${ogImage}`;

  return {
    metadataBase: new URL(BASE_URL),
    title: cleanTitle,
    description: cleanDescription,
    keywords,
    ...(noIndex
      ? {
          robots: { index: false, follow: true },
        }
      : {
          alternates: {
            canonical: canonicalUrl,
          },
          robots: {
            index: true,
            follow: true,
            googleBot: {
              index: true,
              follow: true,
              'max-video-preview': -1,
              'max-image-preview': 'large',
              'max-snippet': -1,
            },
          },
        }),
    openGraph: {
      title: cleanTitle,
      description: cleanDescription,
      url: canonicalUrl,
      siteName: 'CINE EURO · Euro Prop Money EU',
      locale: 'en_GB',
      type,
      images: [
        {
          url: resolvedOgImage,
          width: 1200,
          height: 630,
          alt: cleanTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: cleanTitle,
      description: cleanDescription,
      images: [resolvedOgImage],
    },
  };
}

export interface OrganizationSchemaProps {
  name: string;
  url: string;
  logoUrl?: string;
  telephone?: string;
  email?: string;
  address?: {
    street: string;
    city: string;
    region: string;
    postalCode: string;
    country: string;
  };
  sameAs?: string[];
}

export function generateOrganizationSchema(props: OrganizationSchemaProps) {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: props.name,
    url: props.url,
    image: `${props.url}/hero_cover_hd.jpg`,
    logo: props.logoUrl || `${props.url}/favicon.svg`,
    telephone: props.telephone || '+44 7456 042074',
    email: props.email || 'dispatch@europropmoney.de',
    priceRange: '€69–€2999',
    address: {
      '@type': 'PostalAddress',
      streetAddress: props.address?.street || 'Stralauer Allee 7',
      addressLocality: props.address?.city || 'Berlin',
      addressRegion: props.address?.region || 'Berlin',
      postalCode: props.address?.postalCode || '10245',
      addressCountry: props.address?.country || 'DE',
    },
    sameAs: props.sameAs || [],
  };
}

export interface ProductSchemaProps {
  name: string;
  description: string;
  image: string;
  sku: string;
  price: number;
  currency?: string;
  ratingValue?: number;
  reviewCount?: number;
  availability?: 'InStock' | 'PreOrder' | 'OutOfStock';
  brand?: string;
  url: string;
}

export function generateProductSchema(props: ProductSchemaProps) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: props.name,
    description: props.description,
    image: props.image,
    sku: props.sku,
    brand: {
      '@type': 'Brand',
      name: props.brand || 'CINE EURO',
    },
    offers: {
      '@type': 'Offer',
      url: props.url,
      priceCurrency: props.currency || 'EUR',
      price: props.price.toFixed(2),
      priceValidUntil: '2027-12-31',
      availability: `https://schema.org/${props.availability || 'InStock'}`,
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: 'Euro Prop Money EU',
      },
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: props.ratingValue || 5.0,
      reviewCount: props.reviewCount || 48,
      bestRating: 5,
      worstRating: 1,
    },
  };
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function generateBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export interface FAQItem {
  question: string;
  answer: string;
}

export function generateFAQSchema(faqs: FAQItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}
