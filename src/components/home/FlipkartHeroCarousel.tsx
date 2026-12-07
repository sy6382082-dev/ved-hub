'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Sparkles, ShieldCheck, Truck, Zap, ShoppingCart } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/components/ui/Toast';
import { formatPrice } from '@/lib/utils';
import type { Product } from '@/types';

interface Slide {
  id: string;
  badge: string;
  badgeColor: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  bgGradient: string;
  image?: string;
  accentText: string;
  priceTag?: string;
  mrpTag?: string;
  product?: Product;
  cardBadge: string;
  featureBadge: string;
}

const GRADIENTS = [
  'from-[#00225e] via-[#0047BA] to-slate-950',
  'from-[#0d1f3c] via-[#102a54] to-slate-950',
  'from-purple-950 via-slate-900 to-indigo-950',
  'from-emerald-950 via-slate-900 to-teal-950',
];

const BADGE_COLORS = ['bg-[#0047BA]', 'bg-rose-600', 'bg-purple-600', 'bg-emerald-600'];

interface FlipkartHeroCarouselProps {
  activeTab?: string;
  products: Product[];
}

export function FlipkartHeroCarousel({ activeTab, products }: FlipkartHeroCarouselProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const slides: Slide[] = useMemo(() => {
    if (!products || products.length === 0) {
      return [
        {
          id: 'welcome',
          badge: 'VED-HUB OFFICIAL STORE',
          badgeColor: 'bg-[#0047BA]',
          title: 'Welcome to VED-HUB',
          subtitle:
            'Our catalog is being refreshed with brand-new products. Add items from the Admin Console to display them live here.',
          ctaText: 'Browse Store',
          ctaLink: '/search',
          bgGradient: GRADIENTS[0],
          accentText: 'Genuine Quality • Pan-India Delivery',
          cardBadge: 'VED-HUB Store',
          featureBadge: '100% Authentic Products',
        },
      ];
    }

    const prioritized = [...products].sort((a, b) => {
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return (b.discount || 0) - (a.discount || 0);
    });

    return prioritized.slice(0, 4).map((p, idx) => ({
      id: p.id,
      badge: p.badge || (p.discount > 0 ? `SAVE ${p.discount}% TODAY` : 'NEW ARRIVAL'),
      badgeColor: BADGE_COLORS[idx % BADGE_COLORS.length],
      title: p.name,
      subtitle:
        p.description ||
        `Genuine ${p.name} delivered across India with verified quality and easy 7-day returns.`,
      ctaText: 'View Product',
      ctaLink: `/product/${p.slug || p.id}`,
      bgGradient: GRADIENTS[idx % GRADIENTS.length],
      image: p.images?.[0] || '/images/brother-ink-products.jpg',
      accentText:
        p.discount > 0
          ? `Save ${formatPrice(Math.max(0, p.originalPrice - p.price))} (${p.discount}% Off) • ${p.price >= 499 ? 'Free Delivery' : 'Fast Dispatch'}`
          : p.price >= 499
          ? 'Free Express Delivery Across India'
          : 'Fast Pan-India Dispatch',
      priceTag: formatPrice(p.price),
      mrpTag: p.originalPrice > p.price ? formatPrice(p.originalPrice) : undefined,
      product: p,
      cardBadge: p.badge || 'Featured Product',
      featureBadge: '100% Genuine Quality',
    }));
  }, [products]);

  useEffect(() => {
    setCurrentSlide(0);
  }, [activeTab, slides.length]);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const interval = setInterval(nextSlide, 6000);
    return () => clearInterval(interval);
  }, [nextSlide, isPaused, slides.length]);

  // Touch swipe support for smartphone users
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null || slides.length <= 1) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (diff > 45) {
      nextSlide();
    } else if (diff < -45) {
      prevSlide();
    }
    setTouchStartX(null);
  };

  const handleQuickAdd = (e: React.MouseEvent, product?: Product) => {
    e.preventDefault();
    if (!product) return;
    addToCart(product, 1);
    showToast(`Added ${product.name} to Cart!`, 'success');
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
        {slides.map((slide) => (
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

                  {slide.product && (
                    <button
                      onClick={(e) => handleQuickAdd(e, slide.product)}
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
              {slide.image && (
                <div className="shrink-0 md:col-span-5 flex justify-center md:justify-end">
                  <div className="relative w-28 h-28 sm:w-40 sm:h-40 md:w-60 md:h-60 lg:w-72 lg:h-72 rounded-xl sm:rounded-2xl overflow-hidden bg-white p-1.5 sm:p-3 border border-white/20 shadow-xl flex items-center justify-center group">
                    <img
                      src={slide.image}
                      alt={slide.title}
                      className="w-full h-full object-contain rounded-lg sm:rounded-xl group-hover:scale-105 transition-transform duration-300"
                      loading="eager"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (!img.dataset.fallbackApplied) {
                          img.dataset.fallbackApplied = '1';
                          img.src = '/images/brother-ink-products.jpg';
                        }
                      }}
                    />
                    <div className="hidden sm:block absolute bottom-1.5 left-1.5 right-1.5 bg-black/80 backdrop-blur-md text-[9px] text-center font-bold text-amber-300 py-0.5 px-1 rounded border border-white/10 truncate">
                      {slide.cardBadge}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Prev/Next Buttons (hidden on phone, visible on tablet+) */}
      {slides.length > 1 && (
        <>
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
            {slides.map((_, index) => (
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
        </>
      )}
    </div>
  );
}
