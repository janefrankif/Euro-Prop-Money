import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AppWrapper from '../../AppWrapper';
import { buildMetadata, resolveRouteSEO } from '../../../lib/seo';
import { PRODUCTS } from '../../../data/products';
import { findProduct } from '../../../lib/routes';

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({
    id: p.slug || p.id,
  }));
}

export const dynamicParams = true;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const seo = resolveRouteSEO(`/products/${id}`);
  return buildMetadata(seo);
}

export default async function ProductRoutePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = findProduct(id);

  if (!product) {
    notFound();
  }

  return <AppWrapper initialPath={`/products/${product.slug || product.id}`} />;
}
