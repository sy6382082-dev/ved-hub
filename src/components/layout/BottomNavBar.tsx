'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  LayoutGrid,
  User,
  Settings,
  ShoppingCart,
  X,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { categories } from '@/data/categories';
import { SITE_NAME } from '@/lib/constants';

export function BottomNavBar() {
  const pathname = usePathname();
  const { totalItems, openCart, isHydrated } = useCart();
  const { user } = useAuth();
  const [categoriesDrawerOpen, setCategoriesDrawerOpen] = useState(false);

  // Hide on admin routes to prevent overlapping admin actions
  if (pathname.startsWith('/admin')) {
    return null;
  }

  const isHomeActive = pathname === '/';
  const isCategoriesActive = pathname.startsWith('/category') || categoriesDrawerOpen;
  const isCartActive = pathname === '/cart';
  const isSettingsActive = pathname === '/account/settings';
  const isAccountActive =
    (pathname.startsWith('/account') || pathname.startsWith('/auth')) && !isSettingsActive;

  return (
    <>
      {/* Fixed Bottom Navigation Bar for Mobile */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] px-1 py-2 transition-all no-print"
      >
        <div className="grid grid-cols-5 items-center">
          {/* 1. Home */}
          <Link
            href="/"
            className={`flex flex-col items-center justify-center py-1 gap-1 text-xs font-bold transition-colors ${
              isHomeActive ? 'text-[#2874f0]' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Home className="w-5 h-5 stroke-[2.2]" />
            <span>Home</span>
          </Link>

          {/* 2. Categories */}
          <button
            type="button"
            onClick={() => setCategoriesDrawerOpen(true)}
            className={`flex flex-col items-center justify-center py-1 gap-1 text-xs font-bold transition-colors ${
              isCategoriesActive ? 'text-[#2874f0]' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LayoutGrid className="w-5 h-5 stroke-[2.2]" />
            <span>Categories</span>
          </button>

          {/* 3. Cart - Direct Link to Full Cart Menu on Phone */}
          <Link
            href="/cart"
            className={`flex flex-col items-center justify-center py-1 gap-1 text-xs font-bold transition-colors ${
              isCartActive ? 'text-[#2874f0]' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <div className="relative">
              <ShoppingCart className="w-5 h-5 stroke-[2.2]" />
              {isHydrated && totalItems > 0 && (
                <span className="absolute -top-1.5 -right-2.5 bg-[#ffe500] text-slate-950 text-[10px] font-black rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center shadow-xs">
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </div>
            <span>Cart</span>
          </Link>

          {/* 4. Account */}
          <Link
            href={user ? '/account' : '/auth/login'}
            className={`flex flex-col items-center justify-center py-1 gap-1 text-xs font-bold transition-colors ${
              isAccountActive ? 'text-[#2874f0]' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-5 h-5 stroke-[2.2]" />
            <span>Account</span>
          </Link>

          {/* 5. Settings */}
          <Link
            href={user ? '/account/settings' : '/auth/login'}
            className={`flex flex-col items-center justify-center py-1 gap-1 text-xs font-bold transition-colors ${
              isSettingsActive ? 'text-[#2874f0]' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Settings className="w-5 h-5 stroke-[2.2]" />
            <span>Settings</span>
          </Link>
        </div>
      </nav>

      {/* Categories Bottom Sheet / Drawer for Mobile */}
      {categoriesDrawerOpen && (
        <div className="md:hidden fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 transition-opacity backdrop-blur-xs"
            onClick={() => setCategoriesDrawerOpen(false)}
          />

          {/* Drawer content */}
          <div className="fixed inset-x-0 bottom-0 bg-white rounded-t-2xl max-h-[85vh] flex flex-col shadow-2xl animate-slide-up border-t border-slate-200">
            {/* Grab handle */}
            <div className="w-12 h-1.5 bg-slate-300 rounded-full mx-auto mt-2.5 mb-1" />

            {/* Header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2874f0] flex items-center justify-center">
                  <LayoutGrid className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">All Categories</h3>
                  <p className="text-[11px] text-slate-500">Explore authentic products on {SITE_NAME}</p>
                </div>
              </div>
              <button
                onClick={() => setCategoriesDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Category list */}
            <div className="p-4 overflow-y-auto space-y-2 pb-8">
              {categories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  onClick={() => setCategoriesDrawerOpen(false)}
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50/50 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl p-2 rounded-lg bg-slate-50 group-hover:bg-blue-100 transition-colors">
                      {cat.icon || '🛍️'}
                    </span>
                    <div>
                      <div className="text-xs font-bold text-slate-900 group-hover:text-[#2874f0] transition-colors">
                        {cat.name}
                      </div>
                      <div className="text-[10px] text-slate-500">{cat.description}</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#2874f0] transition-transform group-hover:translate-x-0.5" />
                </Link>
              ))}

              <Link
                href="/search?q="
                onClick={() => setCategoriesDrawerOpen(false)}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-900 text-white mt-3 hover:bg-black transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold">Browse All Products</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
