'use client';

import React, { useState, useMemo, useRef } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  RotateCcw,
  Headphones,
} from 'lucide-react';
import { FlipkartCategoryStrip } from './FlipkartCategoryStrip';
import { FlipkartHeroCarousel } from './FlipkartHeroCarousel';
import { FlipkartDealsStrip } from './FlipkartDealsStrip';
import { BrotherBrandAdBanner } from './BrotherBrandAdBanner';
import { FlipkartInterestingFinds } from './FlipkartInterestingFinds';
import { ProductCard } from '@/components/ui/ProductCard';
import { FAQSection } from './FAQSection';
import { ContactForm } from '@/components/forms/ContactForm';
import type { Product } from '@/types';

interface FlipkartHomePageClientProps {
  initialProducts: Product[];
}

export function FlipkartHomePageClient({ initialProducts }: FlipkartHomePageClientProps) {
  const [activeTab, setActiveTab] = useState('all');
  const catalogRef = useRef<HTMLElement>(null);

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    if (tabId !== 'all') {
      setTimeout(() => {
        catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  };

  // Filter products based on selected Category tab
  const filteredProducts = useMemo(() => {
    switch (activeTab) {
      case 'printer-ink':
        return initialProducts.filter(
          (p) =>
            p.category === 'printer-ink' ||
            p.name.toLowerCase().includes('ink') ||
            p.name.toLowerCase().includes('brother') ||
            p.name.toLowerCase().includes('bottle')
        );
      case 'bracelets':
        return initialProducts.filter(
          (p) =>
            p.category === 'bracelets' ||
            p.name.toLowerCase().includes('bracelet') ||
            p.name.toLowerCase().includes('bangle')
        );
      case 'hand-accessories':
        return initialProducts.filter(
          (p) =>
            p.category === 'hand-accessories' ||
            p.name.toLowerCase().includes('glove') ||
            p.name.toLowerCase().includes('henna') ||
            p.name.toLowerCase().includes('nail') ||
            p.name.toLowerCase().includes('ring')
        );
      case 'bundles':
        return initialProducts.filter(
          (p) =>
            p.isBundle ||
            p.name.toLowerCase().includes('pack') ||
            p.name.toLowerCase().includes('set') ||
            p.name.toLowerCase().includes('bundle')
        );
      case 'deals':
        return initialProducts.filter(
          (p) => p.discount >= 30 || p.isBundle || p.badge === 'Sale'
        );
      case 'bestsellers':
        return initialProducts.filter(
          (p) => p.badge === 'Best Seller' || p.badge === 'Trending' || p.rating >= 4.4
        );
      case 'budget':
        // Under ₹499 (includes all BT5000 Cyan, Magenta, Yellow bottles at 499 & Epson at 349/399)
        return initialProducts.filter((p) => p.price <= 499);
      default:
        // 'For You': Show all, with Brother 4-Bottle Set at the very front
        return [...initialProducts].sort((a, b) => {
          if (a.id.includes('brother') || a.slug?.includes('brother')) return -1;
          if (b.id.includes('brother') || b.slug?.includes('brother')) return 1;
          return 0;
        });
    }
  }, [activeTab, initialProducts]);

  const tabTitle = useMemo(() => {
    switch (activeTab) {
      case 'printer-ink':
        return 'Brother OEM & High-Yield Printer Inks';
      case 'bracelets':
        return 'Handcrafted Bangles & Artisan Bracelets';
      case 'hand-accessories':
        return 'Hand Accessories, Henna & Care Kits';
      case 'bundles':
        return 'Brother 4-Bottle Complete Sets & Multi-Packs';
      case 'deals':
        return 'Top Deals • Min. 30% - 48% Off OEM Inks';
      case 'bestsellers':
        return 'Best Selling Items on VED-HUB';
      case 'budget':
        return 'Budget Corner • Genuine Inks Under ₹499';
      default:
        return 'Featured Collection • Brother OEM Inks & Essentials';
    }
  }, [activeTab]);

  return (
    <div className="flex flex-col w-full bg-slate-50 min-h-screen">
      {/* 1. Flipkart-style Top Category Tab Strip */}
      <FlipkartCategoryStrip activeTab={activeTab} onSelectTab={handleSelectTab} />

      {/* 2. Hero Promotional Carousel featuring Brother 4-Bottle Ink Set */}
      <FlipkartHeroCarousel activeTab={activeTab} />

      {/* 3. Top Deals of the Day Carousel Strip */}
      <FlipkartDealsStrip />

      {/* 4. Flipkart "Interesting Finds" Festive Section */}
      <FlipkartInterestingFinds products={initialProducts} />

      {/* 4.5 Official Brother Brand Advertisement Banner */}
      <BrotherBrandAdBanner />

      {/* 5. Main Catalog Grid (Responsive to Active Tab) */}
      <section ref={catalogRef} className="py-8 sm:py-12 bg-white border-b border-slate-200 scroll-mt-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-3 pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#2874f0] bg-blue-50 px-2 py-0.5 rounded">
                  VED-HUB Assured
                </span>
                <span className="text-xs text-slate-400 font-semibold">
                  ({filteredProducts.length} items available)
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                {tabTitle}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              {activeTab !== 'all' && (
                <button
                  onClick={() => setActiveTab('all')}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800 underline cursor-pointer"
                >
                  Show All Items
                </button>
              )}
              <Link
                href="/search"
                className="text-xs sm:text-sm font-bold text-[#2874f0] hover:underline inline-flex items-center gap-1"
              >
                <span>Explore Full Store</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-sm">
              No products found in this category. Try selecting &ldquo;For You&rdquo; tab.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. VED-HUB Value & Trust Badges */}
      <section className="py-6 sm:py-8 bg-slate-100 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2874f0] flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">Free Express Delivery</div>
                <div className="text-[10px] text-slate-500">On all prepaid orders over ₹499</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">100% Authentic OEM</div>
                <div className="text-[10px] text-slate-500">Brother authorized genuine inks</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <RotateCcw className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">7-Day Easy Returns</div>
                <div className="text-[10px] text-slate-500">Doorstep pickup &amp; instant refunds</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                <Headphones className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">Dedicated Support</div>
                <div className="text-[10px] text-slate-500">Call &amp; WhatsApp help assistance</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Frequently Asked Questions (Comprehensive Store Policies & Genuine Assurances) */}
      <FAQSection />

      {/* 8. Direct Customer Care Inquiry Form */}
      <ContactForm />
    </div>
  );
}
