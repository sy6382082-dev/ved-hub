'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Sparkles, ShieldCheck, Truck, Zap, ShoppingCart } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/components/ui/Toast';
import { products as fallbackProducts } from '@/data/products';

interface Slide {
  id: number;
  tabKey?: string;
  badge: string;
  badgeColor: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  bgGradient: string;
  image: string;
  accentText: string;
  priceTag?: string;
  mrpTag?: string;
  productId?: string;
  cardBadge: string;
  featureBadge: string;
}

const SLIDES: Slide[] = [
  {
    id: 1,
    tabKey: 'all',
    badge: 'STAR PRODUCT • 4-BOTTLE SET',
    badgeColor: 'bg-[#0047BA]',
    title: 'Brother BT5000 4-Bottle Complete Value Set (CMYK)',
    subtitle:
      'Genuine OEM 4-Pack: Cyan, Magenta, Yellow & Black. Up to 15,000 pages yield. Flawless OEM ink tank printing with verified real-time stock.',
    ctaText: 'Buy 4-Bottle Set',
    ctaLink: '/product/brother-bt5000-set4',
    bgGradient: 'from-[#00225e] via-[#0047BA] to-slate-950',
    image: '/images/products/brother-bt5000/brother-banner-extend-life.jpg',
    accentText: 'Save ₹1,100 (37% Off) • Free Delivery',
    priceTag: '₹1,899',
    mrpTag: '₹2,999',
    productId: 'cmvtfpbxx001811rrt88936l4',
    cardBadge: '⚡ Brother 4-Bottle Ink Set',
    featureBadge: '100% Authentic OEM',
  },
  {
    id: 2,
    tabKey: 'deals',
    badge: 'MEGA SAVINGS & TOP DEALS',
    badgeColor: 'bg-rose-600',
    title: 'Top Deals: Up to 38% Off on Genuine Brother Inks',
    subtitle:
      'Verified OEM price drops on Brother CMYK 4-Pack set and single refill bottles with fast dispatch.',
    ctaText: 'Shop Deals',
    ctaLink: '/category/printer-ink',
    bgGradient: 'from-rose-950 via-slate-900 to-indigo-950',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
    accentText: 'Up to 38% Off • Genuine OEM',
    priceTag: 'From ₹499',
    mrpTag: 'Up to ₹2,999',
    cardBadge: '🔥 OEM Inks & Sets',
    featureBadge: '100% Genuine Supplies',
  },
  {
    id: 3,
    tabKey: 'budget',
    badge: 'BUDGET CORNER • FROM ₹349',
    badgeColor: 'bg-teal-600',
    title: 'Genuine Refill Inks & Handcrafted Essentials from ₹349',
    subtitle:
      'Brother BT5000 Cyan, Magenta & Yellow bottles at ₹499 each • Epson 003 Black at ₹349 • Artisan hand essentials from ₹199.',
    ctaText: 'Explore Collection',
    ctaLink: '/category/printer-ink',
    bgGradient: 'from-teal-950 via-slate-900 to-cyan-950',
    image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=800&auto=format&fit=crop&q=80',
    accentText: 'Starting at ₹349 • Verified Quality',
    priceTag: 'From ₹349',
    cardBadge: '💡 Affordable Refills',
    featureBadge: 'Budget Essentials',
  },
  {
    id: 4,
    tabKey: 'bracelets',
    badge: 'HANDMADE ARTISAN COLLECTION',
    badgeColor: 'bg-purple-600',
    title: 'Kundan Bangles, Brass Kadas & Artisan Bracelets',
    subtitle:
      'Handcrafted jewellery made with genuine materials. Gold-plated Punjabi kadas, Kundan stones, and sparkling festive accessories.',
    ctaText: 'Explore Jewellery',
    ctaLink: '/category/bracelets',
    bgGradient: 'from-purple-950 via-slate-900 to-indigo-950',
    image: 'https://images.unsplash.com/photo-1611591475806-38ef3e414c71?w=800&auto=format&fit=crop&q=80',
    accentText: 'Artisan Crafted • Starting ₹199',
    priceTag: 'From ₹199',
    cardBadge: '✨ Handcrafted Kundan & Gold',
    featureBadge: 'Artisan Craftsmanship',
  },
];

interface FlipkartHeroCarouselProps {
  activeTab?: string;
}

export function FlipkartHeroCarousel({ activeTab }: FlipkartHeroCarouselProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const { addToCart } = useCart();
  const { showToast } = useToast();

  // Switch slides automatically when activeTab changes
  useEffect(() => {
    if (!activeTab) return;
    if (activeTab === 'deals') {
      setCurrentSlide(1);
    } else if (activeTab === 'budget') {
      setCurrentSlide(2);
    } else if (activeTab === 'bracelets') {
      setCurrentSlide(3);
    } else {
      setCurrentSlide(0); // Brother 4-Bottle Set
    }
  }, [activeTab]);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
  }, []);

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(nextSlide, 6000);
    return () => clearInterval(interval);
  }, [nextSlide, isPaused]);

  // Touch swipe support for smartphone users
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (diff > 45) {
      nextSlide();
    } else if (diff < -45) {
      prevSlide();
    }
    setTouchStartX(null);
  };

  // Quick 1-click cart addition for the 4-Bottle set
  const handleQuickAdd4Pack = (e: React.MouseEvent) => {
    e.preventDefault();
    const fourPack = fallbackProducts.find(
      (p) => p.name.includes('4-Bottle') || p.name.includes('4 bottles')
    );
    if (fourPack) {
      addToCart(fourPack, 1);
      showToast('Added Brother BT5000 4-Bottle Ink Set to Cart!', 'success');
    }
  };

  return (
    <div
      className="relative w-full overflow-hidden bg-slate-950 text-white"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Slides Container */}
      <div
        className="flex transition-transform duration-700 ease-out"
        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
      >
        {SLIDES.map((slide) => (
          <div
            key={slide.id}
            className={`w-full shrink-0 min-h-[175px] sm:min-h-[240px] md:min-h-[340px] lg:min-h-[380px] bg-gradient-to-r ${slide.bgGradient} flex items-center relative py-3 px-3 sm:py-6 sm:px-6 md:py-8 md:px-10`}
          >
            <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-3 sm:gap-6 md:grid md:grid-cols-12">
              {/* Left Content */}
              <div className="flex-1 md:col-span-7 space-y-1 sm:space-y-2 md:space-y-3 z-10 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className={`text-[9px] sm:text-xs font-black uppercase tracking-wider px-2 py-0.5 sm:px-2.5 sm:py-1 rounded text-white ${slide.badgeColor} shadow-xs flex items-center gap-1 shrink-0`}
                  >
                    <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 animate-float" />
                    {slide.badge}
                  </span>
                  <span className="text-[10px] sm:text-xs font-bold text-amber-300 hidden sm:inline-flex items-center gap-1">
                    <Zap className="w-3 h-3 fill-current" />
                    {slide.accentText}
                  </span>
                </div>

                <h1 className="text-sm sm:text-2xl md:text-3xl lg:text-4xl font-black tracking-tight leading-tight text-white line-clamp-2 drop-shadow-sm">
                  {slide.title}
                </h1>

                <p className="text-xs sm:text-sm text-slate-200 line-clamp-1 sm:line-clamp-2 md:line-clamp-3 leading-relaxed hidden sm:block">
                  {slide.subtitle}
                </p>

                {/* Price Display */}
                {slide.priceTag && (
                  <div className="flex items-baseline gap-2 pt-0.5">
                    <span className="text-base sm:text-2xl md:text-3xl font-black text-amber-300 font-mono">
                      {slide.priceTag}
                    </span>
                    {slide.mrpTag && (
                      <span className="text-[11px] sm:text-sm text-slate-400 line-through font-mono">
                        MRP {slide.mrpTag}
                      </span>
                    )}
                    <span className="text-[9px] sm:text-xs font-bold bg-emerald-500 text-slate-950 px-1.5 py-0.5 rounded hidden sm:inline-block">
                      Fast Dispatch
                    </span>
                  </div>
                )}

                {/* Feature Pills (tablet/desktop) */}
                <div className="hidden md:flex items-center gap-4 text-[11px] font-semibold text-slate-300 pt-0.5">
                  <div className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{slide.featureBadge}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-blue-400" />
                    <span>Free Shipping &gt; ₹499</span>
                  </div>
                </div>

                {/* CTA Buttons */}
                <div className="pt-1 sm:pt-2 flex items-center gap-2 flex-wrap">
                  <Link
                    href={slide.ctaLink}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-lg bg-white text-slate-950 hover:bg-amber-400 font-black text-[11px] sm:text-xs md:text-sm shadow-md transition-all active:scale-95 cursor-pointer shrink-0"
                  >
                    <span>{slide.ctaText}</span>
                    <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
                  </Link>

                  {/* 1-Click Buy button specifically for Brother 4-Pack */}
                  {slide.id === 1 && (
                    <button
                      onClick={handleQuickAdd4Pack}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-lg bg-[#2874f0] hover:bg-[#1264e8] active:bg-[#0c53c4] text-white font-black text-[11px] sm:text-xs md:text-sm shadow-md transition-all cursor-pointer shrink-0"
                    >
                      <ShoppingCart className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span className="hidden sm:inline">Add to Cart</span>
                      <span className="sm:hidden">Add</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Right Hero Image Card */}
              <div className="shrink-0 md:col-span-5 flex justify-center md:justify-end">
                <div className="relative w-24 h-24 sm:w-40 sm:h-40 md:w-60 md:h-60 lg:w-72 lg:h-72 rounded-xl sm:rounded-2xl overflow-hidden bg-white/10 backdrop-blur-md p-1.5 sm:p-3 border border-white/20 shadow-xl flex items-center justify-center group">
                  <img
                    src={slide.image}
                    alt={slide.title}
                    className="w-full h-full object-contain rounded-lg sm:rounded-xl drop-shadow-xl group-hover:scale-105 transition-transform duration-300"
                    loading="eager"
                  />
                  <div className="absolute bottom-1 left-1 right-1 bg-black/80 backdrop-blur-md text-[7px] sm:text-[9px] text-center font-bold text-amber-300 py-0.5 rounded border border-white/10 truncate">
                    {slide.cardBadge}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Prev/Next Buttons (hidden on phone, visible on tablet+) */}
      <button
        onClick={prevSlide}
        aria-label="Previous slide"
        className="hidden sm:flex absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/80 hover:bg-white text-slate-900 items-center justify-center shadow-lg transition-transform active:scale-90 z-20 cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
      </button>

      <button
        onClick={nextSlide}
        aria-label="Next slide"
        className="hidden sm:flex absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/80 hover:bg-white text-slate-900 items-center justify-center shadow-lg transition-transform active:scale-90 z-20 cursor-pointer"
      >
        <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-1.5 sm:bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20">
        {SLIDES.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            aria-label={`Go to slide ${index + 1}`}
            className={`h-1.5 sm:h-2 rounded-full transition-all cursor-pointer ${
              currentSlide === index ? 'w-4 sm:w-6 bg-white' : 'w-1.5 sm:w-2 bg-white/40 hover:bg-white/70'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
