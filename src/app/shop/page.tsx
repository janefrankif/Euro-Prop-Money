import type { Metadata } from 'next';
import AppWrapper from '../AppWrapper';
import { buildMetadata, resolveRouteSEO } from '../../lib/seo';

function buildQuery(resolvedSearch: { [key: string]: string | string[] | undefined }): string {
  const queryParts: string[] = [];
  for (const [key, value] of Object.entries(resolvedSearch)) {
    if (typeof value === 'string') {
      queryParts.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
    } else if (Array.isArray(value)) {
      value.forEach((v) => queryParts.push(`${encodeURIComponent(key)}=${encodeURIComponent(v)}`));
    }
  }
  return queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}): Promise<Metadata> {
  const resolvedSearch = searchParams ? await searchParams : {};
  const seo = resolveRouteSEO('/shop' + buildQuery(resolvedSearch));
  return buildMetadata(seo);
}

export default async function ShopRoutePage({
  searchParams,
}: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedSearch = searchParams ? await searchParams : {};
  return <AppWrapper initialPath={'/shop' + buildQuery(resolvedSearch)} />;
}
