'use client';

import React, { useState } from 'react';
import { RouterProvider, useRouter } from './router';
import { AnnouncementBar } from './components/AnnouncementBar';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import dynamic from 'next/dynamic';
import type { LegalTab } from './components/LegalModal';
import { MobileBottomNav } from './components/MobileBottomNav';

// Code-split heavy interactive modals & drawer (ssr: false for client-only interactivity)
const CartDrawer = dynamic(() => import('./components/CartDrawer').then((m) => m.CartDrawer), {
  ssr: false,
});
const CameraInspectorModal = dynamic(
  () => import('./components/CameraInspectorModal').then((m) => m.CameraInspectorModal),
  { ssr: false }
);
const CheckoutModal = dynamic(() => import('./components/CheckoutModal').then((m) => m.CheckoutModal), {
  ssr: false,
});
const StudioQuoteModal = dynamic(
  () => import('./components/StudioQuoteModal').then((m) => m.StudioQuoteModal),
  { ssr: false }
);
const BlogModal = dynamic(() => import('./components/BlogModal').then((m) => m.BlogModal), {
  ssr: false,
});
const LegalModal = dynamic(() => import('./components/LegalModal').then((m) => m.LegalModal), {
  ssr: false,
});

import { WhatsAppLiveChat } from './components/WhatsAppLiveChat';
import { HomePage } from './views/HomePage';

// Code-split secondary page views into independent chunks while preserving SSR HTML
const ShopPage = dynamic(() => import('./views/ShopPage').then((m) => m.ShopPage));
const AboutPage = dynamic(() => import('./views/AboutPage').then((m) => m.AboutPage));
const ContactPage = dynamic(() => import('./views/ContactPage').then((m) => m.ContactPage));
const BlogPage = dynamic(() => import('./views/BlogPage').then((m) => m.BlogPage));
const CompliancePage = dynamic(() => import('./views/CompliancePage').then((m) => m.CompliancePage));
const SingleProductPage = dynamic(() => import('./views/SingleProductPage').then((m) => m.SingleProductPage));
const CartPage = dynamic(() => import('./views/CartPage').then((m) => m.CartPage));
const CheckoutPage = dynamic(() => import('./views/CheckoutPage').then((m) => m.CheckoutPage));
const NotFoundPage = dynamic(() => import('./views/NotFoundPage').then((m) => m.NotFoundPage));

import { Product } from './types';
import { PRODUCTS } from './data/products';
import { BlogPost } from './data/blog';
import { useCartStore } from './store/useCartStore';

function AppContent() {
  const { route, navigate, navigateToProduct, navigateToCategory } = useRouter();
  const isCartOpen = useCartStore((s) => s.isOpen);

  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [isQuoteOpen, setIsQuoteOpen] = useState<boolean>(false);
  const [isLegalOpen, setIsLegalOpen] = useState<boolean>(false);
  const [legalTab, setLegalTab] = useState<LegalTab>('terms');

  const handleOpenLegal = (tab: LegalTab) => {
    setLegalTab(tab);
    setIsLegalOpen(true);
  };

  const handleNavigate = (page: string, category?: string) => {
    const p = page.toLowerCase();
    if (p === 'home') {
      navigate('/');
    } else if (p === 'shop') {
      navigateToCategory(category || 'all');
    } else if (p === 'about') {
      navigate('/about');
    } else if (p === 'contact') {
      navigate('/contact');
    } else if (p === 'blog') {
      navigate('/blog');
    } else if (p === 'compliance') {
      navigate('/compliance');
    } else if (p === 'cart') {
      navigate('/cart');
    } else if (p === 'checkout') {
      navigate('/checkout');
    } else {
      navigate(`/${p}`);
    }
  };

  const handleInspect = (product: Product) => {
    setInspectedProduct(product);
  };

  const handleReadPost = (post: BlogPost) => {
    setSelectedPost(null);
    navigate(`/blog/${post.slug || post.id}`, { scroll: false });
  };

  // Determine current active page for header navigation highlight
  const activeHeaderPage = route.view === '404' ? '' : route.view;

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans selection:bg-amber-400 selection:text-slate-900 overflow-x-hidden w-full relative">
      {/* Top Automated Announcement Marquee */}
      <AnnouncementBar />

      {/* WooCommerce Top Header Navigation with Active Page State & Direct Route Sync */}
      <Header
        currentPage={activeHeaderPage}
        onNavigate={handleNavigate}
        onOpenCheckout={() => setIsCheckoutOpen(true)}
      />

      {/* Distinct WooCommerce Page Router Views */}
      <main className="flex-1 w-full">
        {route.view === 'home' && (
          <HomePage
            onInspectProduct={handleInspect}
            onSelectProduct={navigateToProduct}
            onNavigateShop={(cat) => navigateToCategory(cat || 'all')}
            onNavigateAbout={() => navigate('/about')}
            onNavigateContact={() => navigate('/contact')}
            onNavigateBlog={() => navigate('/blog')}
            onOpenCompliance={() => navigate('/compliance')}
            onOpenQuote={() => setIsQuoteOpen(true)}
            onReadPost={handleReadPost}
          />
        )}

        {route.view === 'shop' && (
          <ShopPage
            onInspectProduct={handleInspect}
            onSelectProduct={navigateToProduct}
            initialCategory={route.category || 'all'}
            initialSearchQuery={route.searchQuery || ''}
            onNavigateHome={() => navigate('/')}
          />
        )}

        {route.view === 'product' && (
          <SingleProductPage
            key={route.product?.id || PRODUCTS[0].id}
            product={route.product || PRODUCTS[0]}
            onNavigateShop={(cat) => navigateToCategory(cat || 'all')}
            onNavigateHome={() => navigate('/')}
            onSelectProduct={navigateToProduct}
            onOpenCompliance={() => navigate('/compliance')}
            onOpenQuote={() => setIsQuoteOpen(true)}
            onOpenCheckout={() => setIsCheckoutOpen(true)}
          />
        )}

        {route.view === 'about' && (
          <AboutPage
            onNavigateHome={() => navigate('/')}
            onNavigateShop={() => navigate('/shop')}
            onOpenCompliance={() => navigate('/compliance')}
            onOpenQuote={() => setIsQuoteOpen(true)}
          />
        )}

        {route.view === 'contact' && (
          <ContactPage
            onNavigateHome={() => navigate('/')}
            onOpenCompliance={() => navigate('/compliance')}
          />
        )}

        {route.view === 'blog' && (
          <BlogPage
            onNavigateHome={() => navigate('/')}
            onReadPost={handleReadPost}
          />
        )}

        {route.view === 'compliance' && (
          <CompliancePage
            onNavigateHome={() => navigate('/')}
            onNavigateShop={() => navigate('/shop')}
            onOpenQuote={() => setIsQuoteOpen(true)}
          />
        )}

        {route.view === 'cart' && (
          <CartPage
            onNavigateHome={() => navigate('/')}
            onNavigateShop={() => navigate('/shop')}
            onOpenCheckout={() => navigate('/checkout')}
          />
        )}

        {route.view === 'checkout' && (
          <CheckoutPage
            onNavigateHome={() => navigate('/')}
            onNavigateShop={() => navigate('/shop')}
          />
        )}

        {route.view === '404' && <NotFoundPage />}
      </main>

      {/* Global Footer with Pages and Legal sections */}
      <Footer
        onNavigate={handleNavigate}
        onOpenQuote={() => setIsQuoteOpen(true)}
        onScrollToTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        onOpenLegal={handleOpenLegal}
      />

      {/* Mobile Sticky Bottom Navigation */}
      <MobileBottomNav
        currentPage={activeHeaderPage}
        onNavigate={handleNavigate}
        onOpenCheckout={() => setIsCheckoutOpen(true)}
      />

      {/* Persistent Zustand Slide-Over Cart Drawer (mounted lazily when opened) */}
      {isCartOpen && (
        <CartDrawer
          onOpenCheckout={() => setIsCheckoutOpen(true)}
          onOpenQuote={() => setIsQuoteOpen(true)}
          onOpenCompliance={() => navigate('/compliance')}
          onOpenLegal={handleOpenLegal}
          onSelectProduct={navigateToProduct}
        />
      )}

      {/* 8K Studio Camera Tester Modal */}
      {inspectedProduct && (
        <CameraInspectorModal
          product={inspectedProduct}
          onClose={() => setInspectedProduct(null)}
        />
      )}

      {/* Checkout Modal */}
      {isCheckoutOpen && (
        <CheckoutModal
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          onOpenCompliance={() => {
            setIsCheckoutOpen(false);
            navigate('/compliance');
          }}
          onOpenLegal={handleOpenLegal}
        />
      )}

      {/* Legal & Compliance Modal */}
      {isLegalOpen && (
        <LegalModal
          isOpen={isLegalOpen}
          onClose={() => setIsLegalOpen(false)}
          initialTab={legalTab}
          onOpenCompliance={() => {
            setIsLegalOpen(false);
            navigate('/compliance');
          }}
        />
      )}

      {/* Studio Purchase Order (PO) Requisition Modal */}
      {isQuoteOpen && (
        <StudioQuoteModal
          isOpen={isQuoteOpen}
          onClose={() => setIsQuoteOpen(false)}
        />
      )}

      {/* Full-Length Blog Article Reader Modal */}
      {(selectedPost || route.blogPost) && (
        <BlogModal
          post={selectedPost || route.blogPost || null}
          onClose={() => {
            setSelectedPost(null);
            if (route.blogPost) {
              navigate('/blog', { scroll: false });
            }
          }}
        />
      )}

      {/* Floating WhatsApp Live Chat & Direct Call Widget */}
      <WhatsAppLiveChat hasProductStickyBar={route.view === 'product'} />
    </div>
  );
}

export default function App({ initialPath = '/' }: { initialPath?: string }) {
  return (
    <RouterProvider initialPath={initialPath}>
      <AppContent />
    </RouterProvider>
  );
}
