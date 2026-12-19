'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { X, Trash2, ArrowRight, ShoppingCart, Plus } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { formatPrice } from '@/lib/utils';
import { products as fallbackProducts } from '@/data/products';
import type { Product } from '@/types';

export function CartDrawer() {
  const {
    items,
    isCartOpen,
    closeCart,
    removeFromCart,
    updateQuantity,
    addToCart,
    subtotal,
    totalItems,
  } = useCart();
  const { user } = useAuth();

  const [recommended, setRecommended] = useState<Product[]>([]);

  useEffect(() => {
    // Provide 4-6 recommended products for Flipkart "Items you may have missed"
    setRecommended(fallbackProducts.slice(0, 6));
  }, []);

  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isCartOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCartOpen) {
        closeCart();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] overflow-hidden no-print">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 transition-opacity backdrop-blur-2xs"
        onClick={closeCart}
      />

      {/* Drawer Panel */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
        <aside
          aria-label="Shopping Cart Drawer"
          className="w-screen max-w-md bg-white shadow-2xl flex flex-col border-l border-slate-200 animate-slide-in-right"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-white">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-blue-50 text-[#2874f0] rounded-xl">
                <ShoppingCart className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <h2 className="font-extrabold text-base text-slate-900">My Cart</h2>
                <p className="text-xs text-slate-500 font-medium">
                  {totalItems} {totalItems === 1 ? 'item' : 'items'} in your basket
                </p>
              </div>
            </div>

            <button
              onClick={closeCart}
              className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
              aria-label="Close cart drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5">
            {items.length === 0 ? (
              /* Flipkart-Inspired Empty State (Screenshot Matching) */
              <div className="flex flex-col items-center justify-center text-center py-6 px-2 space-y-4">
                {/* Trolley Illustration */}
                <div className="relative w-28 h-28 mx-auto flex items-center justify-center">
                  <div className="w-24 h-24 rounded-full bg-blue-50 flex items-center justify-center text-[#2874f0]">
                    <ShoppingCart className="w-12 h-12 stroke-[1.8]" />
                  </div>
                  {/* Floating Parcel Icon */}
                  <div className="absolute top-1 right-2 bg-amber-400 text-slate-950 font-bold text-[10px] px-1.5 py-0.5 rounded shadow-xs">
                    📦
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="font-extrabold text-lg text-slate-900 tracking-tight">
                    Missing Cart items?
                  </h3>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto">
                    {!user
                      ? 'Log in to see items you previously added to your cart, wishlist, or saved for later.'
                      : 'Explore our genuine Brother ink bottles and handcrafted jewellery to start shopping.'}
                  </p>
                </div>

                {/* Primary Action Buttons */}
                <div className="w-full max-w-xs space-y-2 pt-2">
                  {!user ? (
                    <Link
                      href="/auth/login?redirect=/checkout"
                      onClick={closeCart}
                      className="block w-full py-2.5 rounded-lg bg-[#2874f0] hover:bg-[#1264e8] text-white text-xs font-bold transition-colors shadow-xs"
                    >
                      Login
                    </Link>
                  ) : null}

                  <button
                    onClick={closeCart}
                    className="block w-full py-2 text-xs font-bold text-[#2874f0] hover:underline transition-colors"
                  >
                    Continue Shopping
                  </button>
                </div>

                {/* "Items you may have missed" Section */}
                <div className="w-full pt-6 border-t border-slate-100 text-left">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 mb-3">
                    Items you may have missed
                  </h4>
                  <div className="space-y-2.5">
                    {recommended.slice(0, 4).map((rec) => (
                      <div
                        key={rec.id}
                        className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50/30 transition-all group"
                      >
                        <img
                          src={rec.images?.[0] || '/images/brother-ink-products.jpg'}
                          alt={rec.name}
                          className="w-12 h-12 rounded-lg object-contain bg-slate-50 p-1 border border-slate-200 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h5 className="text-xs font-bold text-slate-900 truncate group-hover:text-[#2874f0]">
                            {rec.name}
                          </h5>
                          <div className="flex items-center gap-1.5 text-xs mt-0.5">
                            <span className="font-extrabold text-slate-900">
                              {formatPrice(rec.price)}
                            </span>
                            {rec.originalPrice > rec.price && (
                              <span className="text-[10px] text-slate-400 line-through">
                                {formatPrice(rec.originalPrice)}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => addToCart(rec, 1)}
                          className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-[#2874f0] text-[#2874f0] hover:text-white text-xs font-bold transition-colors flex items-center gap-1 shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Active Cart Items */
              <div className="divide-y divide-slate-100">
                {items.map(({ product, quantity }) => (
                  <div key={product.id} className="py-3.5 flex gap-3.5 items-start">
                    <img
                      src={product.images?.[0] || '/images/brother-ink-products.jpg'}
                      alt={product.name}
                      className="w-16 h-16 rounded-xl object-contain bg-slate-50 border border-slate-200 shrink-0 p-1"
                    />
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/product/${product.slug || product.id}`}
                        onClick={closeCart}
                        className="font-bold text-xs sm:text-sm text-slate-900 line-clamp-1 hover:text-[#2874f0] transition-colors"
                      >
                        {product.name}
                      </Link>
                      <p className="text-[11px] text-slate-500 capitalize mt-0.5 font-medium">
                        {product.category?.replace('-', ' ')}
                      </p>

                      <div className="flex items-center gap-2 mt-1">
                        <span className="font-extrabold text-xs text-slate-900">
                          {formatPrice(product.price)}
                        </span>
                        {product.originalPrice > product.price && (
                          <span className="text-[11px] text-slate-400 line-through">
                            {formatPrice(product.originalPrice)}
                          </span>
                        )}
                        {product.discount > 0 && (
                          <span className="text-[10px] font-bold text-[#388e3c]">
                            {product.discount}% off
                          </span>
                        )}
                      </div>

                      {/* Quantity & Delete Controls */}
                      <div className="flex items-center justify-between mt-2.5">
                        <div className="flex items-center border border-slate-200 rounded-lg bg-white shadow-2xs">
                          <button
                            onClick={() => updateQuantity(product.id, quantity - 1)}
                            className="px-2 py-0.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 text-xs font-bold rounded-l-lg"
                            aria-label="Decrease quantity"
                          >
                            -
                          </button>
                          <span className="px-2.5 text-xs font-black text-slate-900">
                            {quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(product.id, quantity + 1)}
                            className="px-2 py-0.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 text-xs font-bold rounded-r-lg"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(product.id)}
                          className="text-xs text-slate-400 hover:text-red-600 p-1 flex items-center gap-1 transition-colors"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span className="text-[11px] font-medium">Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Checkout Summary */}
          {items.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-slate-200 bg-slate-50 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600 font-medium">Total Amount</span>
                <span className="font-black text-base text-slate-900">{formatPrice(subtotal)}</span>
              </div>
              <div className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                <span>Free delivery eligible on this order</span>
              </div>

              <div className="space-y-2 pt-1">
                <Link href="/checkout" onClick={closeCart} className="block w-full">
                  <button className="w-full py-2.5 rounded-xl bg-[#2874f0] hover:bg-[#1264e8] active:bg-[#0c53c4] text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer">
                    <span>Place Order</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </Link>
                <Link href="/cart" onClick={closeCart} className="block w-full">
                  <button className="w-full py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs transition-colors">
                    View Cart Details
                  </button>
                </Link>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
