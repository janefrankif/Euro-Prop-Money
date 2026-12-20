'use client';

import React from 'react';
import { ShieldCheck, ArrowUp, Scale, FileText, Lock, RefreshCw, Truck, MapPin, Phone } from 'lucide-react';
import { SiteLogo } from './SiteLogo';
import { WhatsAppLogo } from './WhatsAppLogo';
import { Link } from '../router';

interface FooterProps {
  onNavigate: (page: string) => void;
  onOpenQuote: () => void;
  onScrollToTop: () => void;
  onOpenLegal?: (tab: 'terms' | 'privacy' | 'refund' | 'shipping' | 'compliance') => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenQuote,
  onScrollToTop,
  onOpenLegal,
}) => {
  return (
    <footer className="w-full border-t border-slate-200 bg-slate-50 py-6 pb-20 md:pb-6 text-slate-600 text-xs">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pb-5 border-b border-slate-200 items-start">
          {/* Brand & Direct Contact */}
          <div className="md:col-span-5 space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/"
                className="text-left cursor-pointer inline-block"
                aria-label="Euro Prop Money Home"
              >
                <SiteLogo size="sm" variant="full" />
              </Link>
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-700 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                ECB 2013/10 Compliant
              </span>
            </div>

            <p className="text-[11px] text-slate-600 leading-snug max-w-md">
              Camera-calibrated Euro &amp; UK prop banknotes and holographic foil accessories for motion pictures, TV, and studio sets.
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] pt-0.5">
              <a
                href="tel:+447456042074"
                className="min-h-[48px] md:min-h-0 inline-flex items-center gap-1 font-mono font-bold text-slate-800 hover:text-amber-700 transition-colors"
              >
                <Phone className="w-3 h-3 text-amber-600" />
                <span>+44 7456 042074</span>
              </a>
              <a
                href="https://wa.me/447456042074"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] md:min-h-0 inline-flex items-center gap-1 font-mono font-bold text-emerald-700 hover:text-emerald-800 transition-colors"
              >
                <WhatsAppLogo className="w-3.5 h-3.5 text-[#25D366]" />
                <span>WhatsApp Live Chat</span>
              </a>
              <span className="inline-flex items-center gap-1 text-slate-500 font-mono">
                <MapPin className="w-3 h-3 text-amber-600 shrink-0" />
                <span>Stralauer Allee 7, 10245 Berlin</span>
              </span>
            </div>
          </div>

          {/* Pages */}
          <div className="md:col-span-2 space-y-1.5">
            <span className="text-[11px] font-mono uppercase text-slate-900 font-bold block tracking-wider">
              Pages
            </span>
            <ul className="grid grid-cols-2 md:grid-cols-1 gap-x-3 gap-y-1 text-[11px] text-slate-600">
              <li>
                <Link to="/" className="min-h-[48px] md:min-h-0 flex items-center hover:text-slate-900 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/shop" className="min-h-[48px] md:min-h-0 flex items-center hover:text-amber-700 transition-colors font-semibold text-amber-700">
                  Shop
                </Link>
              </li>
              <li>
                <Link to="/about" className="min-h-[48px] md:min-h-0 flex items-center hover:text-slate-900 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="min-h-[48px] md:min-h-0 flex items-center hover:text-slate-900 transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/blog" className="min-h-[48px] md:min-h-0 flex items-center hover:text-slate-900 transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenQuote}
                  className="min-h-[48px] md:min-h-0 w-full flex items-center hover:text-slate-900 transition-colors cursor-pointer text-left"
                >
                  PO / Quote
                </button>
              </li>
            </ul>
          </div>

          {/* Legal Pages */}
          <div className="md:col-span-2 space-y-1.5">
            <span className="text-[11px] font-mono uppercase text-slate-900 font-bold flex items-center gap-1 tracking-wider">
              <Scale className="w-3 h-3 text-amber-600" />
              <span>Legal</span>
            </span>
            <ul className="grid grid-cols-2 md:grid-cols-1 gap-x-3 gap-y-1 text-[11px] text-slate-600">
              <li>
                <button
                  type="button"
                  onClick={() => (onOpenLegal ? onOpenLegal('terms') : onNavigate('compliance'))}
                  className="min-h-[48px] md:min-h-0 w-full hover:text-amber-700 transition-colors cursor-pointer text-left flex items-center gap-1"
                >
                  <FileText className="w-3 h-3 text-slate-400" />
                  <span>Terms</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => (onOpenLegal ? onOpenLegal('privacy') : onNavigate('compliance'))}
                  className="min-h-[48px] md:min-h-0 w-full hover:text-amber-700 transition-colors cursor-pointer text-left flex items-center gap-1"
                >
                  <Lock className="w-3 h-3 text-slate-400" />
                  <span>Privacy</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => (onOpenLegal ? onOpenLegal('refund') : onNavigate('compliance'))}
                  className="min-h-[48px] md:min-h-0 w-full hover:text-amber-700 transition-colors cursor-pointer text-left flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3 text-slate-400" />
                  <span>Refunds</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => (onOpenLegal ? onOpenLegal('shipping') : onNavigate('compliance'))}
                  className="min-h-[48px] md:min-h-0 w-full hover:text-amber-700 transition-colors cursor-pointer text-left flex items-center gap-1"
                >
                  <Truck className="w-3 h-3 text-slate-400" />
                  <span>Shipping</span>
                </button>
              </li>
              <li>
                <Link
                  to="/compliance"
                  className="min-h-[48px] md:min-h-0 hover:text-emerald-800 transition-colors flex items-center gap-1 text-emerald-700 font-medium"
                >
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  <span>ECB Safe Harbor</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Safe Harbor Notice */}
          <div className="md:col-span-3 space-y-1.5">
            <span className="text-[11px] font-mono uppercase text-amber-700 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
              <span>Legal Safe Harbor</span>
            </span>
            <p className="text-[11px] text-slate-500 leading-snug">
              <strong>Motion Picture &amp; Media Use Only.</strong> Manufactured under ECB Decision 2013/10 Article 2. Not legal tender; circulation as real currency is strictly illegal.
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
          <div>
            &copy; 2026 Euro Prop Money EU · Registered Motion Picture Prop Supplier
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => (onOpenLegal ? onOpenLegal('terms') : onNavigate('compliance'))}
              className="min-h-[48px] sm:min-h-0 inline-flex items-center py-1 px-2 hover:text-slate-900 transition-colors cursor-pointer"
            >
              Terms
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => (onOpenLegal ? onOpenLegal('privacy') : onNavigate('compliance'))}
              className="min-h-[48px] sm:min-h-0 inline-flex items-center py-1 px-2 hover:text-slate-900 transition-colors cursor-pointer"
            >
              Privacy
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => (onOpenLegal ? onOpenLegal('refund') : onNavigate('compliance'))}
              className="min-h-[48px] sm:min-h-0 inline-flex items-center py-1 px-2 hover:text-slate-900 transition-colors cursor-pointer"
            >
              Refunds
            </button>
            <span aria-hidden="true">·</span>
            <Link
              to="/compliance"
              className="min-h-[48px] sm:min-h-0 inline-flex items-center py-1 px-2 hover:text-slate-900 transition-colors cursor-pointer"
            >
              ECB Compliance
            </Link>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onScrollToTop}
              className="min-h-[48px] sm:min-h-0 inline-flex items-center py-1 px-2 gap-1 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <span>Top</span>
              <ArrowUp className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
