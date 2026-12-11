'use client';

import React, { useState } from 'react';
import { X, Printer, Copy, Check, FileText, ShieldCheck, Send } from 'lucide-react';
import { useCartStore, getCartItemPackage, getCartItemUnitPrice } from '../store/useCartStore';

interface StudioQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const StudioQuoteModal: React.FC<StudioQuoteModalProps> = ({ isOpen, onClose }) => {
  const { items, getSubtotal, getDiscount, getTotal } = useCartStore();
  const [copied, setCopied] = useState<boolean>(false);
  const [isSubmittingPo, setIsSubmittingPo] = useState<boolean>(false);
  const [poSent, setPoSent] = useState<boolean>(false);

  const [formData, setFormData] = useState({
    productionTitle: 'Apex Crimson (Motion Picture)',
    productionCompany: 'Studio Babelsberg Motion Pictures GmbH',
    requesterName: 'Elena Rostova (Lead Prop Master)',
    email: 'props@apex-crimson-film.eu',
    callSheetDate: '2026-11-15',
    poNumber: 'PO-84920',
  });

  const subtotal = getSubtotal();
  const discount = getDiscount();
  const total = getTotal();

  if (!isOpen) return null;

  const handleCopyQuote = () => {
    const quoteText = `
STUDIO PURCHASE ORDER REQUISITION - CINE EURO PROPS
PO Number: ${formData.poNumber}
Production: ${formData.productionTitle}
Company: ${formData.productionCompany}
Requester: ${formData.requesterName}
Call Sheet Date: ${formData.callSheetDate}

ITEMS:
${items.map((i) => {
  const pkg = getCartItemPackage(i);
  const price = getCartItemUnitPrice(i);
  const pkgText = pkg ? ` [${pkg.name} - ${pkg.bundleValue}]` : '';
  return `- ${i.quantity}x ${i.product.name}${pkgText} (${i.selectedPrintType}, ${i.selectedFinish}) @ €${price.toFixed(2)} = €${(i.quantity * price).toFixed(2)}`;
}).join('\n')}

Subtotal: €${subtotal.toFixed(2)}
${discount.percent > 0 ? `Discount (${discount.percent}%): -€${discount.amount.toFixed(2)}\n` : ''}Total Amount: €${total.toFixed(2)}
Legal Status: European Central Bank ECB/2013/10 Section 2 Compliant
    `.trim();

    navigator.clipboard.writeText(quoteText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEmailQuote = async () => {
    setIsSubmittingPo(true);
    try {
      await fetch('/api/send-contact-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.requesterName,
          email: formData.email,
          production: `${formData.productionTitle} (${formData.productionCompany})`,
          shootDate: formData.callSheetDate,
          role: 'Studio Buyer / Prop Master',
          message: `Official Studio PO Requisition: ${formData.poNumber}\nProduction: ${formData.productionTitle}\nCompany: ${formData.productionCompany}\nCall Sheet Date: ${formData.callSheetDate}\nTotal: €${total.toFixed(2)}`,
          formType: 'studio_quote',
          quoteDetails: {
            poNumber: formData.poNumber,
            productionTitle: formData.productionTitle,
            productionCompany: formData.productionCompany,
            items: items.map((i) => {
              const pkg = getCartItemPackage(i);
              return {
                name: pkg ? `${i.product.name} (${pkg.name} · ${pkg.bundleValue})` : i.product.name,
                quantity: i.quantity,
                price: getCartItemUnitPrice(i),
                finish: i.selectedFinish,
                printType: i.selectedPrintType,
              };
            }),
            subtotal,
            total,
          },
        }),
      });
      setPoSent(true);
      setTimeout(() => setPoSent(false), 3000);
    } catch (err) {
      console.warn('Failed to transmit PO email:', err);
    } finally {
      setIsSubmittingPo(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/70 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden my-auto flex flex-col max-h-[92vh]">
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-600" />
            <h3 className="text-base font-bold text-slate-900 uppercase tracking-wider">
              Studio Purchase Order (PO) Requisition
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close quote modal"
            className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
          {/* Header Form Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
            <div>
              <label className="block text-slate-600 font-mono mb-1">Production Project Name</label>
              <input
                type="text"
                value={formData.productionTitle}
                onChange={(e) => setFormData({ ...formData, productionTitle: e.target.value })}
                className="w-full min-h-[48px] bg-white border border-slate-300 rounded px-3 py-2 text-slate-900 font-sans focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-mono mb-1">Production Company / Studio</label>
              <input
                type="text"
                value={formData.productionCompany}
                onChange={(e) => setFormData({ ...formData, productionCompany: e.target.value })}
                className="w-full min-h-[48px] bg-white border border-slate-300 rounded px-3 py-2 text-slate-900 font-sans focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-mono mb-1">Prop Master / Buyer Name</label>
              <input
                type="text"
                value={formData.requesterName}
                onChange={(e) => setFormData({ ...formData, requesterName: e.target.value })}
                className="w-full min-h-[48px] bg-white border border-slate-300 rounded px-3 py-2 text-slate-900 font-sans focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-mono mb-1">Target Call Sheet Date</label>
              <input
                type="date"
                value={formData.callSheetDate}
                onChange={(e) => setFormData({ ...formData, callSheetDate: e.target.value })}
                className="w-full min-h-[48px] bg-white border border-slate-300 rounded px-3 py-2 text-slate-900 font-sans focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Printable Document Preview */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 text-xs font-mono space-y-4 shadow-xs">
            <div className="flex justify-between items-start border-b border-slate-200 pb-4">
              <div>
                <h4 className="text-lg font-bold text-slate-900 tracking-wider">CINE EURO PROPS EU</h4>
                <p className="text-slate-500 text-[11px]">Official European Studio Prop Supply Depot</p>
                <p className="text-slate-600 text-[11px] font-semibold">HQ: Stralauer Allee 7, 10245 Berlin-Bezirk Friedrichshain-Kreuzberg</p>
                <p className="text-slate-500 text-[11px]">VAT ID: EU8392019482 · Dispatch Hub: Berlin / London / Paris</p>
              </div>
              <div className="text-right">
                <span className="text-amber-700 font-bold block">{formData.poNumber}</span>
                <span className="text-slate-500 text-[11px]">ISSUED FOR ACCOUNTING APPROVAL</span>
              </div>
            </div>

            {/* Line Items Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-[11px]">
                    <th className="py-2">Item Description</th>
                    <th className="py-2 text-center">Spec</th>
                    <th className="py-2 text-center">Qty</th>
                    <th className="py-2 text-right">Unit Net</th>
                    <th className="py-2 text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {items.length > 0 ? (
                    items.map((item, idx) => {
                      const pkg = getCartItemPackage(item);
                      const unitPrice = getCartItemUnitPrice(item);
                      return (
                        <tr key={idx}>
                          <td className="py-2.5 font-medium text-slate-900">
                            {item.product.name}
                            {pkg && (
                              <span className="block text-[10px] text-amber-800 font-semibold">
                                {pkg.name} · {pkg.bundleValue}
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 text-center text-[11px] text-slate-600">
                            {item.selectedPrintType} · {item.selectedFinish}
                          </td>
                          <td className="py-2.5 text-center tabular-nums">{item.quantity}</td>
                          <td className="py-2.5 text-right tabular-nums">€{unitPrice.toFixed(2)}</td>
                          <td className="py-2.5 text-right font-bold text-slate-900 tabular-nums">
                            €{(item.quantity * unitPrice).toFixed(2)}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-4 text-center text-slate-500 italic">
                        No props currently in cart. Add items from the catalog or production bundles to populate quote.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Calculations */}
            <div className="pt-3 border-t border-slate-200 flex justify-end">
              <div className="w-64 space-y-1.5 text-right">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal:</span>
                  <span className="text-slate-900 tabular-nums font-semibold">€{subtotal.toFixed(2)}</span>
                </div>
                {discount.percent > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Studio Volume ({discount.percent}%):</span>
                    <span className="tabular-nums">-€{discount.amount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Priority Studio Courier:</span>
                  <span className="text-emerald-700 font-semibold">€0.00 (Included)</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-200">
                  <span>Requisition Total:</span>
                  <span className="text-amber-700 tabular-nums">€{total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Legal Certificate Footer */}
            <div className="p-3 bg-slate-50 rounded border border-slate-200 text-[10px] text-slate-600 leading-normal flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>ECB COMPLIANCE STATEMENT:</strong> These prop items are legally manufactured under European Central Bank Decision ECB/2013/10 specifications as non-negotiable motion picture props. Not valid tender. Safe for transport on commercial carriers with this clearance document.
              </span>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row gap-3 justify-end pt-2">
            <button
              onClick={handleEmailQuote}
              disabled={isSubmittingPo || items.length === 0}
              className="min-h-[48px] px-4 bg-slate-900 border border-slate-800 text-amber-400 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              {poSent ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>PO Sent to Dispatch!</span>
                </>
              ) : (
                <>
                  <Send className={`w-3.5 h-3.5 ${isSubmittingPo ? 'animate-pulse' : ''}`} />
                  <span>{isSubmittingPo ? 'Transmitting to Vault...' : 'Email PO to Dispatch'}</span>
                </>
              )}
            </button>

            <button
              onClick={handleCopyQuote}
              className="min-h-[48px] px-4 bg-slate-100 border border-slate-300 text-slate-800 hover:bg-slate-200 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Copied to Clipboard!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Requisition Text</span>
                </>
              )}
            </button>

            <button
              onClick={() => window.print()}
              className="min-h-[48px] px-5 bg-amber-400 text-slate-950 font-bold rounded-lg hover:bg-amber-300 text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Official Studio PO</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
