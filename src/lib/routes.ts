import { Product } from '../types';
import { PRODUCTS } from '../data/products';
import { BLOG_POSTS, BlogPost } from '../data/blog';
import { resolveKeywordQuery, KeywordTarget } from '../data/keywordMapping';

export type PageView = 'home' | 'shop' | 'product' | 'about' | 'contact' | 'blog' | 'compliance' | 'cart' | 'checkout' | '404';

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
  let clean = param;
  try {
    clean = decodeURIComponent(param);
  } catch {
    clean = param;
  }
  clean = clean.trim().toLowerCase();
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
  let clean = param;
  try {
    clean = decodeURIComponent(param);
  } catch {
    clean = param;
  }
  clean = clean.trim().toLowerCase();
  return BLOG_POSTS.find(
    (b) =>
      b.id.toLowerCase() === clean ||
      b.slug.toLowerCase() === clean
  );
}

export function parsePath(fullPath: string): RouteState {
  if (!fullPath) return { view: 'home', path: '/' };

  const [pathnamePart, searchPart] = fullPath.split('?');
  const pathname = pathnamePart || '/';
  const search = searchPart ? `?${searchPart}` : '';

  const cleanPath =
    pathname.length > 1 && pathname.endsWith('/')
      ? pathname.slice(0, -1)
      : pathname || '/';

  const searchParams = new URLSearchParams(search);
  const rawSearchQuery =
    searchParams.get('q') ||
    searchParams.get('s') ||
    searchParams.get('search') ||
    searchParams.get('keyword') ||
    searchParams.get('query') ||
    '';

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
        path: cleanPath === '/' ? '/' : `/shop?q=${encodeURIComponent(keywordMatch.keyword)}`,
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
    const validCategories = ['all', 'single', 'prop-money-uk', 'holographic-stickers'];
    const normalizedCat = category && validCategories.includes(category) ? category : 'all';
    const canonicalShopPath =
      normalizedCat !== 'all' ? `/shop?category=${encodeURIComponent(normalizedCat)}` : '/shop';
    return { view: 'shop', path: canonicalShopPath, category: normalizedCat };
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
        product,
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
      if (!post) {
        return { view: '404', path: cleanPath };
      }
      return { view: 'blog', path: `/blog/${post.slug}`, blogPost: post };
    }
    return { view: 'blog', path: '/blog' };
  }

  // 7. ECB Compliance page: /compliance or /legal-compliance
  if (cleanPath === '/compliance' || cleanPath === '/legal-compliance') {
    return { view: 'compliance', path: '/compliance' };
  }

  // 8. Cart page: /cart
  if (cleanPath === '/cart') {
    return { view: 'cart', path: '/cart' };
  }

  // 9. Checkout page: /checkout
  if (cleanPath === '/checkout') {
    return { view: 'checkout', path: '/checkout' };
  }

  // Fallback: direct product slug
  const potentialSlug = cleanPath.replace(/^\//, '');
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
