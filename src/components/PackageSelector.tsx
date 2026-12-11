'use client';

import React from 'react';
import { Package, Check } from 'lucide-react';
import { PackageId, PackageOption } from '../types';
import { PACKAGE_OPTIONS } from '../data/products';

interface PackageSelectorProps {
  selectedPackageId: PackageId;
  onSelect: (pkg: PackageOption) => void;
  compact?: boolean;
}

export const PackageSelector: React.FC<PackageSelectorProps> = ({
  selectedPackageId,
  onSelect,
  compact = false,
}) => {
  return (
    <div className={compact ? 'space-y-2' : 'p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 shadow-2xs'}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Package className="w-4 h-4 text-amber-600 shrink-0" />
          <span className={`${compact ? 'text-xs' : 'text-xs sm:text-sm'} font-bold text-slate-900 uppercase tracking-wide font-mono`}>
            Select Package &amp; Bundle Value
          </span>
        </div>
        <span className="text-[11px] font-mono font-semibold text-amber-800 bg-amber-100/80 border border-amber-200 px-2 py-0.5 rounded">
          4 Options Available
        </span>
      </div>

      <div className={`grid grid-cols-2 ${compact ? 'gap-2' : 'gap-2.5'}`}>
        {PACKAGE_OPTIONS.map((pkg) => {
          const isSelected = pkg.id === selectedPackageId;
          return (
            <button
              key={pkg.id}
              type="button"
              onClick={() => onSelect(pkg)}
              aria-pressed={isSelected}
              className={`relative text-left rounded-xl border transition-all cursor-pointer flex flex-col justify-between min-h-[76px] ${
                compact ? 'p-2.5' : 'p-3.5'
              } ${
                isSelected
                  ? 'bg-amber-50 border-amber-500 ring-1 ring-amber-400 shadow-xs'
                  : 'bg-white border-slate-200 hover:border-amber-300 hover:bg-slate-50/70'
              }`}
            >
              <div className="flex items-start justify-between gap-1.5 w-full">
                <span className={`${compact ? 'text-[11px]' : 'text-xs'} font-bold text-slate-900 leading-tight`}>
                  {pkg.name}
                </span>
                <span
                  className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 border ${
                    isSelected
                      ? 'bg-amber-500 border-amber-500 text-slate-950'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </span>
              </div>

              <div className="mt-1.5 flex items-baseline justify-between gap-1 flex-wrap">
                <span className={`${compact ? 'text-sm' : 'text-base sm:text-lg'} font-mono font-extrabold text-slate-950 tabular-nums`}>
                  {pkg.priceLabel}
                </span>
                <span className="text-[11px] font-mono font-semibold text-emerald-700">
                  {pkg.bundleValue}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
