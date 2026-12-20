import { NextResponse } from 'next/server';
import { PRODUCTS } from '../../data/products';
import { BLOG_POSTS } from '../../data/blog';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const SITE_BASE_URL = 'https://www.europropmoney.de';
const CATALOG_LAST_MOD = '2026-12-20';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function parseBlogDateToIso(dateLabel: string): string {
  const parsed = Date.parse(`1 ${dateLabel}`);
  if (!Number.isNaN(parsed)) {
    return new Date(parsed).toISOString().split('T')[0];
  }
  return CATALOG_LAST_MOD;
}

export async function GET() {
  // Only submit genuine, unique, canonical, indexable URLs.
  // Internal search URLs (/shop?q=...) are intentionally excluded and marked noindex.
  const staticPages = [
    { url: `${SITE_BASE_URL}/`, priority: '1.0', changefreq: 'daily', lastmod: CATALOG_LAST_MOD },
    { url: `${SITE_BASE_URL}/shop`, priority: '0.9', changefreq: 'daily', lastmod: CATALOG_LAST_MOD },
    { url: `${SITE_BASE_URL}/about`, priority: '0.7', changefreq: 'monthly', lastmod: CATALOG_LAST_MOD },
    { url: `${SITE_BASE_URL}/contact`, priority: '0.8', changefreq: 'monthly', lastmod: CATALOG_LAST_MOD },
    { url: `${SITE_BASE_URL}/blog`, priority: '0.8', changefreq: 'weekly', lastmod: '2026-11-01' },
    { url: `${SITE_BASE_URL}/compliance`, priority: '0.8', changefreq: 'monthly', lastmod: CATALOG_LAST_MOD },
  ];

  const categoryPages = ['single', 'prop-money-uk', 'holographic-stickers'].map((cat) => ({
    url: `${SITE_BASE_URL}/shop?category=${cat}`,
    priority: '0.85',
    changefreq: 'weekly',
    lastmod: CATALOG_LAST_MOD,
  }));

  const productPages = PRODUCTS.map((product) => ({
    url: `${SITE_BASE_URL}/products/${product.slug || product.id}`,
    priority: '0.9',
    changefreq: 'weekly',
    lastmod: CATALOG_LAST_MOD,
  }));

  const blogPages = BLOG_POSTS.map((post) => ({
    url: `${SITE_BASE_URL}/blog/${post.slug || post.id}`,
    priority: '0.8',
    changefreq: 'monthly',
    lastmod: parseBlogDateToIso(post.date),
  }));

  const allUrls = [...staticPages, ...categoryPages, ...productPages, ...blogPages];

  const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (item) => `  <url>
    <loc>${escapeXml(item.url)}</loc>
    <lastmod>${item.lastmod}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  return new NextResponse(xmlContent, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
