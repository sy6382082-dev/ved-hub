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
  categories?: Array<{ slug: string; name: string }>;
}

export function FlipkartHomePageClient({
  initialProducts,
  categories = [],
}: FlipkartHomePageClientProps) {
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

  // Filter products based on selected Category or smart tab
  const filteredProducts = useMemo(() => {
    switch (activeTab) {
      case 'all':
        return initialProducts;
      case 'deals':
        return initialProducts.filter(
          (p) => p.discount >= 20 || p.isBundle || p.badge === 'Sale'
        );
      case 'bestsellers':
        return initialProducts.filter(
          (p) => p.badge === 'Best Seller' || p.badge === 'Trending' || p.featured || p.rating >= 4.4
        );
      case 'budget':
        return initialProducts.filter((p) => p.price <= 499);
      default:
        return initialProducts.filter(
          (p) => p.category?.toLowerCase() === activeTab.toLowerCase()
        );
    }
  }, [activeTab, initialProducts]);

  const tabTitle = useMemo(() => {
    switch (activeTab) {
      case 'deals':
        return 'Top Deals & Special Discounts';
      case 'bestsellers':
        return 'Best Selling Items on VED-HUB';
      case 'budget':
        return 'Budget Corner • Items Under ₹499';
      case 'all':
        return 'Featured Storefront Collection';
      default: {
        const match = categories.find((c) => c.slug === activeTab);
        return match ? match.name : activeTab.replace(/-/g, ' ');
      }
    }
  }, [activeTab, categories]);

  const hasBrotherProduct = useMemo(
    () =>
      initialProducts.some(
        (p) => p.slug?.toLowerCase().includes('brother') || p.name.toLowerCase().includes('brother')
      ),
    [initialProducts]
  );

  return (
    <div className="flex flex-col w-full bg-slate-50 min-h-screen">
      {/* 1. Flipkart-style Top Category Tab Strip */}
      <FlipkartCategoryStrip
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        categories={categories}
      />

      {/* 2. Hero Promotional Carousel driven by live DB products */}
      <FlipkartHeroCarousel activeTab={activeTab} products={initialProducts} />

      {/* 3. Top Deals of the Day Carousel Strip */}
      <FlipkartDealsStrip products={initialProducts} />

      {/* 4. Flipkart "Interesting Finds" Festive Section */}
      <FlipkartInterestingFinds products={initialProducts} />

      {/* 4.5 Official Brother Brand Advertisement Banner (shown only when Brother product is active) */}
      {hasBrotherProduct && <BrotherBrandAdBanner />}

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
