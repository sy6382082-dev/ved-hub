'use client';

import React, { Suspense, useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  SlidersHorizontal,
  ChevronRight,
  ChevronDown,
  X,
  Star,
  Package,
  RotateCcw,
  Loader2,
  Check,
} from 'lucide-react';
import { categories } from '@/data/categories';
import { ProductCard } from '@/components/ui/ProductCard';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatPrice } from '@/lib/utils';
import type { Product } from '@/types';

type SortOption = 'relevance' | 'popularity' | 'price-asc' | 'price-desc' | 'rating' | 'newest';

function SearchResultsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramQ = searchParams.get('q') || '';
  const paramCat = searchParams.get('category') || 'all';

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState<string>(paramCat);
  const [priceRange, setPriceRange] = useState<string>('all');
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(5000);
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [minDiscount, setMinDiscount] = useState<number>(0);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>('relevance');
  const [mobileFilterOpen, setMobileFilterOpen] = useState<boolean>(false);

  // Sync category param if url changes
  useEffect(() => {
    if (paramCat && paramCat !== 'all') {
      setSelectedCategory(paramCat);
    }
  }, [paramCat]);

  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch results based on active filters
  const fetchResults = useCallback(async () => {
    setLoading(true);
    try {
      const sortMap: Record<SortOption, { sort: string; order: string }> = {
        relevance: { sort: 'createdAt', order: 'desc' },
        popularity: { sort: 'reviewCount', order: 'desc' },
        'price-asc': { sort: 'price', order: 'asc' },
        'price-desc': { sort: 'price', order: 'desc' },
        rating: { sort: 'rating', order: 'desc' },
        newest: { sort: 'createdAt', order: 'desc' },
      };
      const { sort, order } = sortMap[sortBy] ?? { sort: 'createdAt', order: 'desc' };

      const params = new URLSearchParams({
        sort,
        order,
      });

      if (paramQ.trim()) params.set('q', paramQ.trim());
      if (selectedCategory !== 'all') params.set('category', selectedCategory);
      if (minPrice > 0) params.set('minPrice', String(minPrice));
      if (maxPrice < 5000) params.set('maxPrice', String(maxPrice));
      if (inStockOnly) params.set('inStock', 'true');
      if (minRating > 0) params.set('minRating', String(minRating));
      if (minDiscount > 0) params.set('minDiscount', String(minDiscount));
      if (selectedBrand !== 'all') params.set('brand', selectedBrand);

      const res = await fetch(`/api/products?${params.toString()}`);
      const data = (await res.json()) as { products?: Product[] };
      setResults(data.products ?? []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [
    paramQ,
    selectedCategory,
    minPrice,
    maxPrice,
    inStockOnly,
    minRating,
    minDiscount,
    selectedBrand,
    sortBy,
  ]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  // Handle price range quick selections
  const handlePriceRangeSelect = (rangeKey: string) => {
    setPriceRange(rangeKey);
    switch (rangeKey) {
      case 'under-500':
        setMinPrice(0);
        setMaxPrice(499);
        break;
      case '500-1000':
        setMinPrice(500);
        setMaxPrice(1000);
        break;
      case '1000-2000':
        setMinPrice(1000);
        setMaxPrice(2000);
        break;
      case 'above-2000':
        setMinPrice(2000);
        setMaxPrice(5000);
        break;
      default:
        setMinPrice(0);
        setMaxPrice(5000);
        break;
    }
  };

  // Reset all filters
  const resetFilters = () => {
    setSelectedCategory('all');
    setPriceRange('all');
    setMinPrice(0);
    setMaxPrice(5000);
    setSelectedBrand('all');
    setMinRating(0);
    setMinDiscount(0);
    setInStockOnly(false);
    setSortBy('relevance');
  };

  // Count active filters
  const hasActiveFilters = useMemo(() => {
    return (
      selectedCategory !== 'all' ||
      priceRange !== 'all' ||
      minPrice > 0 ||
      maxPrice < 5000 ||
      selectedBrand !== 'all' ||
      minRating > 0 ||
      minDiscount > 0 ||
      inStockOnly
    );
  }, [selectedCategory, priceRange, minPrice, maxPrice, selectedBrand, minRating, minDiscount, inStockOnly]);

  const selectedCategoryObj = categories.find((c) => c.slug === selectedCategory);

  return (
    <div className="min-h-screen bg-[#f1f2f4] py-4 sm:py-6">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 space-y-4">
        {/* Flipkart Breadcrumb Strip */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 px-1">
          <Link href="/" className="hover:text-[#2874f0] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          {paramQ ? (
            <>
              <span className="text-slate-500">Search</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="font-semibold text-slate-900 truncate">
                &ldquo;{paramQ}&rdquo;
              </span>
            </>
          ) : (
            <span className="font-semibold text-slate-900">All Products</span>
          )}
        </nav>

        {/* Mobile Filter & Sort Toggle Bar */}
        <div className="lg:hidden flex items-center justify-between bg-white p-3 rounded-lg border border-slate-200 shadow-xs">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            className="flex items-center gap-2 text-xs font-bold text-[#2874f0]"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>{mobileFilterOpen ? 'Hide Filters' : 'Filters'}</span>
            {hasActiveFilters && (
              <span className="w-2 h-2 rounded-full bg-[#2874f0]" />
            )}
          </button>
          <span className="text-xs text-slate-500">
            {results.length} {results.length === 1 ? 'Product' : 'Products'}
          </span>
        </div>

        {/* Main Flipkart-Style 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* ======================================================== */}
          {/* FLIPKART-STYLE LEFT FILTERS SIDEBAR                      */}
          {/* ======================================================== */}
          <aside
            aria-label="Product Filters"
            className={`${
              mobileFilterOpen ? 'block' : 'hidden'
            } lg:block lg:col-span-3 bg-white rounded-lg border border-slate-200 shadow-xs divide-y divide-slate-100 lg:sticky lg:top-20 z-10`}
          >
            {/* Header: Filters + CLEAR ALL */}
            <div className="flex items-center justify-between p-4">
              <h2 className="font-bold text-base text-slate-900">Filters</h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-bold uppercase tracking-wider text-[#2874f0] hover:text-blue-800 transition-colors cursor-pointer"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* Active Filter Pills (Flipkart Style) */}
            {hasActiveFilters && (
              <div className="p-3 bg-slate-50/70 flex flex-wrap gap-1.5">
                {selectedCategory !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('all')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white border border-slate-200 text-xs text-slate-800 shadow-2xs hover:bg-slate-100"
                  >
                    <span>{selectedCategoryObj?.name || selectedCategory}</span>
                    <X className="w-3 h-3 text-slate-400" />
                  </button>
                )}

                {priceRange !== 'all' && (
                  <button
                    type="button"
                    onClick={() => handlePriceRangeSelect('all')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white border border-slate-200 text-xs text-slate-800 shadow-2xs hover:bg-slate-100"
                  >
                    <span>
                      {priceRange === 'under-500' && 'Under ₹500'}
                      {priceRange === '500-1000' && '₹500 - ₹1,000'}
                      {priceRange === '1000-2000' && '₹1,000 - ₹2,000'}
                      {priceRange === 'above-2000' && 'Above ₹2,000'}
                    </span>
                    <X className="w-3 h-3 text-slate-400" />
                  </button>
                )}

                {selectedBrand !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedBrand('all')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white border border-slate-200 text-xs text-slate-800 shadow-2xs hover:bg-slate-100"
                  >
                    <span>Brand: {selectedBrand}</span>
                    <X className="w-3 h-3 text-slate-400" />
                  </button>
                )}

                {minRating > 0 && (
                  <button
                    type="button"
                    onClick={() => setMinRating(0)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white border border-slate-200 text-xs text-slate-800 shadow-2xs hover:bg-slate-100"
                  >
                    <span>{minRating}★ &amp; above</span>
                    <X className="w-3 h-3 text-slate-400" />
                  </button>
                )}

                {minDiscount > 0 && (
                  <button
                    type="button"
                    onClick={() => setMinDiscount(0)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white border border-slate-200 text-xs text-slate-800 shadow-2xs hover:bg-slate-100"
                  >
                    <span>{minDiscount}% or more</span>
                    <X className="w-3 h-3 text-slate-400" />
                  </button>
                )}

                {inStockOnly && (
                  <button
                    type="button"
                    onClick={() => setInStockOnly(false)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white border border-slate-200 text-xs text-slate-800 shadow-2xs hover:bg-slate-100"
                  >
                    <span>In-Stock Only</span>
                    <X className="w-3 h-3 text-slate-400" />
                  </button>
                )}
              </div>
            )}

            {/* Section 1: CATEGORIES */}
            <div className="p-4 space-y-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-900 block">
                Categories
              </span>
              <div className="space-y-1 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={`w-full text-left py-1 px-2 rounded-md transition-colors flex items-center justify-between ${
                    selectedCategory === 'all'
                      ? 'font-bold text-[#2874f0] bg-blue-50/60'
                      : 'text-slate-700 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span>All Categories</span>
                  {selectedCategory === 'all' && <Check className="w-3.5 h-3.5 text-[#2874f0]" />}
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={`w-full text-left py-1 px-2 rounded-md transition-colors flex items-center justify-between ${
                      selectedCategory === cat.slug
                        ? 'font-bold text-[#2874f0] bg-blue-50/60'
                        : 'text-slate-700 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <span>{cat.name}</span>
                    {selectedCategory === cat.slug && (
                      <Check className="w-3.5 h-3.5 text-[#2874f0]" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Section 2: PRICE */}
            <div className="p-4 space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-900 block">
                Price
              </span>

              {/* Price Range Radios */}
              <div className="space-y-2 text-xs">
                {[
                  { id: 'all', label: 'All Prices' },
                  { id: 'under-500', label: 'Under ₹500' },
                  { id: '500-1000', label: '₹500 - ₹1,000' },
                  { id: '1000-2000', label: '₹1,000 - ₹2,000' },
                  { id: 'above-2000', label: 'Above ₹2,000' },
                ].map((tier) => (
                  <label
                    key={tier.id}
                    className="flex items-center gap-2.5 cursor-pointer text-slate-700 hover:text-slate-900 select-none"
                  >
                    <input
                      type="radio"
                      name="priceRangeRadio"
                      checked={priceRange === tier.id}
                      onChange={() => handlePriceRangeSelect(tier.id)}
                      className="w-3.5 h-3.5 text-[#2874f0] accent-[#2874f0] cursor-pointer"
                    />
                    <span className={priceRange === tier.id ? 'font-semibold text-slate-900' : ''}>
                      {tier.label}
                    </span>
                  </label>
                ))}
              </div>

              {/* Custom Max Price Slider */}
              <div className="pt-2 border-t border-slate-100 space-y-1.5">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-slate-500">Max Price:</span>
                  <span className="font-bold text-slate-900">{formatPrice(maxPrice)}</span>
                </div>
                <input
                  type="range"
                  min={300}
                  max={5000}
                  step={100}
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(Number(e.target.value));
                    setPriceRange('custom');
                  }}
                  className="w-full accent-[#2874f0] cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>₹300</span>
                  <span>₹5,000</span>
                </div>
              </div>
            </div>

            {/* Section 3: BRAND */}
            <div className="p-4 space-y-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-900 block">
                Brand
              </span>
              <div className="space-y-2 text-xs">
                {[
                  { id: 'all', label: 'All Brands' },
                  { id: 'Brother', label: 'Brother (OEM Inks)' },
                  { id: 'Silver', label: 'Silver Craft' },
                  { id: 'Bridal', label: 'Bridal Studio' },
                ].map((b) => (
                  <label
                    key={b.id}
                    className="flex items-center gap-2.5 cursor-pointer text-slate-700 hover:text-slate-900 select-none"
                  >
                    <input
                      type="radio"
                      name="brandRadio"
                      checked={selectedBrand === b.id}
                      onChange={() => setSelectedBrand(b.id)}
                      className="w-3.5 h-3.5 text-[#2874f0] accent-[#2874f0] cursor-pointer"
                    />
                    <span className={selectedBrand === b.id ? 'font-semibold text-slate-900' : ''}>
                      {b.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Section 4: CUSTOMER RATINGS (Flipkart green badge style) */}
            <div className="p-4 space-y-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-900 block">
                Customer Ratings
              </span>
              <div className="space-y-2 text-xs">
                {[
                  { rating: 4, label: '4★ & above' },
                  { rating: 3, label: '3★ & above' },
                ].map((r) => (
                  <label
                    key={r.rating}
                    className="flex items-center gap-2.5 cursor-pointer text-slate-700 hover:text-slate-900 select-none"
                  >
                    <input
                      type="radio"
                      name="ratingRadio"
                      checked={minRating === r.rating}
                      onChange={() => setMinRating(minRating === r.rating ? 0 : r.rating)}
                      className="w-3.5 h-3.5 text-[#2874f0] accent-[#2874f0] cursor-pointer"
                    />
                    <span className="inline-flex items-center gap-1 font-medium">
                      <span className="inline-flex items-center gap-0.5 bg-emerald-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                        {r.rating} <Star className="w-2.5 h-2.5 fill-current" />
                      </span>
                      <span>&amp; above</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Section 5: DISCOUNT */}
            <div className="p-4 space-y-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-900 block">
                Discount
              </span>
              <div className="space-y-2 text-xs">
                {[
                  { val: 40, label: '40% or more' },
                  { val: 30, label: '30% or more' },
                  { val: 20, label: '20% or more' },
                  { val: 10, label: '10% or more' },
                ].map((d) => (
                  <label
                    key={d.val}
                    className="flex items-center gap-2.5 cursor-pointer text-slate-700 hover:text-slate-900 select-none"
                  >
                    <input
                      type="radio"
                      name="discountRadio"
                      checked={minDiscount === d.val}
                      onChange={() => setMinDiscount(minDiscount === d.val ? 0 : d.val)}
                      className="w-3.5 h-3.5 text-[#2874f0] accent-[#2874f0] cursor-pointer"
                    />
                    <span className={minDiscount === d.val ? 'font-semibold text-slate-900' : ''}>
                      {d.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Section 6: AVAILABILITY */}
            <div className="p-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-900 block mb-2.5">
                Availability
              </span>
              <label className="flex items-center gap-2.5 cursor-pointer text-xs text-slate-800 select-none">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="w-4 h-4 rounded text-[#2874f0] accent-[#2874f0] cursor-pointer"
                />
                <span className="font-medium">Exclude Out of Stock</span>
              </label>
            </div>
          </aside>

          {/* ======================================================== */}
          {/* FLIPKART-STYLE RIGHT PRODUCTS AREA                       */}
          {/* ======================================================== */}
          <main className="lg:col-span-9 space-y-3">
            {/* Top Flipkart Sort Bar */}
            <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-3 sm:px-4 sm:py-3.5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                {/* Result Title & Count */}
                <div className="text-xs text-slate-600">
                  {paramQ ? (
                    <span>
                      Showing results for{' '}
                      <strong className="text-slate-900">&ldquo;{paramQ}&rdquo;</strong>
                    </span>
                  ) : (
                    <span>
                      Showing all products in{' '}
                      <strong className="text-slate-900">
                        {selectedCategoryObj?.name || 'All Categories'}
                      </strong>
                    </span>
                  )}
                  <span className="text-slate-400 ml-2">
                    ({results.length} {results.length === 1 ? 'item' : 'items'})
                  </span>
                </div>

                {/* Flipkart Style Sort Tabs */}
                <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar pb-1 md:pb-0 text-xs">
                  <span className="font-bold text-slate-900 text-xs uppercase tracking-wider shrink-0 mr-1">
                    Sort By:
                  </span>
                  {[
                    { id: 'relevance', label: 'Relevance' },
                    { id: 'popularity', label: 'Popularity' },
                    { id: 'price-asc', label: 'Price -- Low to High' },
                    { id: 'price-desc', label: 'Price -- High to Low' },
                    { id: 'rating', label: 'Customer Rating' },
                    { id: 'newest', label: 'Newest First' },
                  ].map((tab) => {
                    const isActive = sortBy === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSortBy(tab.id as SortOption)}
                        className={`px-2.5 py-1.5 rounded-md whitespace-nowrap transition-all cursor-pointer ${
                          isActive
                            ? 'font-bold text-[#2874f0] border-b-2 border-[#2874f0] bg-blue-50/50'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Product Cards Grid */}
            {loading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Skeleton key={i} className="h-80 rounded-xl" />
                ))}
              </div>
            )}

            {!loading && results.length === 0 && (
              <div className="bg-white rounded-lg p-12 text-center border border-slate-200 shadow-xs space-y-4">
                <div className="w-14 h-14 rounded-full bg-slate-50 border border-slate-200 text-slate-400 mx-auto flex items-center justify-center">
                  <Package className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-base text-slate-900">
                    No products found
                  </h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    We couldn&apos;t find any products matching your current filters. Try relaxing or resetting your filters.
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={resetFilters}
                  className="bg-[#2874f0] hover:bg-blue-700 text-white font-bold text-xs px-4 py-2"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                  Reset All Filters
                </Button>
              </div>
            )}

            {!loading && results.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {results.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f1f2f4] py-16 flex items-center justify-center">
          <div className="flex items-center gap-2 text-xs text-slate-600 bg-white px-4 py-2.5 rounded-lg border border-slate-200 shadow-xs">
            <Loader2 className="w-4 h-4 animate-spin text-[#2874f0]" />
            <span>Loading catalog...</span>
          </div>
        </div>
      }
    >
      <SearchResultsContent />
    </Suspense>
  );
}
