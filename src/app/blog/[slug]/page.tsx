import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AppWrapper from '../../AppWrapper';
import { buildMetadata, resolveRouteSEO } from '../../../lib/seo';
import { BLOG_POSTS } from '../../../data/blog';
import { findBlogPost } from '../../../lib/routes';

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({
    slug: post.slug || post.id,
  }));
}

export const dynamicParams = true;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const seo = resolveRouteSEO(`/blog/${slug}`);
  return buildMetadata(seo);
}

export default async function BlogPostRoutePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = findBlogPost(slug);

  if (!post) {
    notFound();
  }

  return <AppWrapper initialPath={`/blog/${post.slug || post.id}`} />;
}
