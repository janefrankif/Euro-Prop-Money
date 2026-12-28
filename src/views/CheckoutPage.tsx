'use client';

import React, { useState } from 'react';
import { 
  Building2, 
  Coins, 
  ShieldCheck, 
  Check, 
  Lock, 
  AlertCircle,
  ShoppingBag,
  Clock,
  CreditCard
} from 'lucide-react';
import { useCartStore, getCartItemPackage, getCartItemUnitPrice } from '../store/useCartStore';
import { Link } from '../router';
import { UsdtTrc20WalletBox } from '../components/UsdtTrc20WalletBox';
import { usePaymentConfig } from '../hooks/usePaymentConfig';
import {
  calculateOrderTotals,
  getPaymentMethodShortLabel,
  isValidTronTxHash,
  type PaymentMethodType,
} from '../lib/payments';

interface CheckoutPageProps {
  onNavigateHome: () => void;
  onNavigateShop: () => void;
}

interface ConfirmedOrderSnapshot {
  orderId: string;
  orderDate: string;
  total: number;
  subtotal: number;
  discount: number;
  paymentMethod: PaymentMethodType;
  txHash: string;
  email: string;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = () => {
  const {
    items,
    getSubtotal,
    clearCart,
  } = useCartStore();
  const { config: paymentConfig, isLoading: paymentConfigLoading } = usePaymentConfig(true);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('bacs');
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard');
  const [txHash, setTxHash] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrderSnapshot | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    companyName: '',
    country: 'Germany',
    streetAddress: '',
    apartment: '',
    city: '',
    state: '',
    postcode: '',
    phone: '',
    email: '',
    orderNotes: '',
  });

  const rawSubtotal = getSubtotal();
  const shippingCost = shippingMethod === 'express' ? 50.0 : 20.0;
  // 15% discount applies strictly to USDT (TRC20) crypto orders only
  const { subtotal, cryptoDiscount, grandTotal } = calculateOrderTotals(rawSubtotal, shippingCost, paymentMethod);
  const minOrderMet = subtotal >= 150.0;
  const orderConfirmed = confirmedOrder !== null;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (subtotal < 150.0) {
      setFormError(`Minimum order requirement is €150.00. Please add €${(150.0 - subtotal).toFixed(2)} more in items before placing your order.`);
      return;
    }
    if (!termsAccepted) {
      setFormError('Please agree to the website Terms and Conditions before placing your order.');
      return;
    }
    const cleanTxHash = paymentMethod === 'usdt' ? txHash.trim() : '';
    if (cleanTxHash && !isValidTronTxHash(cleanTxHash)) {
      setFormError('Please enter a valid 64-character TRON (TRC20) transaction hash, or leave the TxID field blank.');
      return;
    }

    setIsSubmitting(true);
    const now = new Date();
    const generatedId = `CE-${(now.getTime() % 90000) + 10000}`;
    const formattedDate = now.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    const payload = {
      orderId: generatedId,
      orderDate: formattedDate,
      customerName: `${formData.firstName} ${formData.lastName}`.trim(),
      recipientName: `${formData.firstName} ${formData.lastName}`.trim(),
      customerEmail: formData.email,
      recipientEmail: formData.email,
      phone: formData.phone,
      companyName: formData.companyName,
      streetAddress: formData.streetAddress,
      apartment: formData.apartment,
      city: formData.city,
      state: formData.state,
      postcode: formData.postcode,
      country: formData.country,
      paymentMethod,
      ...(cleanTxHash ? { txHash: cleanTxHash } : {}),
      shippingMethod,
      shippingCost,
      subtotal,
      discountAmount: cryptoDiscount,
      total: grandTotal,
      totalPayable: grandTotal,
      orderItems: items.map((item) => {
        const pkg = getCartItemPackage(item);
        const unitPrice = getCartItemUnitPrice(item);
        return {
          id: item.product.id,
          name: pkg ? `${item.product.name} (${pkg.name} · ${pkg.bundleValue})` : item.product.name,
          price: unitPrice,
          quantity: item.quantity,
          finish: item.selectedFinish,
          printType: item.selectedPrintType,
          packageName: pkg?.name || item.product.faceValue,
          bundleValue: pkg?.bundleValue || `${item.product.billsPerUnit} ${item.product.unitLabel || 'Units'}`,
          total: unitPrice * item.quantity,
        };
      }),
      orderNotes: formData.orderNotes,
    };

    const snapshot: ConfirmedOrderSnapshot = {
      orderId: generatedId,
      orderDate: formattedDate,
      total: grandTotal,
      subtotal,
      discount: cryptoDiscount,
      paymentMethod,
      txHash: cleanTxHash,
      email: formData.email,
    };

    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (response.status >= 400 && response.status < 500) {
        const data = await response.json().catch(() => null);
        setFormError(data?.message || data?.error || 'Please review your order details and try again.');
        setIsSubmitting(false);
        return;
      }
    } catch (err) {
      console.warn('Failed to send order email:', err);
    }

    setConfirmedOrder(snapshot);
    setIsSubmitting(false);
    clearCart();
  };

  return (
    <div className="w-full bg-slate-50/60 min-h-[75vh] py-8 sm:py-12 border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="text-xs text-slate-500 font-mono mb-2 flex items-center gap-1.5">
          <Link to="/" className="hover:text-slate-900">Home</Link>
          <span>/</span>
          <Link to="/cart" className="hover:text-slate-900">Cart</Link>
          <span>/</span>
          <span className="text-slate-900 font-semibold">Checkout</span>
        </nav>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-6">
          {orderConfirmed ? 'Order received' : 'Checkout'}
        </h1>

        {/* ORDER RECEIVED (THANK YOU) SCREEN */}
        {confirmedOrder ? (
          <div className="space-y-6">
            {/* Success Banner */}
            <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3.5">
              <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-emerald-950">
                  Thank you. Your order has been received.
                </h2>
                <p className="text-xs text-emerald-800 mt-1 leading-relaxed">
                  A confirmation email with your order summary and payment instructions has been sent to <strong>{confirmedOrder.email}</strong>.
                </p>
              </div>
            </div>

            {/* Classic WooCommerce 4-Column Order Meta Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white border border-slate-200 rounded-xl p-4 text-xs font-mono shadow-xs">
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Order number:</span>
                <span className="text-slate-900 font-bold text-sm">{confirmedOrder.orderId}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Date:</span>
                <span className="text-slate-900 font-semibold">{confirmedOrder.orderDate}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Total:</span>
                <span className="text-amber-700 font-bold text-sm">€{confirmedOrder.total.toFixed(2)}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Payment method:</span>
                <span className="text-slate-900 font-semibold">
                  {getPaymentMethodShortLabel(confirmedOrder.paymentMethod)}
                </span>
              </div>
            </div>

            {/* Payment Details Section */}
            <div className="bg-white border-2 border-amber-400 rounded-xl p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  confirmedOrder.paymentMethod === 'usdt'
                    ? 'bg-emerald-600 text-white'
                    : confirmedOrder.paymentMethod === 'card'
                      ? 'bg-blue-600 text-white'
                      : 'bg-amber-400 text-slate-950'
                }`}>
                  {confirmedOrder.paymentMethod === 'usdt' ? (
                    <Coins className="w-4 h-4" />
                  ) : confirmedOrder.paymentMethod === 'card' ? (
                    <CreditCard className="w-4 h-4" />
                  ) : (
                    <Building2 className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide font-mono">
                    {confirmedOrder.paymentMethod === 'usdt'
                      ? 'USDT (TRC20) Deposit Wallet'
                      : confirmedOrder.paymentMethod === 'card'
                        ? 'Credit / Debit Card (Payment Link)'
                        : 'Our Bank Details (Direct Bank Transfer)'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Please use your Order Number ({confirmedOrder.orderId}) as the payment reference.
                  </p>
                </div>
              </div>

              {confirmedOrder.paymentMethod === 'bacs' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono text-xs">
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="text-[10px] text-slate-500 uppercase block font-bold">Account Holder</span>
                    <span className="font-bold text-slate-900">Euro Prop Money GmbH</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="text-[10px] text-slate-500 uppercase block font-bold">Bank Name</span>
                    <span className="font-bold text-slate-900">Deutsche Bank Berlin</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="text-[10px] text-slate-500 uppercase block font-bold">IBAN</span>
                    <span className="font-bold text-slate-900 text-[11px]">DE89 3704 0044 0532 0130 00</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="text-[10px] text-slate-500 uppercase block font-bold">BIC / SWIFT</span>
                    <span className="font-bold text-slate-900">DEUTDEDDBER</span>
                  </div>
                </div>
              ) : confirmedOrder.paymentMethod === 'usdt' ? (
                <UsdtTrc20WalletBox
                  walletAddress={paymentConfig.usdtTrc20Wallet}
                  isLoading={paymentConfigLoading}
                  amountEur={confirmedOrder.total}
                  orderId={confirmedOrder.orderId}
                  txHash={confirmedOrder.txHash}
                />
              ) : (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl space-y-2 text-xs text-slate-700 leading-relaxed">
                  <div className="flex items-center gap-2 font-bold text-blue-950 font-mono text-sm">
                    <Clock className="w-4 h-4 text-blue-700 shrink-0" />
                    <span>Secure payment link will be emailed after review</span>
                  </div>
                  <p>
                    Your order <strong>{confirmedOrder.orderId}</strong> has been registered for <strong>Credit / Debit Card</strong> payment. For your security, no card details are collected on this page — our dispatch team will email a secure payment link directly to <strong>{confirmedOrder.email}</strong>.
                  </p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex justify-between items-center pt-4">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-colors font-mono"
              >
                Return to Shop
              </Link>
            </div>
          </div>
        ) : items.length === 0 ? (
          /* Empty Cart State */
          <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-12 text-center max-w-2xl mx-auto shadow-xs">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mx-auto mb-4">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 mb-2">
              Your cart is currently empty.
            </h2>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              Add some prop money items before proceeding to checkout.
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-lg transition-colors shadow-2xs font-mono"
            >
              Return to shop
            </Link>
          </div>
        ) : (
          /* CLASSIC 2-COLUMN WOOCOMMERCE CHECKOUT FORM */
          <form onSubmit={handlePlaceOrder} className="space-y-6">
            {/* Error Banner */}
            {(!minOrderMet || formError) && (
              <div className="p-4 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-900 font-mono flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-amber-950">
                    {formError ? 'Please check order requirements' : 'Minimum Order Requirement: €150.00'}
                  </span>
                  <span className="text-amber-800">
                    {formError || `Your current subtotal is €${subtotal.toFixed(2)}. Please add €${(150.0 - subtotal).toFixed(2)} more in items before placing your order.`}
                  </span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* LEFT COLUMN: Billing Details (WooCommerce Classic) */}
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-4">
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-mono border-b border-slate-200 pb-3">
                  Billing details
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      First name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-amber-500 focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Last name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-amber-500 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Company name <span className="text-slate-400 font-normal">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-amber-500 focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Country / Region <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-amber-500 focus:outline-none transition-colors cursor-pointer"
                  >
                    <option value="Germany">Germany (DE)</option>
                    <option value="United Kingdom">United Kingdom (UK)</option>
                    <option value="France">France (FR)</option>
                    <option value="Italy">Italy (IT)</option>
                    <option value="Spain">Spain (ES)</option>
                    <option value="Netherlands">Netherlands (NL)</option>
                    <option value="Belgium">Belgium (BE)</option>
                    <option value="Austria">Austria (AT)</option>
                    <option value="Ireland">Ireland (IE)</option>
                    <option value="Poland">Poland (PL)</option>
                    <option value="Sweden">Sweden (SE)</option>
                    <option value="Other EU / International">Other EU / International</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Street address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="House number and street name"
                    value={formData.streetAddress}
                    onChange={(e) => setFormData({ ...formData, streetAddress: e.target.value })}
                    className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-amber-500 focus:outline-none transition-colors mb-2"
                  />
                  <input
                    type="text"
                    placeholder="Apartment, suite, unit, soundstage (optional)"
                    value={formData.apartment}
                    onChange={(e) => setFormData({ ...formData, apartment: e.target.value })}
                    className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-amber-500 focus:outline-none transition-colors"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Town / City <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-amber-500 focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      State / County <span className="text-slate-400 font-normal">(opt)</span>
                    </label>
                    <input
                      type="text"
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-amber-500 focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Postcode / ZIP <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.postcode}
                      onChange={(e) => setFormData({ ...formData, postcode: e.target.value })}
                      className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-amber-500 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Phone <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-amber-500 focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email address <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-amber-500 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Order notes <span className="text-slate-400 font-normal">(optional)</span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Notes about your order, e.g. special delivery instructions."
                    value={formData.orderNotes}
                    onChange={(e) => setFormData({ ...formData, orderNotes: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 text-xs text-slate-900 focus:bg-white focus:border-amber-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              {/* RIGHT COLUMN: Your Order & Payment (WooCommerce Classic) */}
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-5">
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-mono border-b border-slate-200 pb-3">
                  Your order
                </h2>

                {/* WooCommerce Review Order Table */}
                <div className="space-y-3 font-mono text-xs">
                  <div className="flex justify-between items-center text-[11px] font-bold uppercase text-slate-600 border-b border-slate-200 pb-2">
                    <span>Product</span>
                    <span>Subtotal</span>
                  </div>

                  <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto pr-1">
                    {items.map((item, idx) => {
                      const pkg = getCartItemPackage(item);
                      const unitPrice = getCartItemUnitPrice(item);
                      return (
                        <div key={idx} className="py-2.5 flex justify-between items-start gap-2">
                          <div>
                            <span className="font-bold text-slate-900 block font-sans">
                              {item.product.name} × {item.quantity}
                            </span>
                            {pkg && (
                              <span className="text-[10px] text-amber-800 block">
                                {pkg.name} · {pkg.bundleValue}
                              </span>
                            )}
                            <span className="text-[10px] text-slate-500">
                              {item.selectedPrintType} · {item.selectedFinish}
                            </span>
                          </div>
                          <span className="font-semibold text-slate-900 tabular-nums shrink-0">
                            €{(unitPrice * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Subtotal */}
                  <div className="pt-2 border-t border-slate-200 flex justify-between">
                    <span className="text-slate-600">Subtotal:</span>
                    <span className="font-bold text-slate-900">€{subtotal.toFixed(2)}</span>
                  </div>

                  {/* Crypto Discount */}
                  {cryptoDiscount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Crypto Discount (15%):</span>
                      <span className="font-bold">-€{cryptoDiscount.toFixed(2)}</span>
                    </div>
                  )}

                  {/* Shipping Options */}
                  <div className="pt-2 border-t border-slate-200 space-y-1.5">
                    <span className="text-slate-700 font-bold block mb-1">Shipping:</span>
                    <label className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="checkoutShipping"
                          checked={shippingMethod === 'standard'}
                          onChange={() => setShippingMethod('standard')}
                          className="text-amber-500 focus:ring-amber-400"
                        />
                        <span className="text-[11px] text-slate-800">Standard Courier (2-4 Days)</span>
                      </div>
                      <span className="font-bold text-slate-900">€20.00</span>
                    </label>

                    <label className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="checkoutShipping"
                          checked={shippingMethod === 'express'}
                          onChange={() => setShippingMethod('express')}
                          className="text-amber-500 focus:ring-amber-400"
                        />
                        <span className="text-[11px] text-slate-800">24H Express Stage</span>
                      </div>
                      <span className="font-bold text-slate-900">€50.00</span>
                    </label>
                  </div>

                  {/* Total */}
                  <div className="pt-3 border-t-2 border-slate-300 flex justify-between items-baseline">
                    <span className="text-sm font-bold text-slate-900 font-sans">Total:</span>
                    <span className="text-xl font-bold text-amber-700">€{grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                {/* WooCommerce Payment Methods Selector */}
                <div className="space-y-3 pt-3 border-t border-slate-200">
                  <span className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono block">
                    Payment Method
                  </span>

                  {/* 1. Direct Bank Transfer */}
                  <div className={`p-3 rounded-lg border transition-colors ${
                    paymentMethod === 'bacs' ? 'border-amber-400 bg-amber-50/30' : 'border-slate-200 bg-slate-50/50'
                  }`}>
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="radio"
                        name="checkoutPayment"
                        value="bacs"
                        checked={paymentMethod === 'bacs'}
                        onChange={() => setPaymentMethod('bacs')}
                        className="text-amber-500 focus:ring-amber-400 cursor-pointer"
                      />
                      <Building2 className="w-4 h-4 text-amber-600 shrink-0" />
                      <span className="text-xs font-bold text-slate-900">Direct Bank Transfer</span>
                    </label>
                    {paymentMethod === 'bacs' && (
                      <p className="mt-2 text-[11px] text-slate-600 leading-relaxed font-sans pl-6">
                        Make your payment directly into our bank account. Complete bank account details (IBAN, BIC) and instructions will be provided upon your new order submission and sent to your email.
                      </p>
                    )}
                  </div>

                  {/* 2. Crypto — USDT (TRC20 Only, 15% Off) */}
                  <div className={`p-3 rounded-lg border transition-colors ${
                    paymentMethod === 'usdt' ? 'border-emerald-400 bg-emerald-50/30' : 'border-slate-200 bg-slate-50/50'
                  }`}>
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="radio"
                        name="checkoutPayment"
                        value="usdt"
                        checked={paymentMethod === 'usdt'}
                        onChange={() => setPaymentMethod('usdt')}
                        className="text-emerald-500 focus:ring-emerald-400 cursor-pointer"
                      />
                      <Coins className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-900">Crypto — USDT (TRC20)</span>
                        <span className="text-[10px] bg-slate-900 text-white font-bold px-1.5 py-0.5 rounded font-mono">
                          TRC20 ONLY
                        </span>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded font-mono">
                          15% OFF
                        </span>
                      </div>
                    </label>
                    {paymentMethod === 'usdt' && (
                      <div className="mt-3">
                        <UsdtTrc20WalletBox
                          walletAddress={paymentConfig.usdtTrc20Wallet}
                          isLoading={paymentConfigLoading}
                          amountEur={grandTotal}
                          compact
                          txHash={txHash}
                          onTxHashChange={setTxHash}
                        />
                      </div>
                    )}
                  </div>

                  {/* 3. Credit / Debit Card (Payment Link — no card details collected) */}
                  <div className={`p-3 rounded-lg border transition-colors ${
                    paymentMethod === 'card' ? 'border-blue-400 bg-blue-50/40' : 'border-slate-200 bg-slate-50/50'
                  }`}>
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="radio"
                        name="checkoutPayment"
                        value="card"
                        checked={paymentMethod === 'card'}
                        onChange={() => setPaymentMethod('card')}
                        className="text-blue-600 focus:ring-blue-500 cursor-pointer"
                      />
                      <CreditCard className="w-4 h-4 text-blue-600 shrink-0" />
                      <span className="text-xs font-bold text-slate-900">Credit / Debit Card</span>
                      <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded uppercase">
                        Payment Link
                      </span>
                    </label>
                    {paymentMethod === 'card' && (
                      <p className="mt-2 text-[11px] text-slate-600 leading-relaxed font-sans pl-6">
                        No card details are entered here. Submit your order and our dispatch team will email you a secure hosted payment link to complete your card payment.
                      </p>
                    )}
                  </div>
                </div>

                {/* Terms and Conditions Checkbox */}
                <div className="pt-2">
                  <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      className="mt-0.5 w-4 h-4 text-amber-500 rounded border-slate-300 focus:ring-amber-400 cursor-pointer"
                    />
                    <span>
                      I have read and agree to the website{' '}
                      <Link to="/compliance" className="text-amber-700 font-semibold underline hover:text-amber-800">
                        terms and conditions
                      </Link>{' '}
                      and European Central Bank Decision 2013/10 safe harbor rules <span className="text-rose-500">*</span>
                    </span>
                  </label>
                </div>

                {/* Place Order Button */}
                <button
                  type="submit"
                  disabled={isSubmitting || !minOrderMet || !termsAccepted}
                  className="w-full min-h-[48px] py-4 px-4 bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-amber-300 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed font-mono"
                >
                  {isSubmitting ? (
                    <span>Registering Order...</span>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Place Order (€{grandTotal.toFixed(2)})</span>
                    </>
                  )}
                </button>

                <div className="text-[11px] text-slate-400 text-center flex items-center justify-center gap-1.5 font-mono">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>ECB 2013/10 Certified Art Replica Guarantee</span>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
