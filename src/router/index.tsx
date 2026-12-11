'use client';

import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { Product } from '../types';
import {
  PageView,
  RouteState,
  findProduct,
  findBlogPost,
  parsePath,
} from '../lib/routes';
import { resolveRouteSEO } from '../lib/seo';

export type { PageView, RouteState };
export { findProduct, findBlogPost, parsePath };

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

  // Synchronize document title, meta description, and canonical link dynamically to match SSR metadata
  useEffect(() => {
    const targetPath =
      route.keywordTarget && route.view !== 'product' && route.view !== 'compliance'
        ? `/shop?q=${encodeURIComponent(route.keywordTarget.keyword)}`
        : route.path;
    const seo = resolveRouteSEO(targetPath);

    document.title = seo.title;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', seo.description);
    }

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl && seo.canonicalPath && !seo.noIndex) {
      const canonicalHref = `https://www.europropmoney.de${
        seo.canonicalPath.startsWith('/') ? seo.canonicalPath : `/${seo.canonicalPath}`
      }`;
      canonicalEl.setAttribute('href', canonicalHref);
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
