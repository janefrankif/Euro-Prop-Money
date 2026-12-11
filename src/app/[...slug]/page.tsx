import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AppWrapper from '../AppWrapper';
import { buildMetadata, resolveRouteSEO } from '../../lib/seo';
import { PRODUCTS } from '../../data/products';
import { BLOG_POSTS } from '../../data/blog';

export function generateStaticParams() {
  const baseRoutes = [
    { slug: ['shop'] },
    { slug: ['about'] },
    { slug: ['contact'] },
    { slug: ['blog'] },
    { slug: ['compliance'] },
  ];
  const productRoutes = PRODUCTS.map((p) => ({
    slug: ['products', p.slug || p.id],
  }));
  const blogRoutes = BLOG_POSTS.map((b) => ({
    slug: ['blog', b.slug || b.id],
  }));
  return [...baseRoutes, ...productRoutes, ...blogRoutes];
}

export const dynamicParams = true;

function buildFullPath(
  slugArray: string[] | undefined,
  resolvedSearch: { [key: string]: string | string[] | undefined }
): string {
  const pathname = '/' + (slugArray || []).join('/');
  const queryParts: string[] = [];
  for (const [key, value] of Object.entries(resolvedSearch)) {
    if (typeof value === 'string') {
      queryParts.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
    } else if (Array.isArray(value)) {
      value.forEach((v) => queryParts.push(`${encodeURIComponent(key)}=${encodeURIComponent(v)}`));
    }
  }
  const queryString = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
  return pathname + queryString;
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug?: string[] }>;
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}): Promise<Metadata> {
  const resolvedParams = await params;
  const resolvedSearch = searchParams ? await searchParams : {};
  const fullPath = buildFullPath(resolvedParams.slug, resolvedSearch);
  const seo = resolveRouteSEO(fullPath);
  return buildMetadata(seo);
}

export default async function CatchAllRoute({
  params,
  searchParams,
}: {
  params: Promise<{ slug?: string[] }>;
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedParams = await params;
  const resolvedSearch = searchParams ? await searchParams : {};
  const fullPath = buildFullPath(resolvedParams.slug, resolvedSearch);
  const seo = resolveRouteSEO(fullPath);

  if (seo.is404) {
    notFound();
  }

  return <AppWrapper initialPath={fullPath} />;
}
