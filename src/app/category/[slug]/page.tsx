'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { use } from 'react';
import { notFound } from 'next/navigation';
import {
  ChevronRight,
  SlidersHorizontal,
  X,
  Star,
  Package,
  RotateCcw,
  Loader2,
  Check,
} from 'lucide-react';
import { categories } from '@/data/categories';
import { products as fallbackProducts } from '@/data/products';
import { formatPrice } from '@/lib/utils';
import { ProductCard } from '@/components/ui/ProductCard';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import type { Product } from '@/types';

type SortOption = 'featured' | 'popularity' | 'price-asc' | 'price-desc' | 'rating' | 'newest';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function CategoryPage({ params }: PageProps) {
  const unwrappedParams = use(params);
  const rawSlug = unwrappedParams.slug;
  const slug = rawSlug === 'brother-printer-ink' ? 'printer-ink' : rawSlug;

  const staticCategory = categories.find((c) => c.slug === slug || c.slug === rawSlug);
  const [dynamicCategory, setDynamicCategory] = useState<{ name: string; slug: string; description?: string } | null>(null);
  const [categoryChecked, setCategoryChecked] = useState<boolean>(Boolean(staticCategory));
  const currentCategory = staticCategory ?? dynamicCategory;

  // Filter & Sort state
  const [priceRange, setPriceRange] = useState<string>('all');
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(5000);
  const [minRating, setMinRating] = useState<number>(0);
  const [minDiscount, setMinDiscount] = useState<number>(0);
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [mobileFilterOpen, setMobileFilterOpen] = useState<boolean>(false);

  // Data state with immediate fallback population
  const [products, setProducts] = useState<Product[]>(() =>
    fallbackProducts.filter((p) => p.category?.toLowerCase() === slug?.toLowerCase())
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const sortMap: Record<SortOption, { sort: string; order: string }> = {
        featured: { sort: 'featured', order: 'desc' },
        popularity: { sort: 'reviewCount', order: 'desc' },
        'price-asc': { sort: 'price', order: 'asc' },
        'price-desc': { sort: 'price', order: 'desc' },
        rating: { sort: 'rating', order: 'desc' },
        newest: { sort: 'createdAt', order: 'desc' },
      };
      const { sort, order } = sortMap[sortBy] ?? { sort: 'createdAt', order: 'desc' };

      const queryParams = new URLSearchParams({
        category: slug,
        sort,
        order,
      });

      if (minPrice > 0) queryParams.set('minPrice', String(minPrice));
      if (maxPrice < 5000) queryParams.set('maxPrice', String(maxPrice));
      if (inStockOnly) queryParams.set('inStock', 'true');
      if (minRating > 0) queryParams.set('minRating', String(minRating));
      if (minDiscount > 0) queryParams.set('minDiscount', String(minDiscount));
      if (selectedBrand !== 'all') queryParams.set('brand', selectedBrand);

      const res = await fetch(`/api/products?${queryParams.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as { products: Product[] };
        if (data.products && data.products.length > 0) {
          setProducts(data.products);
          return;
        }
      }

      // Fallback filtering
      let fallbackList = fallbackProducts.filter(
        (p) => p.category?.toLowerCase() === slug.toLowerCase()
      );
      if (minPrice > 0) fallbackList = fallbackList.filter((p) => p.price >= minPrice);
      if (maxPrice < 5000) fallbackList = fallbackList.filter((p) => p.price <= maxPrice);
      if (inStockOnly) fallbackList = fallbackList.filter((p) => p.inStock);
      if (minRating > 0) fallbackList = fallbackList.filter((p) => (p.rating ?? 0) >= minRating);
      if (minDiscount > 0) fallbackList = fallbackList.filter((p) => (p.discount ?? 0) >= minDiscount);
      if (selectedBrand !== 'all') {
        fallbackList = fallbackList.filter((p) => p.name.toLowerCase().includes(selectedBrand.toLowerCase()));
      }

      if (sortBy === 'price-asc') fallbackList.sort((a, b) => a.price - b.price);
      else if (sortBy === 'price-desc') fallbackList.sort((a, b) => b.price - a.price);
      else if (sortBy === 'rating') fallbackList.sort((a, b) => b.rating - a.rating);

      setProducts(fallbackList);
    } catch {
      // Gracefully preserve filtered fallback
      let fallbackList = fallbackProducts.filter(
        (p) => p.category?.toLowerCase() === slug.toLowerCase()
      );
      if (maxPrice < 5000) fallbackList = fallbackList.filter((p) => p.price <= maxPrice);
      if (inStockOnly) fallbackList = fallbackList.filter((p) => p.inStock);
      setProducts(fallbackList);
    } finally {
      setLoading(false);
    }
  }, [slug, sortBy, minPrice, maxPrice, inStockOnly, minRating, minDiscount, selectedBrand]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    if (staticCategory) return;
    let active = true;
    fetch('/api/admin/categories')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { categories?: Array<{ name: string; slug: string; description?: string }> } | null) => {
        if (!active) return;
        const match = data?.categories?.find((c) => c.slug === slug || c.slug === rawSlug) ?? null;
        setDynamicCategory(match);
        setCategoryChecked(true);
      })
      .catch(() => {
        if (active) setCategoryChecked(true);
      });
    return () => {
      active = false;
    };
  }, [staticCategory, slug, rawSlug]);

  if (!categoryChecked) {
    return (
      <div className="min-h-screen bg-[#f1f2f4] py-8 px-4">
        <div className="max-w-[1440px] mx-auto">
          <Skeleton className="h-96 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  if (!currentCategory) {
    notFound();
  }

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

  const resetFilters = () => {
    setPriceRange('all');
    setMinPrice(0);
    setMaxPrice(5000);
    setMinRating(0);
    setMinDiscount(0);
    setSelectedBrand('all');
    setInStockOnly(false);
    setSortBy('featured');
  };

  const hasActiveFilters = useMemo(() => {
    return (
      priceRange !== 'all' ||
      minPrice > 0 ||
      maxPrice < 5000 ||
      selectedBrand !== 'all' ||
      minRating > 0 ||
      minDiscount > 0 ||
      inStockOnly
    );
  }, [priceRange, minPrice, maxPrice, selectedBrand, minRating, minDiscount, inStockOnly]);

  return (
    <div className="min-h-screen bg-[#f1f2f4] py-4 sm:py-6">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 space-y-4">
        {/* Flipkart Breadcrumb Strip */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 px-1">
          <Link href="/" className="hover:text-[#2874f0] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <Link href="/search" className="hover:text-[#2874f0] transition-colors">
            Categories
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-semibold text-slate-900">{currentCategory.name}</span>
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
            {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-[#2874f0]" />}
          </button>
          <span className="text-xs text-slate-500">
            {products.length} {products.length === 1 ? 'Product' : 'Products'}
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

            {/* Section 1: CATEGORIES HIERARCHY */}
            <div className="p-4 space-y-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-900 block">
                Categories
              </span>
              <div className="space-y-1 text-xs">
                <Link
                  href="/search"
                  className="block py-1 px-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
                >
                  &lt; All Categories
                </Link>
                <div className="py-1 px-2 rounded-md font-bold text-[#2874f0] bg-blue-50/60 flex items-center justify-between">
                  <span>{currentCategory.name}</span>
                  <Check className="w-3.5 h-3.5 text-[#2874f0]" />
                </div>
                {categories
                  .filter((c) => c.slug !== slug)
                  .map((c) => (
                    <Link
                      key={c.slug}
                      href={`/category/${c.slug}`}
                      className="block py-1 px-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
                    >
                      {c.name}
                    </Link>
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
                      name="catPriceRangeRadio"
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

            {/* Section 3: CUSTOMER RATINGS */}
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
                      name="catRatingRadio"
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

            {/* Section 4: DISCOUNT */}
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
                      name="catDiscountRadio"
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

            {/* Section 5: AVAILABILITY */}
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
                  <span>
                    Showing products in{' '}
                    <strong className="text-slate-900">{currentCategory.name}</strong>
                  </span>
                  <span className="text-slate-400 ml-2">
                    ({products.length} {products.length === 1 ? 'item' : 'items'})
                  </span>
                </div>

                {/* Flipkart Style Sort Tabs */}
                <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar pb-1 md:pb-0 text-xs">
                  <span className="font-bold text-slate-900 text-xs uppercase tracking-wider shrink-0 mr-1">
                    Sort By:
                  </span>
                  {[
                    { id: 'featured', label: 'Featured' },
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

            {/* Error view */}
            {error && (
              <div className="bg-white border border-slate-200 rounded-lg p-6 text-center text-xs text-red-600 space-y-3 shadow-xs">
                <p>{error}</p>
                <Button variant="outline" size="sm" onClick={fetchProducts}>
                  Try Again
                </Button>
              </div>
            )}

            {/* Product Cards Grid */}
            {loading && !error && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Skeleton key={i} className="h-80 rounded-xl" />
                ))}
              </div>
            )}

            {!loading && !error && products.length === 0 && (
              <div className="bg-white rounded-lg p-12 text-center border border-slate-200 shadow-xs space-y-4">
                <div className="w-14 h-14 rounded-full bg-slate-50 border border-slate-200 text-slate-400 mx-auto flex items-center justify-center">
                  <Package className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-base text-slate-900">
                    No products match your filters
                  </h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Try adjusting or resetting your filter criteria to see available products.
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

            {!loading && !error && products.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {products.map((product) => (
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
