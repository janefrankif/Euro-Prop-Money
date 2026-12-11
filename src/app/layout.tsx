import type { Metadata } from 'next';
import { Comic_Neue } from 'next/font/google';
import './globals.css';

const comicNeue = Comic_Neue({
  weight: ['300', '400', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-comic-neue',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.europropmoney.de'),
  title: 'Prop Money UK & Prop Money Euro | Cinema Prop Banknotes',
  description:
    'Order studio-grade prop money UK (£5–£50) and prop money euro (€5–€500). ECB 2013/10 & Bank of England compliant 8K film currency stacks with 24H dispatch.',
  keywords: [
    'prop money uk',
    'prop money euro',
    'buy prop money uk',
    'uk prop money',
    'british prop money',
    'pound sterling prop money',
    '5 pound prop money',
    '10 pound prop money',
    '20 pound prop money',
    '50 pound prop money',
    'euro prop money',
    'buy prop money euro online',
    'prop euros',
    'fake money euro',
    'prop money euros',
    'buy prop money euro',
    'fake euro prop money',
    'buy prop money online',
    'fake cash stacks',
    'fake cash bundles',
    'european prop money',
    'is prop money legal',
    '20 euro prop money',
    '50 euro prop money',
    '100 euro prop money',
    '500 euro prop money',
    'prop money euro realistic',
    'prop money uk realistic',
  ],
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
  icons: {
    icon: '/favicon.svg',
  },
  verification: {
    google: 'UEEy6AntodYzc7Vc6Zcl5rtaQat9YfgYObO1YM23xrM',
  },
  openGraph: {
    title: 'Prop Money UK & Prop Money Euro | Cinema Prop Banknotes',
    description:
      'Studio-grade prop money UK (£5–£50) and prop money euro (€5–€500) bundles calibrated for 8K film studios, TV sets, and music video productions.',
    url: 'https://www.europropmoney.de/',
    siteName: 'CINE EURO · Euro Prop Money EU',
    locale: 'en_GB',
    type: 'website',
    images: [
      {
        url: '/hero_cover_hd.jpg',
        width: 1200,
        height: 630,
        alt: 'prop money uk and prop money euro',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Prop Money UK & Prop Money Euro | Cinema Prop Banknotes',
    description:
      'Studio-grade prop money UK (£5–£50) and prop money euro (€5–€500) bundles calibrated for 8K film studios and television productions.',
    images: [
      {
        url: '/hero_cover_hd.jpg',
        alt: 'prop money uk and prop money euro',
      },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': 'https://www.europropmoney.de/#website',
      name: 'CINE EURO · Euro Prop Money EU',
      url: 'https://www.europropmoney.de',
      potentialAction: {
        '@type': 'SearchAction',
        target: 'https://www.europropmoney.de/shop?q={search_term_string}',
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      '@id': 'https://www.europropmoney.de/#business',
      name: 'CINE EURO - Studio Grade Prop Money',
      url: 'https://www.europropmoney.de',
      image: 'https://www.europropmoney.de/hero_cover_hd.jpg',
      logo: 'https://www.europropmoney.de/favicon.svg',
      priceRange: '€69–€2999',
      telephone: '+61 480 802 872',
      email: 'dispatch@europropmoney.de',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Stralauer Allee 7',
        postalCode: '10245',
        addressLocality: 'Berlin',
        addressRegion: 'Berlin-Bezirk Friedrichshain-Kreuzberg',
        addressCountry: 'DE',
      },
      areaServed: ['United Kingdom', 'European Union', 'Germany', 'France', 'Worldwide'],
      description:
        'Specialist supplier of realistic, camera-calibrated Prop Money UK (£5–£50) and Prop Money Euro (€5–€500) stacks and stunt currency for television and motion pictures.',
    },
  ];

  return (
    <html lang="en" className={`dark scroll-smooth overflow-x-hidden ${comicNeue.variable}`} suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${comicNeue.className} bg-white text-slate-900 antialiased selection:bg-amber-400 selection:text-slate-950 overflow-x-hidden`}
      >
        <script
          id="ld-json"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
