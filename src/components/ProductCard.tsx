'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ShoppingBag, Eye, Check, ShieldCheck } from 'lucide-react';
import { Product } from '../types';
import { useCartStore } from '../store/useCartStore';
import { Link, useRouter } from '../router';

interface ProductCardProps {
  product: Product;
  onInspect: (product: Product) => void;
  onSelectProduct?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ 
  product, 
  onInspect,
  onSelectProduct 
}) => {
  const [imageError, setImageError] = useState(false);
  const [quantity] = useState(1);
  const [addedAnimation, setAddedAnimation] = useState(false);
  const { navigateToProduct } = useRouter();

  const { addItem } = useCartStore();

  const productUrl = `/products/${product.slug || product.id}`;

  const handleOpenProduct = (e: React.MouseEvent) => {
    // If standard left-click without modifier keys, use client routing
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      if (onSelectProduct) {
        onSelectProduct(product);
      } else {
        navigateToProduct(product);
      }
    }
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    addItem(product, quantity);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 1500);
  };

  return (
    <article className="group relative flex flex-col justify-between rounded-xl bg-white border border-slate-200 hover:border-amber-400 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden hover:-translate-y-0.5">
      {/* Product Image Slot with shareable link */}
      <div
        className={`relative w-full aspect-[4/3] overflow-hidden cursor-pointer block ${
          product.coreCategory === 'prop-money-uk' ? 'bg-white' : 'bg-slate-100'
        }`}
      >
        <Link 
          to={productUrl}
          onClick={handleOpenProduct}
          className="w-full h-full block"
        >
          {!imageError ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className={`${
                product.coreCategory === 'prop-money-uk'
                  ? 'object-contain p-2'
                  : 'object-cover'
              } object-center group-hover:scale-105 transition-transform duration-500 ease-out`}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-400 p-4 text-center">
              <ShieldCheck className="w-8 h-8 text-amber-500/70 mb-2" />
              <span className="text-xs font-mono font-medium text-slate-700">
                {product.name}
              </span>
              <span className="text-[11px] text-slate-500">Matte Prop Currency Specimen</span>
            </div>
          )}

          {/* Ambient subtle vignette (skip for pure white studio cutouts) */}
          {product.coreCategory !== 'prop-money-uk' && (
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/30 via-transparent to-transparent pointer-events-none" />
          )}

          {/* Studio Tag */}
          {product.tag && (
            <div className="absolute top-3 left-3 z-10 pointer-events-none">
              <span className="text-[11px] font-mono font-bold tracking-wider uppercase text-amber-800 bg-white/90 backdrop-blur-md px-2 py-0.5 rounded border border-slate-200 shadow-xs">
                {product.tag}
              </span>
            </div>
          )}

          {/* Face Value Visual Tag */}
          <div className="absolute bottom-3 left-3 z-10 pointer-events-none">
            <span className="text-xs font-mono font-bold text-slate-900 bg-white/90 backdrop-blur-md px-2 py-1 rounded border border-slate-200 shadow-xs">
              {product.faceValue}
            </span>
          </div>
        </Link>

        {/* Quick Camera Inspection Overlay Button - outside Link to ensure valid HTML */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            onInspect(product);
          }}
          aria-label={`Inspect ${product.name} in 8K camera viewer`}
          className="absolute top-3 right-3 p-2 rounded-lg bg-white/90 backdrop-blur-md border border-slate-200 text-slate-700 hover:text-slate-950 hover:bg-white transition-colors opacity-90 sm:opacity-0 group-hover:opacity-100 cursor-pointer shadow-xs z-10"
        >
          <Eye className="w-4 h-4" />
        </button>
      </div>

      {/* Card Content & Metadata */}
      <div className="flex flex-col flex-1 p-5">
        {/* Unboxed Metadata with typographic separator */}
        <div className="flex items-center gap-2 text-xs text-slate-500 font-mono mb-2">
          <span>
            {product.denomination === 'mixed'
              ? 'Mixed Denom'
              : product.denomination === 'sticker-pack'
              ? 'Hologram Foil Sheet'
              : `${product.currencySymbol || '€'}${product.denomination} Specimen`}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {product.billsPerUnit.toLocaleString()} {product.unitLabel || 'Notes'}
          </span>
          <span aria-hidden="true">·</span>
          <span>{product.printType === '2-sided' ? 'Full 2-Sided' : '1-Sided Stunt'}</span>
        </div>

        {/* Product Title (Interactive Link) */}
        <h3 className="text-base font-semibold text-slate-900 group-hover:text-amber-600 transition-colors line-clamp-1 mb-2">
          <Link to={productUrl} onClick={handleOpenProduct} className="hover:underline">
            {product.name}
          </Link>
        </h3>

        {/* Product Description */}
        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4 flex-1">
          {product.description}
        </p>

        {/* Legal Specification Note */}
        <div className="text-[11px] text-slate-500 font-mono flex items-center gap-1.5 pb-4 mb-4 border-b border-slate-200">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span className="truncate">{product.compliance.standard}</span>
        </div>

        {/* Price & Action Row */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <div>
            <span className="text-xs text-slate-500 uppercase font-mono block">Studio Net</span>
            <span className="text-lg font-mono font-bold text-slate-900 tabular-nums">
              €{product.price.toFixed(2)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleQuickAdd}
              disabled={addedAnimation}
              aria-label={`Add ${product.name} to cart`}
              className={`flex items-center min-h-[44px] gap-1.5 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-lg transition-all cursor-pointer whitespace-nowrap shadow-xs ${
                addedAnimation
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-900 text-white hover:bg-amber-400 hover:text-slate-950 active:scale-95'
              }`}
            >
              {addedAnimation ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Add Stack</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
