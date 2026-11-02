'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import { ProductCard } from '@/components/ui/ProductCard';
import type { Product } from '@/types';

interface FlipkartInterestingFindsProps {
  products: Product[];
}

export function FlipkartInterestingFinds({ products }: FlipkartInterestingFindsProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const offset = direction === 'left' ? -320 : 320;
      scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  // Curated festive discoveries (deduplicating items already in the hero banner)
  const interestingItems = products
    .filter(
      (p) =>
        p.id !== 'brother-bt5000-set4' &&
        p.slug !== 'brother-bt5000-set4' &&
        (p.discount >= 25 || p.badge === 'Trending' || p.category === 'bracelets')
    )
    .slice(0, 8);

  if (interestingItems.length === 0) return null;

  return (
    <section className="py-6 sm:py-8 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Festive Decorative Header Wrapper */}
        <div className="rounded-2xl overflow-hidden border-2 border-amber-500 bg-white shadow-md">
          {/* Decorative Indian Festive Garland Ribbon */}
          <div className="bg-gradient-to-r from-amber-600 via-orange-500 to-amber-600 px-4 sm:px-6 py-3 flex items-center justify-between text-white relative">
            {/* Pattern overlay simulation */}
            <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:12px_12px] pointer-events-none" />

            <div className="flex items-center gap-2.5 z-10">
              <div className="w-7 h-7 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center text-amber-200">
                <Flame className="w-4 h-4 fill-current" />
              </div>
              <div>
                <h3 className="text-base sm:text-xl font-black tracking-tight text-white flex items-center gap-2">
                  <span>Interesting Finds</span>
                  <span className="text-[11px] font-bold bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full uppercase tracking-wider">
                    Special Fest
                  </span>
                </h3>
                <p className="text-[11px] text-amber-100 hidden sm:block font-medium">
                  Curated daily discoveries with steep festive discounts & verified quality
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 z-10">
              <Link
                href="/search"
                className="text-xs font-bold bg-white text-orange-700 px-3 py-1.5 rounded-lg hover:bg-amber-100 transition-colors shadow-xs"
              >
                View All
              </Link>
              <button
                onClick={() => scroll('left')}
                aria-label="Scroll left"
                className="w-8 h-8 rounded-lg bg-black/20 hover:bg-black/40 text-white flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => scroll('right')}
                aria-label="Scroll right"
                className="w-8 h-8 rounded-lg bg-black/20 hover:bg-black/40 text-white flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Interesting items horizontal slider */}
          <div
            ref={scrollRef}
            className="p-4 sm:p-5 flex items-stretch gap-4 overflow-x-auto scrollbar-none"
          >
            {interestingItems.map((prod) => (
              <div key={prod.id} className="w-60 sm:w-64 shrink-0">
                <ProductCard product={prod} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
