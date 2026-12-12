'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { 
  Trash2, 
  Plus, 
  Minus, 
  ArrowRight, 
  ShoppingBag, 
  AlertCircle,
  Truck,
  RotateCcw,
  CheckCircle2
} from 'lucide-react';
import { useCartStore, getCartItemPackage, getCartItemUnitPrice } from '../store/useCartStore';
import { Link, useRouter } from '../router';
import { Product } from '../types';

interface CartPageProps {
  onNavigateHome: () => void;
  onNavigateShop: () => void;
  onOpenCheckout: () => void;
}

export const CartPage: React.FC<CartPageProps> = ({
  onNavigateHome,
  onNavigateShop,
  onOpenCheckout,
}) => {
  const {
    items,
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
  const minOrderMet = subtotal >= 150.0;

  return (
    <div className="w-full bg-slate-50/60 min-h-[70vh] py-8 sm:py-12 border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* WooCommerce Breadcrumb & Title */}
        <div className="mb-6">
          <nav className="text-xs text-slate-500 font-mono mb-2 flex items-center gap-1.5">
            <Link to="/" className="hover:text-slate-900">Home</Link>
            <span>/</span>
            <Link to="/shop" className="hover:text-slate-900">Shop</Link>
            <span>/</span>
            <span className="text-slate-900 font-semibold">Cart</span>
          </nav>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Cart
          </h1>
        </div>

        {items.length === 0 ? (
          /* Empty Cart View (Classic WooCommerce) */
          <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-12 text-center max-w-2xl mx-auto shadow-xs">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mx-auto mb-4">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 mb-2">
              Your cart is currently empty.
            </h2>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              Before proceeding to checkout you must add some prop money products to your shopping cart.
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-lg transition-colors shadow-2xs font-mono"
            >
              Return to shop
            </Link>
          </div>
        ) : (
          /* Classic 2-Column WooCommerce Cart Layout */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Cart Table */}
            <div className="lg:col-span-8 space-y-4">
              {/* Minimum Order Alert if under €150 */}
              {!minOrderMet && (
                <div className="p-4 bg-amber-50 border border-amber-300 rounded-xl flex items-start gap-3 text-xs text-amber-900 font-mono">
                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block text-amber-950">
                      Minimum order requirement: €150.00
                    </span>
                    <span className="text-amber-800">
                      Your current subtotal is €{subtotal.toFixed(2)}. Please add €{(150.0 - subtotal).toFixed(2)} more to proceed to checkout.
                    </span>
                  </div>
                </div>
              )}

              {/* Classic WooCommerce Product Table */}
              <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-600 font-mono">
                        <th className="py-3 px-3 text-center w-10">Remove</th>
                        <th className="py-3 px-3 w-16">Thumbnail</th>
                        <th className="py-3 px-3">Product</th>
                        <th className="py-3 px-3 text-right">Price</th>
                        <th className="py-3 px-3 text-center w-32">Quantity</th>
                        <th className="py-3 px-3 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono">
                      {items.map((item, index) => {
                        const pkg = getCartItemPackage(item);
                        const unitPrice = getCartItemUnitPrice(item);
                        const lineTotal = unitPrice * item.quantity;

                        return (
                          <tr key={`${item.product.id}-${index}`} className="hover:bg-slate-50/50 transition-colors">
                            {/* Remove button */}
                            <td className="py-3.5 px-3 text-center">
                              <button
                                onClick={() =>
                                  removeItem(
                                    item.product.id,
                                    item.selectedPrintType,
                                    item.selectedFinish,
                                    pkg?.id
                                  )
                                }
                                aria-label={`Remove ${item.product.name} from cart`}
                                className="w-6 h-6 inline-flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer text-sm font-bold"
                              >
                                ×
                              </button>
                            </td>

                            {/* Image */}
                            <td className="py-3.5 px-3">
                              <div className="w-14 h-14 relative rounded-lg border border-slate-200 overflow-hidden bg-slate-100 shrink-0">
                                <Image
                                  src={item.product.image}
                                  alt={item.product.name}
                                  width={56}
                                  height={56}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            </td>

                            {/* Product Info */}
                            <td className="py-3.5 px-3">
                              <Link
                                to={`/products/${item.product.slug}`}
                                className="font-bold text-slate-900 hover:text-amber-600 transition-colors text-xs font-sans block"
                              >
                                {item.product.name}
                              </Link>
                              <div className="text-[11px] text-slate-500 font-mono mt-0.5 space-x-1.5">
                                <span className="capitalize">{item.selectedPrintType}</span>
                                <span>·</span>
                                <span className="capitalize">{item.selectedFinish === 'crisp-vault' ? 'Crisp' : 'Weathered'}</span>
                              </div>
                              {pkg && (
                                <div className="mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-[10px] text-amber-900 font-semibold">
                                  <span>{pkg.name}</span>
                                  <span>({pkg.bundleValue})</span>
                                </div>
                              )}
                            </td>

                            {/* Price */}
                            <td className="py-3.5 px-3 text-right text-slate-800 font-semibold tabular-nums">
                              €{unitPrice.toFixed(2)}
                            </td>

                            {/* Quantity Stepper */}
                            <td className="py-3.5 px-3">
                              <div className="flex items-center justify-center bg-white border border-slate-300 rounded-lg shadow-2xs max-w-[100px] mx-auto">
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
                                  className="w-7 h-7 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-l cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-8 text-center text-xs font-bold text-slate-900 tabular-nums">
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
                                  className="w-7 h-7 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-r cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            </td>

                            {/* Subtotal */}
                            <td className="py-3.5 px-3 text-right font-bold text-slate-900 tabular-nums">
                              €{lineTotal.toFixed(2)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Table Footer Actions */}
                <div className="p-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
                  <Link
                    to="/shop"
                    className="text-slate-600 hover:text-slate-900 font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    ← Continue Shopping
                  </Link>
                  <button
                    onClick={clearCart}
                    className="text-slate-500 hover:text-rose-600 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Clear Shopping Cart</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: WooCommerce "Cart totals" Box */}
            <div className="lg:col-span-4">
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
                <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-3 uppercase tracking-wider font-mono text-xs">
                  Cart totals
                </h2>

                <div className="space-y-3 text-xs font-mono">
                  {/* Subtotal */}
                  <div className="flex justify-between items-center text-slate-600">
                    <span>Subtotal</span>
                    <span className="font-bold text-slate-900 tabular-nums">
                      €{subtotal.toFixed(2)}
                    </span>
                  </div>

                  {/* Shipping Options */}
                  <div className="pt-3 border-t border-slate-200 space-y-2">
                    <span className="text-slate-700 font-bold block">Shipping</span>
                    
                    <label className="flex items-start justify-between gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="cartShipping"
                          checked={shippingOption === 'standard'}
                          onChange={() => setShippingOption('standard')}
                          className="text-amber-500 focus:ring-amber-400"
                        />
                        <div>
                          <div className="font-bold text-slate-900">Standard Courier</div>
                          <div className="text-[10px] text-slate-500">2-4 Business Days</div>
                        </div>
                      </div>
                      <span className="font-bold text-slate-900">€20.00</span>
                    </label>

                    <label className="flex items-start justify-between gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="cartShipping"
                          checked={shippingOption === 'express'}
                          onChange={() => setShippingOption('express')}
                          className="text-amber-500 focus:ring-amber-400"
                        />
                        <div>
                          <div className="font-bold text-slate-900">Express Stage Dispatch</div>
                          <div className="text-[10px] text-slate-500">24H Priority Rush</div>
                        </div>
                      </div>
                      <span className="font-bold text-slate-900">€50.00</span>
                    </label>
                  </div>

                  {/* Crypto Discount Note */}
                  <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-800 leading-relaxed font-sans">
                    <strong>15% Crypto Discount:</strong> Select USDT (TRC20) at checkout to save 15% on your order subtotal.
                  </div>

                  {/* Grand Total */}
                  <div className="pt-3 border-t-2 border-slate-300 flex justify-between items-baseline">
                    <div>
                      <span className="text-sm font-bold text-slate-900 block font-sans">Total</span>
                      <span className="text-[10px] text-slate-500 font-mono">(Includes VAT)</span>
                    </div>
                    <span className="text-2xl font-bold text-amber-700 tabular-nums">
                      €{grandTotal.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Primary Proceed to Checkout Button */}
                <button
                  disabled={!minOrderMet}
                  onClick={() => {
                    if (minOrderMet) {
                      navigate('/checkout');
                    }
                  }}
                  className={`w-full min-h-[48px] py-3.5 px-4 font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 font-mono shadow-md cursor-pointer ${
                    !minOrderMet
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                      : 'bg-amber-400 text-slate-950 hover:bg-amber-300 active:scale-[0.99]'
                  }`}
                >
                  <span>Proceed to checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="text-center text-[11px] text-slate-400 flex items-center justify-center gap-1 font-mono">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Secure 256-Bit SSL Checkout</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
