'use client';

import React, { Suspense, createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';
import NextLink from 'next/link';
import {
  useRouter as useNextRouter,
  usePathname,
  useSearchParams,
} from 'next/navigation';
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

function extractSearchFromPath(path: string): string {
  const qIdx = path.indexOf('?');
  return qIdx >= 0 ? path.slice(qIdx) : '';
}

const SearchParamsSync: React.FC<{ onChange: (search: string) => void }> = ({ onChange }) => {
  const searchParams = useSearchParams();
  const serialized = searchParams ? searchParams.toString() : '';

  useEffect(() => {
    onChange(serialized ? `?${serialized}` : '');
  }, [serialized, onChange]);

  return null;
};

export const RouterProvider: React.FC<{ children: React.ReactNode; initialPath?: string }> = ({
  children,
  initialPath = '/',
}) => {
  const nextRouter = useNextRouter();
  const pathname = usePathname();
  const [searchString, setSearchString] = useState<string>(() => extractSearchFromPath(initialPath));

  // Handle legacy hash URLs (#/...) by redirecting via Next.js App Router
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash?.startsWith('#/')) {
      const migrated = window.location.hash.replace('#/', '/');
      nextRouter.replace(migrated);
    }
  }, [nextRouter]);

  const effectivePathname = pathname || initialPath.split('?')[0] || '/';
  const route = useMemo(
    () => parsePath(`${effectivePathname}${searchString}`),
    [effectivePathname, searchString]
  );

  // Keep document title, meta description, and canonical link synced during client transitions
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

    const robotsEl = document.querySelector('meta[name="robots"]');
    if (robotsEl) {
      robotsEl.setAttribute('content', seo.noIndex ? 'noindex, follow' : 'index, follow');
    }

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (seo.noIndex) {
      canonicalEl?.remove();
    } else if (seo.canonicalPath) {
      const canonicalHref = `https://www.europropmoney.de${
        seo.canonicalPath.startsWith('/') ? seo.canonicalPath : `/${seo.canonicalPath}`
      }`;
      if (canonicalEl) {
        canonicalEl.setAttribute('href', canonicalHref);
      } else {
        const newCanonical = document.createElement('link');
        newCanonical.setAttribute('rel', 'canonical');
        newCanonical.setAttribute('href', canonicalHref);
        document.head.appendChild(newCanonical);
      }
    }
  }, [route]);

  const navigate = useCallback(
    (to: string, options?: { replace?: boolean; scroll?: boolean }) => {
      let cleanTo = to.trim();
      if (!cleanTo.startsWith('/') && !cleanTo.startsWith('http')) {
        cleanTo = `/${cleanTo}`;
      }

      const scrollOpt = options?.scroll !== false;
      if (options?.replace) {
        nextRouter.replace(cleanTo, { scroll: scrollOpt });
      } else {
        nextRouter.push(cleanTo, { scroll: scrollOpt });
      }
    },
    [nextRouter]
  );

  const navigateToProduct = useCallback(
    (product: Product) => {
      navigate(`/products/${product.slug || product.id}`);
    },
    [navigate]
  );

  const navigateToCategory = useCallback(
    (category: string) => {
      if (category === 'all' || !category) {
        navigate('/shop');
      } else {
        navigate(`/shop?category=${encodeURIComponent(category)}`);
      }
    },
    [navigate]
  );

  const value = useMemo(
    () => ({
      route,
      navigate,
      navigateToProduct,
      navigateToCategory,
    }),
    [route, navigate, navigateToProduct, navigateToCategory]
  );

  return (
    <RouterContext.Provider value={value}>
      <Suspense fallback={null}>
        <SearchParamsSync onChange={setSearchString} />
      </Suspense>
      {children}
    </RouterContext.Provider>
  );
};

export function useRouter() {
  const context = useContext(RouterContext);
  return context || defaultRouterValue;
}

interface LinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
  replace?: boolean;
  scroll?: boolean;
  prefetch?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const Link: React.FC<LinkProps> = ({
  to,
  replace,
  scroll = true,
  prefetch,
  className = '',
  children,
  ...rest
}) => {
  const href = to.startsWith('/') || to.startsWith('http') || to.startsWith('mailto:') || to.startsWith('tel:')
    ? to
    : `/${to}`;

  return (
    <NextLink
      href={href}
      replace={replace}
      scroll={scroll}
      prefetch={prefetch}
      className={className}
      {...rest}
    >
      {children}
    </NextLink>
  );
};
