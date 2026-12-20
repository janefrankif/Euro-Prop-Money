'use client';

import React, { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, X, ShoppingBag } from 'lucide-react';
import { Product } from '../types';
import { PRODUCTS } from '../data/products';
import { ProductCard } from '../components/ProductCard';
import { Link, useRouter } from '../router';

interface ShopPageProps {
  onInspectProduct: (product: Product) => void;
  onSelectProduct?: (product: Product) => void;
  initialCategory?: string;
  initialSearchQuery?: string;
  onNavigateHome: () => void;
}

export const ShopPage: React.FC<ShopPageProps> = ({
  onInspectProduct,
  onSelectProduct,
  initialCategory = 'all',
  initialSearchQuery = '',
}) => {
  const { navigate, navigateToCategory } = useRouter();
  const [prevInitialCategory, setPrevInitialCategory] = useState<string>(initialCategory);
  const [prevInitialSearchQuery, setPrevInitialSearchQuery] = useState<string>(initialSearchQuery);

  const [selectedCoreCategory, setSelectedCoreCategory] = useState<string>(initialCategory);
  const [selectedQuickPill, setSelectedQuickPill] = useState<string>(() => {
    if (initialCategory === 'prop-money-uk') return 'cat-prop-money-uk';
    if (initialCategory === 'holographic-stickers') return 'cat-holographic-stickers';
    return 'all';
  });
  const [selectedDenom, setSelectedDenom] = useState<string>('all');
  const [selectedPrint, setSelectedPrint] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>(initialSearchQuery);
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc' | 'bills'>('default');

  if (initialCategory !== prevInitialCategory) {
    setPrevInitialCategory(initialCategory);
    setSelectedCoreCategory(initialCategory || 'all');
    if (initialCategory === 'prop-money-uk') {
      setSelectedQuickPill('cat-prop-money-uk');
      setSelectedDenom('all');
    } else if (initialCategory === 'holographic-stickers') {
      setSelectedQuickPill('cat-holographic-stickers');
      setSelectedDenom('all');
    } else if (initialCategory !== 'single') {
      setSelectedQuickPill('all');
      setSelectedDenom('all');
    }
  }

  if (initialSearchQuery !== prevInitialSearchQuery) {
    setPrevInitialSearchQuery(initialSearchQuery);
    setSearchQuery(initialSearchQuery || '');
  }

  // Quick filter pills: All, Category shortcuts, and key denominations
  const quickPills = [
    { id: 'all', label: 'All Props' },
    { id: 'cat-prop-money-uk', label: 'Prop Money UK' },
    { id: 'cat-holographic-stickers', label: 'Holographic Stickers' },
    { id: '5', label: '€5 Notes' },
    { id: '10', label: '€10 Notes' },
    { id: '20', label: '€20 Notes' },
    { id: '50', label: '€50 Stacks' },
    { id: '100', label: '€100 Stacks' },
    { id: '200', label: '€200 Stacks' },
    { id: '500', label: '€500 Stacks' },
  ];

  const handleQuickPill = (pillId: string) => {
    setSelectedQuickPill(pillId);
    if (pillId === 'all') {
      setSelectedCoreCategory('all');
      setSelectedDenom('all');
      setSelectedPrint('all');
      navigate('/shop', { scroll: false });
    } else if (pillId === 'cat-prop-money-uk') {
      setSelectedCoreCategory('prop-money-uk');
      setSelectedDenom('all');
      setSelectedPrint('all');
      navigateToCategory('prop-money-uk');
    } else if (pillId === 'cat-holographic-stickers') {
      setSelectedCoreCategory('holographic-stickers');
      setSelectedDenom('all');
      setSelectedPrint('all');
      navigateToCategory('holographic-stickers');
    } else if (['5', '10', '20', '50', '100', '200', '500'].includes(pillId)) {
      setSelectedCoreCategory('single');
      setSelectedDenom(pillId);
      navigateToCategory('single');
    }
  };

  // Filter products
  const filteredProducts = useMemo(() => {
    let result = PRODUCTS.filter((product) => {
      // Quick Pill Filter
      if (['5', '10', '20', '50', '100', '200', '500'].includes(selectedQuickPill)) {
        if (product.denomination.toString() !== selectedQuickPill) return false;
      } else if (selectedQuickPill === 'cat-prop-money-uk') {
        if (product.coreCategory !== 'prop-money-uk') return false;
      } else if (selectedQuickPill === 'cat-holographic-stickers') {
        if (product.coreCategory !== 'holographic-stickers') return false;
      }

      // Core Category filter (Prop Money Euro, Prop Money UK, Holographic Stickers)
      if (selectedCoreCategory !== 'all') {
        if (product.coreCategory !== selectedCoreCategory) return false;
      }

      // Denomination filter
      if (selectedDenom !== 'all') {
        if (product.denomination.toString() !== selectedDenom) return false;
      }

      // Print Type filter
      if (selectedPrint !== 'all' && product.printType !== selectedPrint) {
        return false;
      }

      // Search Query filter
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchesName = product.name.toLowerCase().includes(q);
        const matchesDesc = product.description.toLowerCase().includes(q);
        const matchesTag = product.tag?.toLowerCase().includes(q);
        const matchesFace = product.faceValue.toLowerCase().includes(q);
        if (!matchesName && !matchesDesc && !matchesTag && !matchesFace) return false;
      }

      return true;
    });

    // Sorting
    if (sortBy === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'bills') {
      result.sort((a, b) => b.billsPerUnit - a.billsPerUnit);
    }

    return result;
  }, [selectedCoreCategory, selectedQuickPill, selectedDenom, selectedPrint, searchQuery, sortBy]);

  const resetFilters = () => {
    setSelectedCoreCategory('all');
    setSelectedQuickPill('all');
    setSelectedDenom('all');
    setSelectedPrint('all');
    setSearchQuery('');
    setSortBy('default');
    navigate('/shop', { scroll: false });
  };

  const hasActiveFilters =
    selectedCoreCategory !== 'all' ||
    selectedQuickPill !== 'all' ||
    selectedDenom !== 'all' ||
    selectedPrint !== 'all' ||
    searchQuery !== '' ||
    sortBy !== 'default';

  const shopBreadcrumbJsonLd = {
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
        name: 'Shop',
        item: 'https://www.europropmoney.de/shop',
      },
    ],
  };

  const shopItemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Prop Money UK & Prop Money Euro Catalog',
    description: 'ECB 2013/10 & Bank of England compliant prop banknotes and holographic stickers for film and TV sets.',
    numberOfItems: PRODUCTS.length,
    itemListElement: PRODUCTS.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Product',
        name: product.name,
        url: `https://www.europropmoney.de/products/${product.slug || product.id}`,
        image: product.image.startsWith('http')
          ? product.image
          : `https://www.europropmoney.de${product.image}`,
        offers: {
          '@type': 'Offer',
          priceCurrency: 'EUR',
          price: product.price.toFixed(2),
          priceValidUntil: '2027-12-31',
          availability: 'https://schema.org/InStock',
          seller: {
            '@type': 'Organization',
            name: 'Euro Prop Money EU',
          },
        },
      },
    })),
  };

  return (
    <div className="w-full bg-white min-h-screen py-10 lg:py-16 text-slate-900 overflow-x-hidden">
      <script
        id="shop-breadcrumb-json-ld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(shopBreadcrumbJsonLd) }}
      />
      <script
        id="shop-itemlist-json-ld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(shopItemListJsonLd) }}
      />
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-mono text-slate-500 mb-6">
          <Link
            to="/"
            className="hover:text-amber-600 transition-colors cursor-pointer"
          >
            Home
          </Link>
          <span>/</span>
          <span className="text-slate-900 font-semibold">Shop Catalog</span>
          {selectedCoreCategory !== 'all' && (
            <>
              <span>/</span>
              <span className="text-amber-700 capitalize font-medium">
                {selectedCoreCategory === 'prop-money-uk'
                  ? 'Prop Money UK'
                  : selectedCoreCategory === 'holographic-stickers'
                  ? 'Holographic Stickers'
                  : 'Prop Money Euro'}
              </span>
            </>
          )}
        </nav>

        {/* Shop Page Title & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200 mb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-700 font-semibold mb-2">
              <ShoppingBag className="w-4 h-4 text-amber-600" />
              <span>Studio Prop Catalog</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span>100% Legal Motion Picture Props</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {selectedCoreCategory === 'single'
                ? 'Prop Money Euro (€5–€500 Stacks)'
                : selectedCoreCategory === 'prop-money-uk'
                ? 'Prop Money UK (£5–£50 Banknotes)'
                : selectedCoreCategory === 'holographic-stickers'
                ? 'Holographic Foil Security Stickers'
                : 'Shop Prop Money & Studio Accessories'}
            </h1>
            <p className="mt-2 text-sm text-slate-600 max-w-2xl leading-relaxed">
              {selectedCoreCategory === 'single'
                ? 'ECB 2013/10 compliant Euro prop currency stacks printed on non-reflective 120gsm matte stock for close-up 8K ARRI and RED shoots.'
                : selectedCoreCategory === 'prop-money-uk'
                ? 'Bank of England guideline compliant British Pound prop stacks (£5, £10, £20, £50) engineered for sharp film & TV lighting with 24H courier dispatch.'
                : selectedCoreCategory === 'holographic-stickers'
                ? 'Precision die-cut £10 and £20 holographic security foil strips designed for hero top prop banknotes without harsh studio lens flare.'
                : 'Explore camera-calibrated Prop Money Euro (€5–€500), Prop Money UK (£5–£50), and Holographic Stickers for 8K film & TV sets.'}
            </p>
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search denominations, face values..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-[48px] bg-slate-50 border border-slate-300 rounded-lg pl-10 pr-12 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:bg-white transition-all font-sans shadow-2xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                aria-label="Clear search query"
                className="absolute right-0 top-1/2 -translate-y-1/2 min-w-[48px] min-h-[48px] flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Mobile Horizontal Scrolling Quick-Filter Pill System */}
        <div className="mb-6 pb-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 min-w-max">
            <span className="text-[11px] font-mono text-slate-500 uppercase shrink-0 mr-1 font-semibold">
              Quick Filters:
            </span>
            {quickPills.map((pill) => (
              <button
                key={pill.id}
                onClick={() => handleQuickPill(pill.id)}
                className={`min-h-[48px] px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border flex items-center justify-center ${
                  selectedQuickPill === pill.id
                    ? 'bg-amber-400 text-slate-950 border-amber-400 shadow-xs'
                    : 'bg-slate-100 text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-200/70'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Tab & Secondary Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-200">
          {/* Core Category Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg border border-slate-200">
            {[
              { id: 'all', label: 'All Products' },
              { id: 'single', label: 'Prop Money Euro' },
              { id: 'prop-money-uk', label: 'Prop Money UK' },
              { id: 'holographic-stickers', label: 'Holographic Stickers' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedCoreCategory(cat.id);
                  setSelectedQuickPill('all');
                  navigateToCategory(cat.id);
                }}
                className={`min-h-[48px] px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center ${
                  selectedCoreCategory === cat.id
                    ? 'bg-white text-slate-900 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Denominations, Print Type, and Sort */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Denomination Selector */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-slate-500 font-mono text-[11px] uppercase">Denom:</span>
              <div className="flex flex-wrap items-center gap-1.5">
                {['all', '5', '10', '20', '50', '100', '200', '500'].map((denom) => (
                  <button
                    key={denom}
                    onClick={() => {
                      setSelectedDenom(denom);
                      setSelectedQuickPill('all');
                    }}
                    className={`min-w-[48px] min-h-[48px] px-2.5 py-1 text-xs font-mono rounded-lg transition-colors cursor-pointer flex items-center justify-center ${
                      selectedDenom === denom
                        ? 'bg-amber-400 text-slate-950 font-bold'
                        : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200 shadow-2xs'
                    }`}
                  >
                    {denom === 'all' ? 'All' : `${selectedCoreCategory === 'prop-money-uk' ? '£' : '€'}${denom}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Print Type */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-500 font-mono text-[11px] uppercase">Print:</span>
              <div className="flex items-center gap-1.5">
                {[
                  { id: 'all', label: 'All' },
                  { id: '2-sided', label: '2-Sided' },
                ].map((print) => (
                  <button
                    key={print.id}
                    onClick={() => {
                      setSelectedPrint(print.id);
                      setSelectedQuickPill('all');
                    }}
                    className={`min-w-[48px] min-h-[48px] px-3 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer flex items-center justify-center ${
                      selectedPrint === print.id
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200 shadow-2xs'
                    }`}
                  >
                    {print.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Sort Select */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-500 font-mono text-[11px] uppercase">Sort:</span>
              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'default' | 'price-asc' | 'price-desc' | 'bills')}
                className="min-h-[48px] bg-white border border-slate-300 text-xs text-slate-800 rounded-lg px-3 py-2 focus:outline-none focus:border-amber-500 cursor-pointer font-sans shadow-2xs"
              >
                <option value="default">Default Sorting</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="bills">Highest Bill Count</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="min-h-[48px] px-3 text-xs text-amber-700 hover:text-amber-800 font-semibold underline underline-offset-4 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Status Count & Info */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 font-mono mb-6">
          <div className="flex items-center gap-2">
            <span>Showing {filteredProducts.length} Euro prop production item{filteredProducts.length === 1 ? '' : 's'}</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>All ECB 2013/10 Certified</span>
          </div>
          <span className="text-emerald-700 font-semibold">24H Stage Courier Available</span>
        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 xl:gap-6 items-stretch">
            {filteredProducts.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                onInspect={onInspectProduct}
                onSelectProduct={onSelectProduct}
                priority={idx < 4}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-12 text-center">
            <SlidersHorizontal className="w-8 h-8 text-slate-400 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-900 mb-1">No products match your current filters</h3>
            <p className="text-xs text-slate-600 max-w-sm mx-auto mb-4">
              Try adjusting your denomination, category, or search term to discover our complete prop money catalog.
            </p>
            <button
              onClick={resetFilters}
              className="min-h-[48px] px-5 py-2.5 text-xs font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 transition-colors cursor-pointer shadow-xs"
            >
              Clear All Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
