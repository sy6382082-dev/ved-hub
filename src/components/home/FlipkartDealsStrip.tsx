'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import type { Product } from '@/types';

interface FlipkartDealsStripProps {
  products: Product[];
}

export function FlipkartDealsStrip({ products }: FlipkartDealsStripProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const offset = direction === 'left' ? -280 : 280;
      scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  const deals = [...products]
    .sort((a, b) => (b.discount || 0) - (a.discount || 0))
    .slice(0, 8);

  if (deals.length === 0) return null;

  return (
    <section className="bg-white border-b border-slate-200 py-4 sm:py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-amber-500 text-slate-950 flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 fill-current" />
            </div>
            <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
              Top Deals of the Day
            </h2>
            <span className="hidden sm:inline text-xs font-semibold text-slate-400">
              | Live Storefront Offers
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/search"
              className="text-xs font-bold text-[#2874f0] hover:underline mr-2"
            >
              View All Deals
            </Link>
            <button
              onClick={() => scroll('left')}
              aria-label="Scroll left"
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scroll('right')}
              aria-label="Scroll right"
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Horizontal Deals Carousel Strip */}
        <div
          ref={scrollRef}
          className="flex items-stretch gap-3 sm:gap-4 overflow-x-auto scrollbar-none pb-2 pt-1"
        >
          {deals.map((prod) => (
            <Link
              key={prod.id}
              href={`/product/${prod.slug || prod.id}`}
              className="flex flex-col w-40 sm:w-48 shrink-0 bg-white border border-slate-200 rounded-xl p-3 hover:shadow-md hover:border-blue-400 transition-all group"
            >
              <div className="relative aspect-square w-full rounded-lg bg-white overflow-hidden mb-2.5 p-2 flex items-center justify-center">
                <img
                  src={prod.images?.[0] || '/images/brother-ink-products.jpg'}
                  alt={prod.name}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
                  loading="eager"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.dataset.fallbackApplied) {
                      img.dataset.fallbackApplied = '1';
                      img.src = '/images/brother-ink-products.jpg';
                    }
                  }}
                />
              </div>
              <div className="text-xs font-semibold text-slate-800 line-clamp-1 group-hover:text-[#2874f0] transition-colors">
                {prod.name}
              </div>
              <div className="text-xs mt-0.5 text-[#388e3c] font-bold">
                {prod.discount > 0
                  ? `${prod.discount}% Off (${formatPrice(prod.price)})`
                  : formatPrice(prod.price)}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

