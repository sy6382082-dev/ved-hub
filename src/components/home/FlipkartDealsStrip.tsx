'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Zap } from 'lucide-react';

interface DealItem {
  id: string;
  title: string;
  tag: string;
  tagColor: string;
  image: string;
  link: string;
}

const DEALS: DealItem[] = [
  {
    id: '1',
    title: 'Brother BT5000 4-Bottle Ink Set',
    tag: '37% Off (₹1,899)',
    tagColor: 'text-[#388e3c] font-bold',
    image: '/images/products/brother-bt5000/brother-bt5000-main.jpg',
    link: '/product/brother-bt5000-set4',
  },
  {
    id: '2',
    title: 'Brother CMYK Bottles View',
    tag: 'Save ₹1,100 Today',
    tagColor: 'text-[#2874f0] font-bold',
    image: '/images/products/brother-bt5000/brother-bt5000-bottles.jpg',
    link: '/product/brother-bt5000-set4',
  },
  {
    id: '3',
    title: 'Brother Sealed Pack',
    tag: '100% Genuine OEM',
    tagColor: 'text-[#388e3c] font-bold',
    image: '/images/products/brother-bt5000/brother-bt5000-pack.jpg',
    link: '/product/brother-bt5000-set4',
  },
  {
    id: '4',
    title: 'Silver Cuff Bracelet',
    tag: '50% Off (₹499)',
    tagColor: 'text-[#2874f0] font-bold',
    image: 'https://images.unsplash.com/photo-1611591475806-38ef3e414c71?w=600&auto=format&fit=crop&q=80',
    link: '/product/artisan-silver-cuff-bracelet',
  },
  {
    id: '5',
    title: 'Bridal Henna Cone Kit',
    tag: '40% Off (₹299)',
    tagColor: 'text-[#388e3c] font-bold',
    image: 'https://images.unsplash.com/photo-1598560917505-59a3ad559071?w=600&auto=format&fit=crop&q=80',
    link: '/product/bridal-henna-cone-set',
  },
  {
    id: '6',
    title: 'Brother Factory Hologram',
    tag: 'Genuine Verified',
    tagColor: 'text-[#388e3c] font-bold',
    image: '/images/products/brother-bt5000/brother-bt5000-detail.jpg',
    link: '/product/brother-bt5000-set4',
  },
];

export function FlipkartDealsStrip() {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const offset = direction === 'left' ? -280 : 280;
      scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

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
              | Exclusive App & Web Prices
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/category/printer-ink"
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
          {DEALS.map((deal) => (
            <Link
              key={deal.id}
              href={deal.link}
              className="flex flex-col w-40 sm:w-48 shrink-0 bg-white border border-slate-200 rounded-xl p-3 hover:shadow-md hover:border-blue-400 transition-all group"
            >
              <div className="relative aspect-square w-full rounded-lg bg-slate-50 overflow-hidden mb-2.5 p-2 flex items-center justify-center">
                <img
                  src={deal.image}
                  alt={deal.title}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
                  loading="lazy"
                />
              </div>
              <div className="text-xs font-semibold text-slate-800 line-clamp-1 group-hover:text-[#2874f0] transition-colors">
                {deal.title}
              </div>
              <div className={`text-xs mt-0.5 ${deal.tagColor}`}>{deal.tag}</div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

