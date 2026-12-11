'use client';

import React from 'react';
import { ShieldCheck, CheckCircle, FileText, ArrowRight, ExternalLink, Link2 } from 'lucide-react';
import { Link } from '../router';

interface SEORichSectionProps {
  onOpenCompliance: () => void;
  onOpenQuote: () => void;
}

export const SEORichSection: React.FC<SEORichSectionProps> = ({
  onOpenCompliance,
  onOpenQuote,
}) => {
  return (
    <section className="w-full py-16 lg:py-24 border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Main Editorial Text Column */}
          <div className="lg:col-span-8 space-y-8 text-slate-600 text-xs sm:text-sm leading-relaxed">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-700 font-semibold mb-2">
                <span>Cinema Production Knowledge Base</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>Camera Grade Standards</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-4">
                Realistic Prop Money UK &amp; Prop Money Euro for Film, Television &amp; AI Studio Productions
              </h2>
              <p>
                When staging high-stakes London casino confrontations, European heist vault breaches, or dramatic ransom drops, on-screen currency authenticity is essential. In modern digital cinematography—utilizing 8K large-format sensors such as{' '}
                <a
                  href="https://www.arri.com/en/camera-systems"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-700 hover:text-amber-800 underline underline-offset-2 font-medium inline-flex items-center gap-0.5"
                >
                  ARRI Cinema Camera Systems
                  <ExternalLink className="w-3 h-3 inline shrink-0" />
                </a>{' '}
                and{' '}
                <a
                  href="https://www.red.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-700 hover:text-amber-800 underline underline-offset-2 font-medium inline-flex items-center gap-0.5"
                >
                  RED Digital Cinema V-Raptor
                  <ExternalLink className="w-3 h-3 inline shrink-0" />
                </a>
                —inferior novelty bills ruin cinematic immersion with specular glare. Our studio-calibrated{' '}
                <Link
                  to="/shop?category=prop-money-uk"
                  className="text-slate-900 font-semibold underline decoration-amber-400 underline-offset-2 hover:text-amber-700"
                >
                  prop money UK
                </Link>{' '}
                (£5, £10, £20, £50) and{' '}
                <Link
                  to="/shop?category=single"
                  className="text-slate-900 font-semibold underline decoration-amber-400 underline-offset-2 hover:text-amber-700"
                >
                  prop money euro
                </Link>{' '}
                (€5–€500) stacks deliver crisp macro realism for British and European feature films.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Camera-Grade Matte Finish for Prop Money UK &amp; Prop Money Euro
              </h3>
              <p>
                Commercial novelty bills sold on generic marketplaces use glossy coated paper that flares brightly under 1.2kW HMI lamps and LED softboxes. Both our <strong>prop money euro</strong> lineup (including hero{' '}
                <Link
                  to="/products/euro-50-prop-notes-stack"
                  className="text-amber-700 hover:text-amber-800 underline underline-offset-2 font-medium"
                >
                  €50 Euro prop notes
                </Link>{' '}
                and{' '}
                <Link
                  to="/products/euro-100-prop-notes-stack"
                  className="text-amber-700 hover:text-amber-800 underline underline-offset-2 font-medium"
                >
                  €100 Euro prop stacks
                </Link>
                ) and our British{' '}
                <Link
                  to="/products/uk-20-prop-notes-stack"
                  className="text-amber-700 hover:text-amber-800 underline underline-offset-2 font-medium"
                >
                  £20 prop notes
                </Link>{' '}
                and{' '}
                <Link
                  to="/products/uk-50-prop-notes-stack"
                  className="text-amber-700 hover:text-amber-800 underline underline-offset-2 font-medium"
                >
                  £50 UK prop stacks
                </Link>{' '}
                use 120gsm anti-reflective matte cellulose paper calibrated for Log-C4, ACES, and RED IPP2 color pipelines. Art departments shooting macro probe-lens inserts can also layer our{' '}
                <Link
                  to="/shop?category=holographic-stickers"
                  className="text-amber-700 hover:text-amber-800 underline underline-offset-2 font-medium"
                >
                  holographic security strip stickers
                </Link>{' '}
                onto top hero notes.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Strict Adherence to ECB Decision 2013/10 &amp; Bank of England Prop Rules
              </h3>
              <p>
                Every production using{' '}
                <Link
                  to="/shop?category=single"
                  className="text-slate-900 font-semibold underline decoration-amber-400 underline-offset-2 hover:text-amber-700"
                >
                  prop money euro
                </Link>{' '}
                or{' '}
                <Link
                  to="/shop?category=prop-money-uk"
                  className="text-slate-900 font-semibold underline decoration-amber-400 underline-offset-2 hover:text-amber-700"
                >
                  prop money UK
                </Link>{' '}
                requires documented legal safe harbor. Our notes satisfy official reproduction rules published by the{' '}
                <a
                  href="https://www.ecb.europa.eu/euro/banknotes/reproduction/html/index.en.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-700 hover:text-amber-800 underline underline-offset-2 font-medium inline-flex items-center gap-0.5"
                >
                  European Central Bank (ECB)
                  <ExternalLink className="w-3 h-3 inline shrink-0" />
                </a>
                ,{' '}
                <a
                  href="https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32013D0010"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-700 hover:text-amber-800 underline underline-offset-2 font-medium inline-flex items-center gap-0.5"
                >
                  EUR-Lex Decision ECB/2013/10
                  <ExternalLink className="w-3 h-3 inline shrink-0" />
                </a>
                , and the{' '}
                <a
                  href="https://www.bankofengland.co.uk/banknotes/using-images-of-banknotes"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-700 hover:text-amber-800 underline underline-offset-2 font-medium inline-flex items-center gap-0.5"
                >
                  Bank of England Reproduction Guidelines
                  <ExternalLink className="w-3 h-3 inline shrink-0" />
                </a>
                :
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs">
                <li className="flex items-start gap-2 p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-slate-700">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>ECB &amp; UK Scale Compliance:</strong> Sized per ECB &gt;125%/&lt;75% and UK prop reproduction dimensions.</span>
                </li>
                <li className="flex items-start gap-2 p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-slate-700">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Indelible Marking:</strong> Crisp &quot;FOR MOTION PICTURE USE ONLY&quot; and &quot;PROP SPECIMEN&quot; imprint.</span>
                </li>
                <li className="flex items-start gap-2 p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-slate-700">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Zero Counterfeit Tech:</strong> No genuine watermarks, security threads, or currency polymer foils.</span>
                </li>
                <li className="flex items-start gap-2 p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-slate-700">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Customs Affidavit:</strong> Stamped transit documentation for EU and UK film borders.</span>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Prop Money UK &amp; Prop Money Euro for AI Video, BFI &amp; LED Volume Stages
              </h3>
              <p>
                Whether shooting British drama funded through{' '}
                <a
                  href="https://www.bfi.org.uk/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-700 hover:text-amber-800 underline underline-offset-2 font-medium inline-flex items-center gap-0.5"
                >
                  British Film Institute (BFI)
                  <ExternalLink className="w-3 h-3 inline shrink-0" />
                </a>{' '}
                productions in London or staging European virtual soundstages, specular highlights distort optical motion capture and neural rendering. As documented in the{' '}
                <a
                  href="https://en.wikipedia.org/wiki/Prop_money"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-700 hover:text-amber-800 underline underline-offset-2 font-medium inline-flex items-center gap-0.5"
                >
                  motion picture prop money technical overview
                  <ExternalLink className="w-3 h-3 inline shrink-0" />
                </a>
                , matte cellulose <strong>prop money UK</strong> and <strong>prop money euro</strong> packs preserve realistic tactile weight while eliminating hot-spot glare on set. Read our{' '}
                <Link
                  to="/blog"
                  className="text-slate-900 font-semibold underline decoration-amber-400 underline-offset-2 hover:text-amber-700"
                >
                  filmmaking production blog
                </Link>{' '}
                and{' '}
                <Link
                  to="/compliance"
                  className="text-slate-900 font-semibold underline decoration-amber-400 underline-offset-2 hover:text-amber-700"
                >
                  legal compliance framework
                </Link>{' '}
                for full customs guidance.
              </p>
            </div>

            {/* Inbound Catalog Silos & High-DA Reference Matrix */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-slate-900">
                  <Link2 className="w-3.5 h-3.5 text-amber-600" />
                  <span>Direct Catalog Silos (Inbound)</span>
                </div>
                <ul className="space-y-1.5 text-xs">
                  <li>
                    <Link to="/shop?category=prop-money-uk" className="text-amber-800 hover:underline font-semibold">
                      → Prop Money UK (£5, £10, £20, £50 Stacks)
                    </Link>
                  </li>
                  <li>
                    <Link to="/shop?category=single" className="text-amber-800 hover:underline font-semibold">
                      → Prop Money Euro (€5–€500 Complete Lineup)
                    </Link>
                  </li>
                  <li>
                    <Link to="/shop?category=holographic-stickers" className="text-amber-800 hover:underline font-semibold">
                      → Holographic Prop Security Strip Stickers
                    </Link>
                  </li>
                  <li>
                    <Link to="/compliance" className="text-slate-700 hover:text-amber-800 hover:underline">
                      → ECB 2013/10 &amp; UK Safe Harbor Legal Spec
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-slate-900">
                  <ExternalLink className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Official Regulatory &amp; Cinema Authorities</span>
                </div>
                <ul className="space-y-1.5 text-xs">
                  <li>
                    <a
                      href="https://www.bankofengland.co.uk/banknotes/using-images-of-banknotes"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-700 hover:text-amber-800 hover:underline inline-flex items-center gap-1"
                    >
                      <span>Bank of England — Banknote Reproduction Rules</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://www.ecb.europa.eu/euro/banknotes/reproduction/html/index.en.html"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-700 hover:text-amber-800 hover:underline inline-flex items-center gap-1"
                    >
                      <span>European Central Bank — Euro Reproduction Rules</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32013D0010"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-700 hover:text-amber-800 hover:underline inline-flex items-center gap-1"
                    >
                      <span>EUR-Lex — Official Decision ECB/2013/10 Law</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://www.bfi.org.uk/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-700 hover:text-amber-800 hover:underline inline-flex items-center gap-1"
                    >
                      <span>British Film Institute (BFI) — UK Film Standards</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Quick Studio Action Sidebar */}
          <div className="lg:col-span-4 bg-slate-50 rounded-2xl border border-slate-200 p-6 sm:p-7 space-y-6 shadow-sm">
            <div>
              <div className="flex items-center gap-2 text-amber-700 mb-1">
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                <span className="text-xs font-mono font-bold uppercase">Studio Safe Harbor</span>
              </div>
              <h4 className="text-base font-bold text-slate-900 mb-2">
                Need Prop Money UK or Euro Clearance?
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed mb-4">
                Download our dual-language certificate of manufacture or review ECB Decision 2013/10 &amp; Bank of England clauses for studio permits.
              </p>
              <button
                onClick={onOpenCompliance}
                className="w-full min-h-[48px] py-2.5 px-3 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-2xs"
              >
                <FileText className="w-3.5 h-3.5 text-amber-600" />
                <span>View ECB &amp; UK Clearance Guide</span>
              </button>
            </div>

            <div className="pt-6 border-t border-slate-200">
              <span className="text-xs font-mono font-bold uppercase text-slate-700 block mb-1">
                Emergency Call Sheet Orders
              </span>
              <p className="text-xs text-slate-600 leading-relaxed mb-3">
                Shooting tomorrow in London, Berlin, Paris, or Rome? Our fulfillment hubs offer same-day courier drop-off for prop money UK and prop money euro stacks.
              </p>
              <button
                onClick={onOpenQuote}
                className="w-full min-h-[48px] py-2.5 px-3 bg-amber-400 text-slate-950 text-xs font-bold rounded-lg hover:bg-amber-300 transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <span>Generate Studio PO Quote</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-3 bg-white rounded-xl border border-slate-200 text-[11px] font-mono text-slate-600 space-y-1 shadow-2xs">
              <div className="text-slate-900 font-bold">DISPATCH SPEEDS:</div>
              <div>• Next-Day Flight Courier (UK &amp; EU)</div>
              <div>• 2-4 Hour Stage Messenger (London / Berlin)</div>
              <div>• Worldwide Express (DHL / FedEx Priority)</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
