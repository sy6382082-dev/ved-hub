'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Eye, Star, CheckCircle, Check, ArrowRight } from 'lucide-react';
import { Product } from '@/types';
import { formatPrice } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/components/ui/Toast';
import { QuickViewModal } from '@/components/modals/QuickViewModal';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, openCart } = useCart();
  const { showToast } = useToast();
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [isAddedAnim, setIsAddedAnim] = useState(false);
  const [showGoToCart, setShowGoToCart] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    setIsAddedAnim(true);
    setShowGoToCart(true);
    showToast(`Added ${product.name} to cart`, 'success');
    setTimeout(() => {
      setIsAddedAnim(false);
    }, 1200);
  };

  const handleGoToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openCart();
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setQuickViewOpen(true);
  };

  const isLowStock =
    product.stockCount !== undefined && product.stockCount < 10 && product.stockCount > 0;
  const inStock =
    product.inStock !== false &&
    (product.stockCount === undefined || product.stockCount > 0);

  // Derive realistic rating & review count for Flipkart style if not provided
  const rating = product.rating || 4.4;
  const reviewCount = product.reviewCount || 156;

  // Approximate brand name from product name or SKU
  const brandName = product.name.toLowerCase().includes('brother')
    ? 'Brother'
    : product.name.toLowerCase().includes('epson')
    ? 'Epson'
    : product.name.toLowerCase().includes('canon')
    ? 'Canon'
    : product.name.toLowerCase().includes('hp')
    ? 'HP'
    : 'VED-HUB';

  // Bank offer simulation (5% to 10% lower)
  const bankOfferPrice = Math.max(1, Math.round(product.price * 0.95));

  return (
    <>
      <div className="group relative flex flex-col h-full bg-white border border-slate-200 rounded-xl overflow-hidden product-card-motion hover:shadow-xl hover:border-blue-400">
        {/* Product Image Area */}
        <div className="relative aspect-square w-full bg-white overflow-hidden border-b border-slate-100">
          <Link
            href={`/product/${product.slug || product.id}`}
            className="absolute inset-0 flex items-center justify-center p-2 sm:p-3"
          >
            <img
              src={product.images?.[0] || '/images/brother-ink-products.jpg'}
              alt={product.name}
              className="w-full h-full object-contain object-center group-hover:scale-105 transition-transform duration-300"
              loading="eager"
              onError={(e) => {
                const img = e.currentTarget;
                if (!img.dataset.fallbackApplied) {
                  img.dataset.fallbackApplied = '1';
                  img.src = '/images/brother-ink-products.jpg';
                }
              }}
            />
          </Link>

          {/* Badges Overlay */}
          <div className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 flex flex-col gap-1 items-start pointer-events-none z-10 max-w-[85%]">
            {product.badge && (
              <span className="px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider rounded-md bg-blue-600 text-white shadow-xs truncate max-w-full">
                {product.badge}
              </span>
            )}
            {!inStock && (
              <span className="px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] uppercase font-bold bg-slate-900 text-white rounded-md shadow-xs">
                Out of Stock
              </span>
            )}
            {product.isBundle && (
              <span className="px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-bold bg-amber-500 text-slate-950 rounded-md shadow-xs">
                Value Pack
              </span>
            )}
          </div>

          {/* Quick View Button */}
          <button
            type="button"
            onClick={handleQuickView}
            aria-label="Quick view product"
            className="absolute bottom-1.5 right-1.5 sm:bottom-2 sm:right-2 p-1.5 sm:p-2 rounded-lg bg-white/95 text-slate-700 hover:text-[#2874f0] border border-slate-200 shadow-sm transition-opacity opacity-95 sm:opacity-0 sm:group-hover:opacity-100 backdrop-blur-xs z-10"
          >
            <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>

        {/* Product Details (Flipkart Design) */}
        <div className="p-2.5 sm:p-4 flex flex-col flex-1 justify-between gap-2 sm:gap-3 min-w-0">
          <div className="space-y-1 sm:space-y-1.5 min-w-0">
            {/* Rating pill + Review count */}
            <div className="flex items-center flex-wrap gap-1 sm:gap-2">
              <span className="inline-flex items-center gap-0.5 sm:gap-1 bg-[#388e3c] text-white text-[10px] sm:text-xs font-bold px-1.5 sm:px-2 py-0.5 rounded shadow-2xs">
                <span>{rating.toFixed(1)}</span>
                <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current" />
              </span>
              <span className="text-[10px] sm:text-xs font-medium text-slate-500">
                ({reviewCount.toLocaleString()})
              </span>
              {/* Flipkart Assured style badge */}
              <span className="ml-auto hidden sm:flex items-center gap-1 text-xs font-bold text-[#2874f0] bg-blue-50 px-2 py-0.5 rounded">
                <CheckCircle className="w-3.5 h-3.5 text-[#2874f0]" />
                <span>Assured</span>
              </span>
            </div>

            {/* Brand + Name */}
            <Link href={`/product/${product.slug || product.id}`} className="block group-hover:text-[#2874f0] transition-colors">
              <div className="text-xs sm:text-sm text-slate-800 line-clamp-2 leading-snug sm:leading-relaxed">
                <strong className="font-bold text-slate-900 mr-1">{brandName}</strong>
                <span>{product.name}</span>
              </div>
            </Link>

            {/* Stock status indicator */}
            {isLowStock && (
              <div className="text-xs font-bold text-amber-600">
                Only {product.stockCount} left in stock
              </div>
            )}
          </div>

          {/* Pricing & Offers */}
          <div className="pt-2.5 border-t border-slate-100 flex flex-col gap-2">
            <div>
              {/* Main Price Row */}
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="text-lg font-black text-slate-900">
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice > product.price && (
                  <>
                    <span className="text-xs text-slate-400 line-through">
                      {formatPrice(product.originalPrice)}
                    </span>
                    <span className="text-xs font-bold text-[#388e3c]">
                      {product.discount}% off
                    </span>
                  </>
                )}
              </div>

              {/* Savings & Special Price tag */}
              {product.originalPrice > product.price ? (
                <div className="text-xs font-semibold text-[#388e3c] mt-0.5 truncate">
                  Save {formatPrice(product.originalPrice - product.price)} today
                </div>
              ) : (
                <div className="text-xs font-semibold text-[#2874f0] mt-0.5 truncate">
                  100% Genuine Guaranteed
                </div>
              )}
            </div>

            {/* Delivery Info */}
            <div className="text-[10px] sm:text-xs font-medium text-slate-500 flex items-center justify-between flex-wrap gap-1">
              <span className="truncate">{product.price >= 499 ? 'Free Delivery' : '+₹49 delivery'}</span>
              <span className="text-emerald-700 font-semibold text-[10px] sm:text-xs bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 shrink-0">
                {inStock ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>

            {/* Quick Action Button with Smooth Transitions */}
            <div className="relative mt-1">
              {isAddedAnim && (
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-bold text-xs animate-float-badge shadow-md pointer-events-none z-20 whitespace-nowrap">
                  +1 Added to Cart!
                </div>
              )}

              {showGoToCart && !isAddedAnim ? (
                <div className="flex gap-2 animate-fade-in">
                  <button
                    onClick={handleGoToCart}
                    aria-label="View in cart"
                    className="flex-1 h-9 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer group-hover:ring-1 group-hover:ring-slate-700"
                  >
                    <span>View in Cart</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </button>
                  <button
                    onClick={handleAddToCart}
                    aria-label="Add one more"
                    title="Add another unit"
                    className="w-9 h-9 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center transition-colors shrink-0"
                  >
                    +1
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleAddToCart}
                  disabled={!inStock}
                  aria-label={`Add ${product.name} to cart`}
                  className={`w-full h-9 rounded-lg text-white text-xs font-bold flex items-center justify-center gap-1.5 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition-all shadow-xs cursor-pointer active:scale-95 ${
                    isAddedAnim
                      ? 'bg-emerald-600 scale-[1.02] shadow-emerald-200'
                      : 'bg-[#2874f0] hover:bg-[#1264e8] active:bg-[#0c53c4]'
                  }`}
                >
                  {isAddedAnim ? (
                    <>
                      <Check className="w-4 h-4 text-white animate-bounce" />
                      <span>Added!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>{inStock ? 'Add to Cart' : 'Out of Stock'}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <QuickViewModal
        product={product}
        isOpen={quickViewOpen}
        onClose={() => setQuickViewOpen(false)}
      />
    </>
  );
}