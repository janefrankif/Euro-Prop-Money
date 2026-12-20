'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ShoppingBag, ShieldCheck, Menu, X, Zap, Phone, ChevronDown, Layers, Banknote, Sparkles, Search } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { SiteLogo } from './SiteLogo';
import { WhatsAppLogo } from './WhatsAppLogo';
import { Link, useRouter } from '../router';

import { useIsMounted } from '../hooks/useIsMounted';

interface HeaderProps {
  currentPage: string;
  onNavigate: (page: string, category?: string) => void;
  onOpenCheckout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  onOpenCheckout,
}) => {
  const { getItemCount, setIsOpen } = useCartStore();
  const { navigate } = useRouter();
  const mounted = useIsMounted();
  const itemCount = mounted ? getItemCount() : 0;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shopDropdownOpen, setShopDropdownOpen] = useState(false);
  const [mobileShopSubmenuOpen, setMobileShopSubmenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShopDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const closeMenus = () => {
    setMobileMenuOpen(false);
    setShopDropdownOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md shadow-xs">
      <div className="mx-auto flex h-14 sm:h-16 max-w-7xl items-center justify-between gap-2 lg:gap-4 px-3 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Logo & Wordmark (Compact) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle mobile menu"
            className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link
            to="/"
            onClick={closeMenus}
            className="text-left cursor-pointer flex items-center"
            aria-label="Euro Prop Money Home"
          >
            <SiteLogo size="sm" variant="compact" />
          </Link>
        </div>

        {/* Zone 2: Compact Desktop Navigation Links with Shop Category Dropdown */}
        <nav className="hidden md:flex items-center gap-2 lg:gap-3.5 xl:gap-5 text-[11px] xl:text-xs font-bold tracking-wide text-slate-700 uppercase shrink min-w-0">
          {/* HOME */}
          <Link
            to="/"
            onClick={closeMenus}
            className={`transition-colors cursor-pointer whitespace-nowrap px-1 py-1 ${
              currentPage === 'home'
                ? 'text-amber-600 border-b-2 border-amber-500 font-extrabold'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            HOME
          </Link>

          {/* SHOP with Category Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <Link
              to="/shop"
              onClick={closeMenus}
              onMouseEnter={() => setShopDropdownOpen(true)}
              className={`flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap px-1 py-1 ${
                currentPage === 'shop'
                  ? 'text-amber-600 border-b-2 border-amber-500 font-extrabold'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              <span>SHOP</span>
              <ChevronDown className="w-3 h-3 text-slate-400 group-hover:text-amber-600" />
            </Link>

            {shopDropdownOpen && (
              <div
                onMouseLeave={() => setShopDropdownOpen(false)}
                className="absolute left-0 mt-2 w-64 rounded-xl bg-white border border-slate-200 p-2 shadow-2xl z-50 text-xs normal-case space-y-1"
              >
                <Link
                  to="/shop"
                  onClick={closeMenus}
                  className="w-full text-left p-2 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-2.5 text-slate-800 hover:text-slate-950"
                >
                  <div className="w-7 h-7 rounded bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
                    <ShoppingBag className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-bold text-xs uppercase tracking-wide text-slate-900">All Products</div>
                    <div className="text-[10px] text-slate-500">Complete studio catalog</div>
                  </div>
                </Link>

                <Link
                  to="/shop?category=single"
                  onClick={closeMenus}
                  className="w-full text-left p-2 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-2.5 text-slate-800 hover:text-slate-950"
                >
                  <div className="w-7 h-7 rounded bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
                    <Layers className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-bold text-xs uppercase tracking-wide text-slate-900">Prop Money Euro</div>
                    <div className="text-[10px] text-slate-500">€5 to €500 individual stacks</div>
                  </div>
                </Link>

                <Link
                  to="/shop?category=prop-money-uk"
                  onClick={closeMenus}
                  className="w-full text-left p-2 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-2.5 text-slate-800 hover:text-slate-950"
                >
                  <div className="w-7 h-7 rounded bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
                    <Banknote className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-bold text-xs uppercase tracking-wide text-slate-900">Prop Money UK</div>
                    <div className="text-[10px] text-slate-500">£5, £10, £20, £50 GBP stacks</div>
                  </div>
                </Link>

                <Link
                  to="/shop?category=holographic-stickers"
                  onClick={closeMenus}
                  className="w-full text-left p-2 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-2.5 text-slate-800 hover:text-slate-950"
                >
                  <div className="w-7 h-7 rounded bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-bold text-xs uppercase tracking-wide text-slate-900">Holographic Stickers</div>
                    <div className="text-[10px] text-slate-500">Gold &amp; silver foil security strips</div>
                  </div>
                </Link>
              </div>
            )}
          </div>

          {/* ABOUT */}
          <Link
            to="/about"
            onClick={closeMenus}
            className={`transition-colors cursor-pointer whitespace-nowrap px-1 py-1 ${
              currentPage === 'about'
                ? 'text-amber-600 border-b-2 border-amber-500 font-extrabold'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            ABOUT
          </Link>

          {/* CONTACT */}
          <Link
            to="/contact"
            onClick={closeMenus}
            className={`transition-colors cursor-pointer whitespace-nowrap px-1 py-1 ${
              currentPage === 'contact'
                ? 'text-amber-600 border-b-2 border-amber-500 font-extrabold'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            CONTACT
          </Link>

          {/* BLOG */}
          <Link
            to="/blog"
            onClick={closeMenus}
            className={`transition-colors cursor-pointer whitespace-nowrap px-1 py-1 ${
              currentPage === 'blog'
                ? 'text-amber-600 border-b-2 border-amber-500 font-extrabold'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            BLOG
          </Link>

          {/* ECB COMPLIANCE */}
          <Link
            to="/compliance"
            onClick={closeMenus}
            className={`flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap px-1 py-1 ${
              currentPage === 'compliance'
                ? 'text-amber-600 border-b-2 border-amber-500 font-extrabold'
                : 'text-emerald-700 hover:text-emerald-800'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>ECB COMPLIANCE</span>
          </Link>
        </nav>

        {/* Zone 3: Compact CTA & Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Live Search Input Bar (Compact) */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const input = (e.currentTarget.elements.namedItem('headerSearch') as HTMLInputElement)?.value;
              if (input && input.trim()) {
                closeMenus();
                navigate(`/shop?q=${encodeURIComponent(input.trim())}`);
              }
            }}
            className="hidden lg:flex items-center relative"
          >
            <input
              type="text"
              name="headerSearch"
              placeholder="Search..."
              className="w-28 lg:w-36 xl:w-44 bg-slate-100 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-amber-400 rounded-lg py-1.5 pl-7 pr-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all font-sans"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 pointer-events-none" />
          </form>

          {/* Order Now Link (Compact) */}
          <Link
            to="/shop"
            onClick={closeMenus}
            className="hidden sm:inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 transition-all cursor-pointer shadow-2xs active:scale-95 whitespace-nowrap"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Order Now</span>
          </Link>

          {/* Quick Cart Drawer Trigger with item counter (Compact) */}
          <button
            onClick={() => setIsOpen(true)}
            aria-label={`Open shopping cart with ${itemCount} items`}
            className="relative flex items-center justify-center min-w-[44px] sm:min-w-[48px] h-[38px] sm:h-[40px] gap-1.5 px-2.5 sm:px-3 text-xs font-semibold uppercase tracking-wider text-slate-900 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-amber-600" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex items-center justify-center min-w-4 h-4 sm:min-w-5 sm:h-5 px-1 text-[10px] sm:text-[11px] font-mono font-bold text-slate-950 bg-amber-400 rounded">
              {itemCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown with Real Paths */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3 text-xs font-bold tracking-wider uppercase">
          {/* Mobile Search */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const input = (e.currentTarget.elements.namedItem('mobileHeaderSearch') as HTMLInputElement)?.value;
              if (input && input.trim()) {
                closeMenus();
                navigate(`/shop?q=${encodeURIComponent(input.trim())}`);
              }
            }}
            className="flex items-center relative pb-1"
          >
            <input
              type="text"
              name="mobileHeaderSearch"
              placeholder="Search catalog (e.g. euro prop money)..."
              className="w-full min-h-[44px] bg-slate-100 border border-slate-200 rounded-lg py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-amber-500 font-sans normal-case"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
          </form>

          <nav className="flex flex-col space-y-1">
            <Link
              to="/"
              onClick={closeMenus}
              className={`min-h-[48px] flex items-center text-left py-2.5 px-3 rounded-lg transition-colors ${
                currentPage === 'home' ? 'bg-amber-50 text-amber-700 font-extrabold' : 'hover:bg-slate-100 text-slate-800'
              }`}
            >
              HOME
            </Link>

            {/* Mobile Shop with Collapsible Submenu */}
            <div>
              <div className="flex items-center justify-between gap-1">
                <Link
                  to="/shop"
                  onClick={closeMenus}
                  className={`flex-1 min-h-[48px] flex items-center text-left py-2.5 px-3 rounded-lg transition-colors ${
                    currentPage === 'shop' ? 'bg-amber-50 text-amber-700 font-extrabold' : 'hover:bg-slate-100 text-slate-800'
                  }`}
                >
                  SHOP (FULL CATALOG)
                </Link>
                <button
                  type="button"
                  aria-label="Toggle shop category submenu"
                  onClick={() => setMobileShopSubmenuOpen(!mobileShopSubmenuOpen)}
                  className="min-w-[48px] min-h-[48px] flex items-center justify-center text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  <ChevronDown className={`w-4 h-4 transition-transform ${mobileShopSubmenuOpen ? 'rotate-180' : ''}`} />
                </button>
              </div>

              {mobileShopSubmenuOpen && (
                <div className="pl-4 pr-2 py-1 space-y-1 text-xs normal-case border-l-2 border-slate-200 ml-3">
                  <Link
                    to="/shop"
                    onClick={closeMenus}
                    className="flex items-center min-h-[48px] w-full text-left px-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-50"
                  >
                    • All Products
                  </Link>
                  <Link
                    to="/shop?category=single"
                    onClick={closeMenus}
                    className="flex items-center min-h-[48px] w-full text-left px-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-50"
                  >
                    • Prop Money Euro (€5 - €500)
                  </Link>
                  <Link
                    to="/shop?category=prop-money-uk"
                    onClick={closeMenus}
                    className="flex items-center min-h-[48px] w-full text-left px-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-50"
                  >
                    • Prop Money UK (£5 - £50)
                  </Link>
                  <Link
                    to="/shop?category=holographic-stickers"
                    onClick={closeMenus}
                    className="flex items-center min-h-[48px] w-full text-left px-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-50"
                  >
                    • Holographic Stickers
                  </Link>
                </div>
              )}
            </div>

            <Link
              to="/about"
              onClick={closeMenus}
              className={`min-h-[48px] flex items-center text-left py-2.5 px-3 rounded-lg transition-colors ${
                currentPage === 'about' ? 'bg-amber-50 text-amber-700 font-extrabold' : 'hover:bg-slate-100 text-slate-800'
              }`}
            >
              ABOUT US
            </Link>
            <Link
              to="/contact"
              onClick={closeMenus}
              className={`min-h-[48px] flex items-center text-left py-2.5 px-3 rounded-lg transition-colors ${
                currentPage === 'contact' ? 'bg-amber-50 text-amber-700 font-extrabold' : 'hover:bg-slate-100 text-slate-800'
              }`}
            >
              CONTACT
            </Link>
            <Link
              to="/blog"
              onClick={closeMenus}
              className={`min-h-[48px] flex items-center text-left py-2.5 px-3 rounded-lg transition-colors ${
                currentPage === 'blog' ? 'bg-amber-50 text-amber-700 font-extrabold' : 'hover:bg-slate-100 text-slate-800'
              }`}
            >
              BLOG
            </Link>
            <Link
              to="/compliance"
              onClick={closeMenus}
              className={`min-h-[48px] flex items-center gap-2 text-left py-2.5 px-3 rounded-lg transition-colors ${
                currentPage === 'compliance' ? 'bg-amber-50 text-amber-700 font-extrabold' : 'hover:bg-slate-100 text-emerald-700'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>ECB LEGAL COMPLIANCE</span>
            </Link>
          </nav>

          <div className="pt-3 border-t border-slate-200 flex flex-col gap-2">
            <Link
              to="/shop"
              onClick={closeMenus}
              className="w-full min-h-[48px] py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-lg flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <Zap className="w-4 h-4" />
              <span>Order Now</span>
            </Link>
            <a
              href="tel:+447456042074"
              className="w-full py-2.5 min-h-[48px] bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 text-center"
            >
              <Phone className="w-3.5 h-3.5 text-amber-600" />
              <span>Direct Call: +44 7456 042074</span>
            </a>
            <a
              href="https://wa.me/447456042074"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 min-h-[48px] bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 text-center"
            >
              <WhatsAppLogo className="w-4 h-4 text-[#25D366]" />
              <span>WhatsApp Live Chat: +44 7456 042074</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
