'use client';

import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { Product } from '../types';
import { PRODUCTS } from '../data/products';
import { BLOG_POSTS, BlogPost } from '../data/blog';
import { resolveKeywordQuery, KeywordTarget } from '../data/keywordMapping';

export type PageView = 'home' | 'shop' | 'product' | 'about' | 'contact' | 'blog' | 'compliance' | '404';

export interface RouteState {
  view: PageView;
  path: string;
  category?: string;
  product?: Product;
  blogPost?: BlogPost;
  keywordTarget?: KeywordTarget;
  searchQuery?: string;
}

export function findProduct(param: string): Product | undefined {
  if (!param) return undefined;
  const clean = decodeURIComponent(param).trim().toLowerCase();
  return PRODUCTS.find(
    (p) =>
      p.id.toLowerCase() === clean ||
      p.slug.toLowerCase() === clean ||
      p.id.replace('-stack', '').toLowerCase() === clean ||
      String(p.denomination) === clean
  );
}

export function findBlogPost(param: string): BlogPost | undefined {
  if (!param) return undefined;
  const clean = decodeURIComponent(param).trim().toLowerCase();
  return BLOG_POSTS.find(
    (b) =>
      b.id.toLowerCase() === clean ||
      b.slug.toLowerCase() === clean
  );
}

export function parsePath(fullPath: string): RouteState {
  if (!fullPath) return { view: 'home', path: '/' };

  // Separate pathname and search
  const [pathnamePart, searchPart] = fullPath.split('?');
  const pathname = pathnamePart || '/';
  const search = searchPart ? `?${searchPart}` : '';

  // Normalize path: strip trailing slash except for root
  const cleanPath = pathname.length > 1 && pathname.endsWith('/') 
    ? pathname.slice(0, -1) 
    : pathname || '/';

  const searchParams = new URLSearchParams(search);
  const rawSearchQuery = searchParams.get('q') || searchParams.get('s') || searchParams.get('search') || searchParams.get('keyword') || searchParams.get('query') || '';

  // Check if incoming query matches mapped search influx terms
  if (rawSearchQuery) {
    const keywordMatch = resolveKeywordQuery(rawSearchQuery);
    if (keywordMatch) {
      if (keywordMatch.productId) {
        const prod = PRODUCTS.find((p) => p.id === keywordMatch.productId);
        if (prod) {
          return {
            view: 'product',
            path: `/products/${prod.slug}`,
            product: prod,
            keywordTarget: keywordMatch,
            searchQuery: rawSearchQuery,
          };
        }
      }
      return {
        view: keywordMatch.targetView,
        path: cleanPath,
        category: keywordMatch.categoryFilter || 'all',
        keywordTarget: keywordMatch,
        searchQuery: rawSearchQuery,
      };
    }
    return {
      view: 'shop',
      path: '/shop',
      category: 'all',
      searchQuery: rawSearchQuery,
    };
  }

  // 1. Root / Home
  if (cleanPath === '' || cleanPath === '/' || cleanPath === '/home') {
    return { view: 'home', path: '/' };
  }

  // 2. Shop page: /shop or /shop/:category or /shop?category=...
  if (cleanPath === '/shop' || cleanPath.startsWith('/shop/')) {
    let category = searchParams.get('category') || undefined;
    if (cleanPath.startsWith('/shop/')) {
      const sub = cleanPath.replace('/shop/', '').trim();
      if (sub && sub !== 'all') {
        category = sub;
      }
    }
    return { view: 'shop', path: cleanPath, category: category || 'all' };
  }

  // 3. Single Product page: /products/:id or /product/:id
  if (cleanPath.startsWith('/products/') || cleanPath.startsWith('/product/')) {
    const slug = cleanPath.startsWith('/products/') 
      ? cleanPath.replace('/products/', '').trim()
      : cleanPath.replace('/product/', '').trim();

    const product = findProduct(slug);
    if (product) {
      return { 
        view: 'product', 
        path: `/products/${product.slug}`, 
        product 
      };
    }
    return { view: '404', path: cleanPath };
  }

  // 4. About page: /about or /about-us
  if (cleanPath === '/about' || cleanPath === '/about-us') {
    return { view: 'about', path: '/about' };
  }

  // 5. Contact page: /contact or /contact-us
  if (cleanPath === '/contact' || cleanPath === '/contact-us') {
    return { view: 'contact', path: '/contact' };
  }

  // 6. Blog page: /blog or /blog/:slug
  if (cleanPath === '/blog' || cleanPath.startsWith('/blog/')) {
    if (cleanPath.startsWith('/blog/')) {
      const slug = cleanPath.replace('/blog/', '').trim();
      const post = findBlogPost(slug);
      return { view: 'blog', path: cleanPath, blogPost: post };
    }
    return { view: 'blog', path: '/blog' };
  }

  // 7. ECB Compliance page: /compliance or /legal-compliance
  if (cleanPath === '/compliance' || cleanPath === '/legal-compliance') {
    return { view: 'compliance', path: '/compliance' };
  }

  // Fallback: check if path matches a product slug directly (e.g. /euro-50-prop-notes-stack)
  const potentialSlug = cleanPath.replace('/', '');
  const directProduct = findProduct(potentialSlug);
  if (directProduct) {
    return {
      view: 'product',
      path: `/products/${directProduct.slug}`,
      product: directProduct,
    };
  }

  return { view: '404', path: cleanPath };
}

export function parseCurrentLocation(initialPath?: string): RouteState {
  if (typeof window === 'undefined') {
    return parsePath(initialPath || '/');
  }

  let pathname = window.location.pathname;
  const search = window.location.search;
  const hash = window.location.hash;

  if ((!pathname || pathname === '/') && hash && hash.startsWith('#/')) {
    pathname = hash.replace('#/', '/');
  }

  return parsePath((pathname || '/') + (search || ''));
}

interface RouterContextType {
  route: RouteState;
  navigate: (to: string, options?: { replace?: boolean; scroll?: boolean }) => void;
  navigateToProduct: (product: Product) => void;
  navigateToCategory: (category: string) => void;
}

const defaultRouterValue: RouterContextType = {
  route: { view: 'home', path: '/' },
  navigate: () => {},
  navigateToProduct: () => {},
  navigateToCategory: () => {},
};

const RouterContext = createContext<RouterContextType>(defaultRouterValue);

export const RouterProvider: React.FC<{ children: React.ReactNode; initialPath?: string }> = ({ 
  children,
  initialPath = '/'
}) => {
  // Use initialPath for state initialization so SSR and initial client hydration match EXACTLY
  const [route, setRoute] = useState<RouteState>(() => parsePath(initialPath));

  useEffect(() => {
    // Handle hash migration safely inside effect after mount
    if (typeof window !== 'undefined' && window.location.hash?.startsWith('#/')) {
      const migrated = window.location.hash.replace('#/', '/');
      try {
        window.history.replaceState({}, '', migrated);
        const parsed = parseCurrentLocation();
        React.startTransition(() => {
          setRoute(parsed);
        });
      } catch {
        // Fallback
      }
    }

    const handlePopState = () => {
      const parsed = parseCurrentLocation();
      React.startTransition(() => {
        setRoute(parsed);
      });
      window.scrollTo({ top: 0, behavior: 'instant' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Synchronize document title and meta description dynamically for indexability and SEO
  useEffect(() => {
    if (route.keywordTarget) {
      document.title = `${route.keywordTarget.metaTitle} | Euro Prop Money EU`;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute('content', route.keywordTarget.metaDescription);
      }
      return;
    }

    switch (route.view) {
      case 'home':
        document.title = 'Prop Money Euro | Realistic Film & TV Studio Banknotes EU';
        break;
      case 'shop':
        if (route.category && route.category !== 'all') {
          document.title = `Shop ${route.category.replace('-', ' ').toUpperCase()} | Euro Prop Money EU`;
        } else {
          document.title = 'Shop Realistic Euro Prop Currency Catalog | Euro Prop Money EU';
        }
        break;
      case 'product':
        if (route.product) {
          document.title = `${route.product.name} (From £${route.product.price.toFixed(2)}) | Euro Prop Money EU`;
        }
        break;
      case 'about':
        document.title = 'About Our Studio Heritage & Craftsmanship | Euro Prop Money EU';
        break;
      case 'contact':
        document.title = 'Contact Art Department & 24H Soundstage Support | Euro Prop Money EU';
        break;
      case 'blog':
        if (route.blogPost) {
          document.title = `${route.blogPost.title} | Euro Prop Money EU`;
        } else {
          document.title = 'Production Blog & Filmmaking Prop Guides | Euro Prop Money EU';
        }
        break;
      case 'compliance':
        document.title = 'European Central Bank Decision 2013/10 Legal Safe Harbor | Euro Prop Money EU';
        break;
      case '404':
        document.title = 'Page Not Found | Euro Prop Money EU';
        break;
    }
  }, [route]);

  const navigate = React.useCallback((to: string, options?: { replace?: boolean; scroll?: boolean }) => {
    let cleanTo = to.trim();
    if (!cleanTo.startsWith('/')) {
      cleanTo = `/${cleanTo}`;
    }

    if (options?.replace) {
      window.history.replaceState({}, '', cleanTo);
    } else {
      window.history.pushState({}, '', cleanTo);
    }

    const updated = parseCurrentLocation();
    React.startTransition(() => {
      setRoute(updated);
    });

    if (options?.scroll !== false) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, []);

  const navigateToProduct = React.useCallback((product: Product) => {
    navigate(`/products/${product.slug || product.id}`);
  }, [navigate]);

  const navigateToCategory = React.useCallback((category: string) => {
    if (category === 'all' || !category) {
      navigate('/shop');
    } else {
      navigate(`/shop?category=${encodeURIComponent(category)}`);
    }
  }, [navigate]);

  const value = useMemo(
    () => ({
      route,
      navigate,
      navigateToProduct,
      navigateToCategory,
    }),
    [route, navigate, navigateToProduct, navigateToCategory]
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
};

export function useRouter() {
  const context = useContext(RouterContext);
  return context || defaultRouterValue;
}

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
  replace?: boolean;
  scroll?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const Link: React.FC<LinkProps> = ({
  to,
  replace,
  scroll = true,
  className = '',
  onClick,
  children,
  ...rest
}) => {
  const { navigate } = useRouter();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Preserve standard browser behavior for middle clicks, command/ctrl clicks, or external targets
    if (
      !e.defaultPrevented &&
      e.button === 0 && // Left click only
      !e.metaKey &&
      !e.ctrlKey &&
      !e.altKey &&
      !e.shiftKey &&
      (!rest.target || rest.target === '_self')
    ) {
      e.preventDefault();
      onClick?.(e);
      navigate(to, { replace, scroll });
    } else {
      onClick?.(e);
    }
  };

  return (
    <a href={to} onClick={handleClick} className={className} {...rest}>
      {children}
    </a>
  );
};
