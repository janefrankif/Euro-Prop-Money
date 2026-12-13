'use client';

import React from 'react';
import Image from 'next/image';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  ShieldCheck,
  ShoppingBag,
  Tag,
} from 'lucide-react';
import { BLOG_POSTS, BlogPost } from '../data/blog';
import { Link } from '../router';

interface BlogPostPageProps {
  post: BlogPost;
}

export const BlogPostPage: React.FC<BlogPostPageProps> = ({ post }) => {
  const canonicalUrl = `https://www.europropmoney.de/blog/${post.slug || post.id}`;
  const relatedPosts = BLOG_POSTS.filter((p) => p.id !== post.id).slice(0, 3);

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.summary,
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    image: post.image,
    keywords: post.tags.join(', '),
    articleSection: post.category,
    author: {
      '@type': 'Organization',
      name: 'Euro Prop Money Editorial Board',
      url: 'https://www.europropmoney.de/about',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Euro Prop Money EU',
      url: 'https://www.europropmoney.de',
      logo: {
        '@type': 'ImageObject',
        url: 'https://www.europropmoney.de/hero_cover_hd.jpg',
        width: 1200,
        height: 630,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://www.europropmoney.de/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Blog & Guides',
        item: 'https://www.europropmoney.de/blog',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: canonicalUrl,
      },
    ],
  };

  return (
    <article className="w-full bg-white min-h-screen py-10 lg:py-16 text-slate-900 overflow-x-hidden">
      <script
        id="blog-article-json-ld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        id="blog-post-breadcrumb-json-ld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 mb-6"
        >
          <Link to="/" className="hover:text-amber-600 transition-colors cursor-pointer">
            Home
          </Link>
          <span>/</span>
          <Link to="/blog" className="hover:text-amber-600 transition-colors cursor-pointer">
            Blog &amp; Guides
          </Link>
          <span>/</span>
          <span className="text-slate-900 font-semibold truncate max-w-[260px] sm:max-w-md">
            {post.title}
          </span>
        </nav>

        {/* Back to Blog */}
        <div className="mb-6">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-amber-600 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Production Guides</span>
          </Link>
        </div>

        {/* Article Header */}
        <header className="mb-8 pb-6 border-b border-slate-200">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-500 mb-3">
            <span className="inline-flex items-center gap-1.5 text-amber-700 font-bold uppercase tracking-wider bg-amber-50 border border-amber-200 px-2.5 py-1 rounded">
              <Tag className="w-3 h-3" />
              {post.category}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              <time dateTime={post.publishedAt}>{post.date}</time>
            </span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {post.readTime}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
            {post.title}
          </h1>
        </header>

        {/* Featured Image */}
        {post.image && (
          <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden bg-slate-950 mb-8 shadow-md">
            <Image
              src={post.image}
              alt={post.title}
              fill
              priority
              sizes="(max-width: 896px) 100vw, 896px"
              referrerPolicy="no-referrer"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent pointer-events-none" />
          </div>
        )}

        {/* Executive Summary */}
        <div className="p-5 sm:p-6 rounded-xl bg-amber-50/80 border border-amber-200 text-sm sm:text-base text-amber-950 font-medium leading-relaxed mb-8">
          {post.summary}
        </div>

        {/* Full Article Body */}
        <div className="space-y-5 text-sm sm:text-base text-slate-700 leading-relaxed mb-10">
          {post.content.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        {/* Tags */}
        <div className="py-5 border-y border-slate-200 flex flex-wrap items-center gap-2 mb-8">
          <span className="text-xs font-mono text-slate-500 font-semibold">TOPICS:</span>
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="text-xs font-mono text-slate-700 bg-slate-100 px-3 py-1 rounded border border-slate-200"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Legal Safe Harbor & Action CTA */}
        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 mb-14 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              <strong className="text-slate-900 block mb-0.5">
                ECB Decision 2013/10 &amp; Bank of England Compliance
              </strong>
              All Euro &amp; UK prop banknotes featured in this guide are manufactured strictly for legal motion picture, television, and studio media use.
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/shop"
              className="inline-flex items-center justify-center min-h-[44px] gap-2 px-4 py-2 bg-slate-900 hover:bg-amber-400 text-white hover:text-slate-950 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Browse Shop</span>
            </Link>
            <Link
              to="/compliance"
              className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 bg-white border border-slate-300 hover:border-amber-400 text-slate-800 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors"
            >
              Legal Specs
            </Link>
          </div>
        </div>

        {/* Related Production Guides */}
        <section aria-labelledby="related-guides-heading" className="pt-8 border-t border-slate-200">
          <div className="flex items-center justify-between mb-6">
            <h2 id="related-guides-heading" className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-600" />
              <span>Related Production Guides</span>
            </h2>
            <Link
              to="/blog"
              className="text-xs font-bold text-amber-700 hover:text-amber-800 uppercase tracking-wider"
            >
              All Guides
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {relatedPosts.map((related) => (
              <Link
                key={related.id}
                to={`/blog/${related.slug || related.id}`}
                className="group rounded-xl border border-slate-200 bg-white p-5 hover:border-amber-400 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-700 block mb-2">
                    {related.category}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-amber-600 transition-colors line-clamp-2 mb-2">
                    {related.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2 mb-4">{related.summary}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 group-hover:text-amber-600">
                  <span>Read Guide</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </article>
  );
};
