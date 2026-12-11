'use client';

import React from 'react';
import Image from 'next/image';
import { Layers, Banknote, Sparkles, ArrowRight } from 'lucide-react';
import { Link } from '../router';

interface CategoryShowcaseProps {
  onSelectCategory: (category: string) => void;
}

export const CategoryShowcase: React.FC<CategoryShowcaseProps> = ({ onSelectCategory }) => {
  const categories = [
    {
      id: 'single',
      title: 'Prop Money Euro',
      subtitle: '€5, €10, €20, €50, €100, €200, €500',
      description:
        'Individual 100-note banded Euro prop stacks wrapped in authentic kraft currency straps with legal prop notation. Engineered for 8K camera clarity and studio close-ups.',
      icon: Layers,
      highlight: 'From £150',
      badge: 'ECB Safe Harbor',
      actionCategory: 'single',
      image: 'https://lh3.googleusercontent.com/d/1JADWgDXDuLhf3BcX0rx3TTo7YEq4OOqT=s0',
    },
    {
      id: 'prop-money-uk',
      title: 'Prop Money UK',
      subtitle: '£5, £10, £20, £50 British Pound Stacks',
      description:
        'Authentic 100-note British Pound Sterling film prop stacks calibrated for London soundstages, crime dramas, and high-stakes casino scenes.',
      icon: Banknote,
      highlight: 'From £150',
      badge: 'UK Film Standard',
      actionCategory: 'prop-money-uk',
      image: '/images/prop-money-uk-stacks.jpg',
    },
    {
      id: 'holographic-stickers',
      title: 'Holographic Stickers',
      subtitle: '£10 & £20 Holographic Foil Overlays',
      description:
        'Self-adhesive £10 and £20 holographic foil security stickers for hero top bills, delivering crisp optical diffraction on 8K macro camera passes.',
      icon: Sparkles,
      highlight: 'From £69',
      badge: '8K Macro Foil',
      actionCategory: 'holographic-stickers',
      image: 'https://lh3.googleusercontent.com/d/1oBUbTrlfJfEvGHV4jAlzalH5jPbOBaOH',
    },
  ];

  return (
    <section className="w-full py-16 border-b border-slate-200 bg-slate-50/60">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-700 font-semibold mb-2">
            <span>Production Catalog Tracks</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>Art Department Ready</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Prop Money &amp; Studio Accessory Categories
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Explore our dedicated Prop Money Euro, Prop Money UK, and Holographic Stickers tracks engineered for camera realism and legal safe harbor.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const categoryUrl = `/shop?category=${cat.actionCategory}`;
            return (
              <Link
                key={cat.id}
                to={categoryUrl}
                onClick={() => onSelectCategory(cat.actionCategory)}
                className="group relative rounded-2xl bg-white border border-slate-200 overflow-hidden flex flex-col justify-between hover:border-amber-400 transition-all duration-300 cursor-pointer hover:-translate-y-1 shadow-sm hover:shadow-xl block"
              >
                <div>
                  {/* Category Image Header */}
                  <div className="relative w-full aspect-[16/10] overflow-hidden bg-slate-950">
                    <Image
                      src={cat.image}
                      alt={cat.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1280px) 33vw, 400px"
                      referrerPolicy="no-referrer"
                      className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent pointer-events-none" />

                    {/* Badge Overlay */}
                    <div className="absolute top-3 right-3 z-10">
                      <span className="text-[11px] font-mono font-bold text-amber-300 bg-slate-950/85 backdrop-blur-md px-2.5 py-1 rounded-lg border border-amber-500/30 shadow-md">
                        {cat.highlight}
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 z-10">
                      <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-emerald-400 bg-slate-950/85 backdrop-blur-md px-2 py-0.5 rounded border border-emerald-500/30">
                        {cat.badge}
                      </span>
                    </div>
                  </div>

                  {/* Content Body */}
                  <div className="p-6">
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-amber-600 transition-colors mb-1">
                      {cat.title}
                    </h3>
                    <div className="text-xs font-mono text-slate-500 mb-3">
                      {cat.subtitle}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-0 mt-auto flex items-center justify-between text-xs font-bold text-slate-700 group-hover:text-slate-900 transition-colors">
                  <span className="flex items-center gap-1.5 text-amber-700 group-hover:text-amber-800">
                    <Icon className="w-4 h-4" />
                    <span>Browse {cat.title}</span>
                  </span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-amber-600" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};
