'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ShoppingBag, Eye, Check, ShieldCheck } from 'lucide-react';
import { Product, PackageOption } from '../types';
import { PACKAGE_OPTIONS } from '../data/products';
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
  const [selectedPackage, setSelectedPackage] = useState<PackageOption>(PACKAGE_OPTIONS[0]);
  const [addedAnimation, setAddedAnimation] = useState(false);
  const { navigateToProduct } = useRouter();

  const { addItem } = useCartStore();

  const productUrl = `/products/${product.slug || product.id}`;

  const handleOpenProduct = (e: React.MouseEvent) => {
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
    addItem(product, quantity, product.printType, product.finish, selectedPackage);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 1500);
  };

  return (
    <article className="group relative flex flex-col justify-between h-full rounded-xl bg-white border border-slate-200 hover:border-amber-400 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden hover:-translate-y-0.5">
      {/* Product Image Slot with shareable link */}
      <div
        className={`relative w-full aspect-[4/3] overflow-hidden cursor-pointer block ${
          product.coreCategory === 'prop-money-uk' ? 'bg-white border-b border-slate-100' : 'bg-slate-100'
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
            <div className="absolute top-2.5 left-2.5 right-12 z-10 pointer-events-none">
              <span className="inline-block max-w-full truncate text-[10px] font-mono font-bold tracking-wider uppercase text-amber-800 bg-white/95 backdrop-blur-md px-2 py-0.5 rounded border border-slate-200 shadow-xs">
                {product.tag}
              </span>
            </div>
          )}

          {/* Face Value Visual Tag */}
          <div className="absolute bottom-2.5 left-2.5 z-10 pointer-events-none">
            <span className="text-[11px] font-mono font-bold text-slate-900 bg-white/95 backdrop-blur-md px-2 py-0.5 rounded border border-slate-200 shadow-xs">
              {selectedPackage.bundleValue}
            </span>
          </div>
        </Link>

        {/* Quick Camera Inspection Overlay Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            onInspect(product);
          }}
          aria-label={`Inspect ${product.name} in 8K camera viewer`}
          className="absolute top-2.5 right-2.5 p-2 rounded-lg bg-white/90 backdrop-blur-md border border-slate-200 text-slate-700 hover:text-slate-950 hover:bg-white transition-colors opacity-90 sm:opacity-0 group-hover:opacity-100 cursor-pointer shadow-xs z-10"
        >
          <Eye className="w-4 h-4" />
        </button>
      </div>

      {/* Card Content & Metadata */}
      <div className="flex flex-col flex-1 p-4 xl:p-5">
        {/* Unboxed Metadata with typographic separator */}
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-500 font-mono mb-1.5">
          <span>
            {product.denomination === 'mixed'
              ? 'Mixed Denom'
              : product.denomination === 'sticker-pack'
              ? 'Hologram Foil'
              : `${product.currencySymbol || '€'}${product.denomination} Specimen`}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {product.billsPerUnit.toLocaleString()} {product.unitLabel || 'Notes'}
          </span>
          <span aria-hidden="true">·</span>
          <span>{product.printType === '2-sided' ? '2-Sided' : '1-Sided'}</span>
        </div>

        {/* Product Title */}
        <h3 className="text-[15px] font-semibold text-slate-900 group-hover:text-amber-600 transition-colors line-clamp-1 mb-1">
          <Link to={productUrl} onClick={handleOpenProduct} className="hover:underline">
            {product.name}
          </Link>
        </h3>

        {/* Product Description */}
        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-3 min-h-[2.3rem]">
          {product.description}
        </p>

        {/* Compact Package & Bundle Value Selector (4 Options Available) */}
        <div className="mb-3 p-2 rounded-lg bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-between text-[10px] font-mono mb-1.5">
            <span className="font-bold text-slate-700 uppercase">Select Package &amp; Value</span>
            <span className="text-amber-800 font-semibold">4 Options</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {PACKAGE_OPTIONS.map((pkg) => {
              const active = pkg.id === selectedPackage.id;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    setSelectedPackage(pkg);
                  }}
                  aria-pressed={active}
                  className={`px-2 py-1.5 rounded-md border text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-amber-50 border-amber-500 text-slate-950 shadow-2xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-amber-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-bold truncate">{pkg.name.replace(' Package', '')}</span>
                    <span className="text-[10px] font-mono font-extrabold text-slate-900 tabular-nums shrink-0">
                      {pkg.priceLabel}
                    </span>
                  </div>
                  <div className="text-[9px] font-mono text-emerald-700 font-semibold truncate">
                    {pkg.bundleValue}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Legal Specification Note */}
        <div className="text-[11px] text-slate-500 font-mono flex items-center gap-1.5 pb-2.5 mb-2.5 border-b border-slate-200">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span className="truncate">{product.compliance.standard}</span>
        </div>

        {/* Price & Action Row */}
        <div className="flex items-center justify-between gap-2 pt-0.5 mt-auto">
          <div className="shrink-0 min-w-0">
            <span className="text-[10px] text-slate-500 uppercase font-mono block leading-tight truncate">
              {selectedPackage.name}
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base xl:text-lg font-mono font-bold text-slate-900 tabular-nums">
                {selectedPackage.priceLabel}
              </span>
              <span className="text-[10px] font-mono font-semibold text-emerald-700 hidden xl:inline">
                ({selectedPackage.bundleValue.replace('You get ', 'Get ')})
              </span>
            </div>
          </div>

          <button
            onClick={handleQuickAdd}
            disabled={addedAnimation}
            aria-label={`Add ${product.name} (${selectedPackage.name}) to cart`}
            className={`flex items-center justify-center min-h-[44px] gap-1.5 px-3 xl:px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg transition-all cursor-pointer whitespace-nowrap shadow-xs shrink-0 ${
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
    </article>
  );
};
