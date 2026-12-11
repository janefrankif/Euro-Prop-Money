'use client';

import React from 'react';
import Image from 'next/image';
import { ShieldCheck, Video, Clock } from 'lucide-react';

interface StudioTrustSectionProps {
  onOpenCompliance: () => void;
  onOpenQuote: () => void;
}

export const StudioTrustSection: React.FC<StudioTrustSectionProps> = ({
  onOpenCompliance,
}) => {
  return (
    <section id="about" className="relative w-full border-b border-slate-200 overflow-hidden scroll-mt-16 bg-white">
      {/* Upper Block: Compact Framed Showcase capped near native image resolution (1064x736) */}
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 shadow-lg p-5 sm:p-6 lg:p-7">
          {/* Background Cover Image */}
          <div className="absolute inset-0 pointer-events-none z-0">
            <Image
              src="https://lh3.googleusercontent.com/d/1VDf-8HdkB1RscU6O3kgxKN5MSq9LKaFa=s0"
              alt="Built To Withstand 8K Lenses And Customs Audits Background"
              fill
              quality={95}
              sizes="(max-width: 1024px) 100vw, 1024px"
              referrerPolicy="no-referrer"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-slate-950/30" />
          </div>

          <div className="relative z-10">
            {/* Compact Section Header */}
            <div className="max-w-xl mb-5 p-4 sm:p-5 rounded-xl bg-white/95 backdrop-blur-md border border-white/70 shadow-lg">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-amber-700 font-semibold mb-1.5">
                <span>Production Trust &amp; Verification</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>Studio Safe Harbor</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight leading-snug">
                Built To Withstand 8K Lenses And Customs Audits
              </h2>
              <p className="mt-1.5 text-slate-700 text-xs sm:text-sm leading-relaxed">
                From emergency reshoots at Pinewood to heist sequences in Marseille, our prop currency satisfies European legal regulations with true-to-life monitor realism.
              </p>
            </div>

            {/* Compact 3 Pillar Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Pillar 1 */}
              <div className="rounded-xl bg-white/95 backdrop-blur-xs border border-white/80 p-4 flex flex-col justify-between shadow-md">
                <div>
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                      <Video className="w-4 h-4 text-amber-600" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 leading-tight">
                      Camera-Grade Matte Finish
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-snug">
                    Proprietary 120gsm non-reflective matte cellulose absorbs glare from HMI and tungsten rigs, preserving natural paper grain under 8K sensors.
                  </p>
                </div>
                <div className="pt-2.5 mt-3 border-t border-slate-100 text-[11px] font-mono text-slate-500">
                  Calibrated for ARRI Log-C4 &amp; RED IPP2
                </div>
              </div>

              {/* Pillar 2 */}
              <div className="rounded-xl bg-white/95 backdrop-blur-xs border border-white/80 p-4 flex flex-col justify-between shadow-md">
                <div>
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 leading-tight">
                      100% ECB Legal Compliance
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-snug">
                    Manufactured strictly under ECB Decision 2013/10 Section 2 with legal dimensional variance and indelible prop markings for safe transit.
                  </p>
                </div>
                <div className="pt-2.5 mt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <span className="font-mono text-slate-500">Border Transit Safe</span>
                  <button
                    onClick={onOpenCompliance}
                    className="min-h-[48px] md:min-h-0 inline-flex items-center px-2 -mr-2 text-amber-700 hover:text-amber-800 font-semibold cursor-pointer"
                  >
                    Read Framework
                  </button>
                </div>
              </div>

              {/* Pillar 3 */}
              <div className="rounded-xl bg-white/95 backdrop-blur-xs border border-white/80 p-4 flex flex-col justify-between shadow-md">
                <div>
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4 text-blue-600" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 leading-tight">
                      24H Call Sheet Logistics
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-snug">
                    Expedited couriers dispatch directly to soundstages across Europe so impromptu vault scenes and reshoots hit call times on schedule.
                  </p>
                </div>
                <div className="pt-2.5 mt-3 border-t border-slate-100 text-[11px] font-mono text-slate-500">
                  Hubs in Berlin, London, Paris &amp; Rome
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Production Crew Testimonials - Compact Layout */}
      <div className="relative w-full py-8 lg:py-10 bg-slate-50 border-t border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 mb-4">
            <span className="inline-block w-2 h-2 rounded-full bg-amber-600"></span>
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-600 font-bold">
              Production Crew Testimonials
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <blockquote className="p-4 sm:p-5 rounded-xl bg-white border border-slate-200 shadow-sm">
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed italic mb-3">
                &quot;We had an intense macro close-up of a hostage ransom handoff in our Berlin heist feature. Standard props reflected ugly white glare into our Cooke anamorphic lenses. CINE EURO&apos;s €100 stacks looked completely natural on our Flanders scientific monitor, and the paperwork passed German federal police inspection without a hitch.&quot;
              </p>
              <footer className="text-xs">
                <span className="font-bold text-slate-900 block">Matthias Richter</span>
                <span className="text-slate-500 font-mono text-[11px]">Key Prop Master · Studio Babelsberg Productions</span>
              </footer>
            </blockquote>

            <blockquote className="p-4 sm:p-5 rounded-xl bg-white border border-slate-200 shadow-sm">
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed italic mb-3">
                &quot;Ordering production bundles for our bank vault scene was seamless. We ordered 60 stacks with instant volume savings and had the full PO approved by our line producer in minutes. Delivered to our London soundstage 18 hours later before 06:30 call time.&quot;
              </p>
              <footer className="text-xs">
                <span className="font-bold text-slate-900 block">Sarah O&apos;Connor</span>
                <span className="text-slate-500 font-mono text-[11px]">Production Coordinator · Thames Screenworks UK</span>
              </footer>
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
};
