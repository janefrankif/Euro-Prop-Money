'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowRight, 
  ShieldCheck, 
  FileText, 
  ShoppingBag, 
  Truck,
  RotateCcw,
  AlertCircle
} from 'lucide-react';
import { useCartStore, getCartItemPackage, getCartItemUnitPrice } from '../store/useCartStore';
import { Product } from '../types';
import { useRouter } from '../router';

interface CartDrawerProps {
  onOpenCheckout: () => void;
  onOpenQuote: () => void;
  onOpenCompliance: () => void;
  onOpenLegal?: (tab: 'terms' | 'privacy' | 'refund' | 'shipping' | 'compliance') => void;
  onSelectProduct?: (product: Product) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  onOpenCheckout,
  onOpenQuote,
  onOpenCompliance,
  onOpenLegal,
  onSelectProduct,
}) => {
  const {
    items,
    isOpen,
    setIsOpen,
    removeItem,
    updateQuantity,
    clearCart,
    getSubtotal,
    getTotalUnits,
  } = useCartStore();

  const { navigate } = useRouter();
  const [shippingOption, setShippingOption] = useState<'standard' | 'express'>('standard');

  const subtotal = getSubtotal();
  const totalUnits = getTotalUnits();

  const shippingFee = shippingOption === 'express' ? 50.0 : 20.0;
  const grandTotal = subtotal + shippingFee;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => setIsOpen(false)}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 220 }}
          className="w-screen max-w-lg bg-white border-l border-slate-200 flex flex-col shadow-2xl text-slate-900"
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-bold font-mono">
                €
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-mono">
                  Shopping Cart
                </h2>
                <p className="text-[11px] text-slate-500 font-mono">
                  {totalUnits} {totalUnits === 1 ? 'item' : 'items'} · Choose package before checkout
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close cart drawer"
              className="min-w-[48px] min-h-[48px] flex items-center justify-center -mr-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Crypto Incentive Banner */}
          <div className="px-6 py-2.5 bg-emerald-50 border-b border-emerald-200 text-xs text-emerald-900 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>
              <strong>15% Crypto Discount</strong> applies automatically on USDT (TRC20) orders at checkout.
            </span>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 py-16">
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-slate-900">Your cart is currently empty.</h3>
                <p className="text-xs text-slate-500 mt-1.5 max-w-xs leading-relaxed">
                  Before proceeding to checkout you must add some prop currency products and select your package tier.
                </p>
                <button
                  onClick={() => setIsOpen(false)}
                  className="mt-6 min-h-[48px] px-6 py-3 text-xs font-bold text-slate-950 bg-amber-400 rounded-xl hover:bg-amber-300 transition-colors cursor-pointer shadow-sm uppercase tracking-wider font-mono"
                >
                  Return to Shop
                </button>
              </div>
            ) : (
              <>
                {items.map((item, index) => {
                  const pkg = getCartItemPackage(item);
                  const unitPrice = getCartItemUnitPrice(item);

                  return (
                    <div
                      key={`${item.product.id}-${item.selectedPrintType}-${item.selectedFinish}-${pkg?.id ?? 'direct'}-${index}`}
                      className="flex gap-3.5 p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-colors"
                    >
                      {/* Thumbnail */}
                      <Image
                        src={item.product.image}
                        alt={item.product.name}
                        width={64}
                        height={64}
                        referrerPolicy="no-referrer"
                        onClick={() => {
                          if (onSelectProduct) {
                            onSelectProduct(item.product);
                            setIsOpen(false);
                          }
                        }}
                        className={`w-16 h-16 object-cover rounded-lg bg-slate-100 border border-slate-200 shrink-0 ${
                          onSelectProduct ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''
                        }`}
                      />

                      {/* Details */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h4 
                              onClick={() => {
                                if (onSelectProduct) {
                                  onSelectProduct(item.product);
                                  setIsOpen(false);
                                }
                              }}
                              className={`text-xs font-bold text-slate-900 truncate ${
                                onSelectProduct ? 'cursor-pointer hover:text-amber-700 transition-colors' : ''
                              }`}
                            >
                              {item.product.name}
                            </h4>
                            <button
                              onClick={() =>
                                removeItem(
                                  item.product.id,
                                  item.selectedPrintType,
                                  item.selectedFinish,
                                  pkg?.id
                                )
                              }
                              title="Remove this item"
                              aria-label="Remove item"
                              className="min-w-[48px] min-h-[48px] flex items-center justify-center -mr-2 -mt-2 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Attributes */}
                          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-500 font-mono mt-0.5">
                            <span className="capitalize">{item.selectedPrintType}</span>
                            <span>·</span>
                            <span className="capitalize">{item.selectedFinish === 'crisp-vault' ? 'Crisp' : 'Weathered'}</span>
                            <span>·</span>
                            <span className="text-slate-800 font-semibold">€{unitPrice.toFixed(2)} each</span>
                          </div>

                          {/* Selected Package Badge */}
                          {pkg && (
                            <div className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-[10px] font-mono text-amber-900 font-semibold">
                              <span>{pkg.name}</span>
                              <span>·</span>
                              <span className="text-emerald-700">{pkg.bundleValue}</span>
                            </div>
                          )}
                        </div>

                        {/* Stepper & Line Total */}
                        <div className="flex items-center justify-between mt-2.5">
                          <div className="flex items-center bg-white rounded-lg border border-slate-300 shadow-2xs">
                            <button
                              onClick={() =>
                                updateQuantity(
                                  item.product.id,
                                  item.quantity - 1,
                                  item.selectedPrintType,
                                  item.selectedFinish,
                                  pkg?.id
                                )
                              }
                              aria-label="Decrease quantity"
                              className="min-w-[48px] min-h-[48px] sm:min-w-[40px] sm:min-h-[40px] flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-l-lg cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center font-mono text-xs font-bold text-slate-900 tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQuantity(
                                  item.product.id,
                                  item.quantity + 1,
                                  item.selectedPrintType,
                                  item.selectedFinish,
                                  pkg?.id
                                )
                              }
                              aria-label="Increase quantity"
                              className="min-w-[48px] min-h-[48px] sm:min-w-[40px] sm:min-h-[40px] flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-r-lg cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="text-right">
                            <span className="font-mono text-xs font-bold text-slate-900 tabular-nums block">
                              €{(unitPrice * item.quantity).toFixed(2)}
                            </span>
                            <span className="text-[10px] font-mono text-emerald-700 font-semibold">
                              {pkg ? pkg.bundleValue : `${item.product.billsPerUnit * item.quantity} ${item.product.unitLabel || 'Stickers'}`}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Clear Cart Button */}
                <div className="flex justify-end pt-1">
                  <button
                    onClick={clearCart}
                    className="text-[11px] text-slate-500 hover:text-rose-600 flex items-center gap-1 cursor-pointer font-mono transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Clear Cart</span>
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Drawer Footer & Order Calculation */}
          {items.length > 0 && (
            <div className="p-4 sm:p-6 border-t border-slate-200 bg-slate-50 space-y-4">
              {subtotal < 150.00 && (
                <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-900 font-mono space-y-1">
                  <div className="font-bold flex items-center gap-1.5 text-amber-950">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Minimum Order Requirement: €150.00</span>
                  </div>
                  <p className="text-[11px] text-amber-800">
                    Add €{(150.00 - subtotal).toFixed(2)} more to your cart to proceed to checkout.
                  </p>
                </div>
              )}

              {/* Financial Calculation Breakdown */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal:</span>
                  <span className="font-mono text-slate-900 tabular-nums font-semibold">
                    €{subtotal.toFixed(2)}
                  </span>
                </div>

                {/* Shipping Selector */}
                <div className="pt-2 border-t border-slate-200 space-y-1">
                  <div className="flex justify-between items-center text-slate-600">
                    <span className="flex items-center gap-1 font-semibold text-slate-800">
                      <Truck className="w-3.5 h-3.5 text-amber-600" />
                      <span>Shipping:</span>
                    </span>
                    <span className="font-mono text-slate-900 font-bold">
                      {shippingOption === 'standard' ? '€20.00 (Standard)' : '€50.00 (Express)'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShippingOption('standard')}
                      className={`min-h-[48px] px-2.5 py-2 rounded-lg border text-[11px] text-left font-mono transition-colors cursor-pointer ${
                        shippingOption === 'standard' 
                          ? 'border-amber-400 bg-amber-50/70 text-slate-900 font-bold' 
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <div className="truncate">Standard (€20)</div>
                      <div className="text-[10px] text-slate-600 font-semibold">2-4 Days</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShippingOption('express')}
                      className={`min-h-[48px] px-2.5 py-2 rounded-lg border text-[11px] text-left font-mono transition-colors cursor-pointer ${
                        shippingOption === 'express' 
                          ? 'border-amber-400 bg-amber-50/70 text-slate-900 font-bold' 
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <div className="truncate">Express Stage (€50)</div>
                      <div className="text-[10px] text-amber-800 font-semibold">24H Soundstage</div>
                    </button>
                  </div>
                </div>

                {/* Total */}
                <div className="pt-3 border-t-2 border-slate-300 flex justify-between items-baseline font-mono">
                  <div>
                    <span className="text-sm font-bold text-slate-900 block font-sans">Total</span>
                    <span className="text-[10px] text-slate-500 font-mono">(Includes VAT where applicable)</span>
                  </div>
                  <span className="text-2xl font-mono font-bold text-amber-700 tabular-nums">
                    €{grandTotal.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Action Buttons (WooCommerce Mini-Cart Style) */}
              <div className="space-y-2 pt-1">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      navigate('/cart');
                    }}
                    className="min-h-[44px] py-2.5 px-3 bg-white text-slate-900 border border-slate-300 rounded-xl hover:bg-slate-100 transition-colors text-xs font-bold font-mono text-center cursor-pointer shadow-2xs"
                  >
                    View Cart
                  </button>
                  <button
                    disabled={subtotal < 150.00}
                    onClick={() => {
                      if (subtotal < 150.00) return;
                      setIsOpen(false);
                      navigate('/checkout');
                    }}
                    className={`min-h-[44px] py-2.5 px-3 font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5 font-mono shadow-xs cursor-pointer ${
                      subtotal < 150.00
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                        : 'bg-amber-400 text-slate-950 hover:bg-amber-300 active:scale-[0.99]'
                    }`}
                  >
                    <span>Checkout</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  onClick={() => {
                    setIsOpen(false);
                    onOpenQuote();
                  }}
                  className="w-full min-h-[40px] py-2 px-3 bg-slate-50 text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-colors text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer font-mono"
                >
                  <FileText className="w-3 h-3 text-amber-600" />
                  <span>Generate Production PO / Invoice Quote</span>
                </button>
              </div>

              {/* Legal Links Bar */}
              <div className="text-[11px] text-slate-500 text-center flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  onClick={() => {
                    setIsOpen(false);
                    onOpenLegal ? onOpenLegal('terms') : onOpenCompliance();
                  }}
                  className="hover:text-slate-900 underline cursor-pointer"
                >
                  Terms
                </button>
                <span>·</span>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    onOpenLegal ? onOpenLegal('refund') : onOpenCompliance();
                  }}
                  className="hover:text-slate-900 underline cursor-pointer"
                >
                  Returns Policy
                </button>
                <span>·</span>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    onOpenCompliance();
                  }}
                  className="hover:text-slate-900 underline cursor-pointer text-emerald-700 font-semibold flex items-center gap-1"
                >
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  <span>ECB Decision 2013/10</span>
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};
