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
    title: 'Brother Cyan Ink Bottle',
    tag: '38% Off (₹499)',
    tagColor: 'text-[#388e3c] font-bold',
    image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=600&auto=format&fit=crop&q=80',
    link: '/product/brother-bt5000c',
  },
  {
    id: '2',
    title: 'Kundan Gold Bangle Set',
    tag: '35% Off (₹1,299)',
    tagColor: 'text-[#2874f0] font-bold',
    image: 'https://images.unsplash.com/photo-1611591475806-38ef3e414c71?w=600&auto=format&fit=crop&q=80',
    link: '/product/kundan-gold-plated-bangle-set',
  },
  {
    id: '3',
    title: 'Brother 4-Bottle Set',
    tag: 'Save ₹1,100 (37% Off)',
    tagColor: 'text-[#388e3c] font-bold',
    image: '/images/brother-ink-products.jpg',
    link: '/product/brother-bt5000-set4',
  },
  {
    id: '4',
    title: 'Bridal Henna Cone Set',
    tag: '50% Off (₹299)',
    tagColor: 'text-[#388e3c] font-bold',
    image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&auto=format&fit=crop&q=80',
    link: '/product/bridal-henna-cone-set',
  },
  {
    id: '5',
    title: 'Leather Cuff Bracelets',
    tag: '38% Off (₹499)',
    tagColor: 'text-[#2874f0] font-bold',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&auto=format&fit=crop&q=80',
    link: '/product/men-braided-leather-cuff-bracelet',
  },
  {
    id: '6',
    title: 'Brother Black Ink Bottle',
    tag: '33% Off (₹599)',
    tagColor: 'text-[#388e3c] font-bold',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
    link: '/product/brother-btd60bk',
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

