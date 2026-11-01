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
  ShieldCheck,
  ChevronDown,
  ChevronRight,
  Headphones,
  Sparkles,
  Info,
  PhoneCall,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { categories } from '@/data/categories';
import { CONTACT_PHONE } from '@/lib/constants';

export function LeftSidebar() {
  const pathname = usePathname();
  const { totalItems, openCart, isHydrated } = useCart();
  const { user } = useAuth();
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  // Hide on admin routes to let the admin console use full width
  if (pathname.startsWith('/admin')) {
    return null;
  }

  const isHomeActive = pathname === '/';
  const isAccountActive = pathname.startsWith('/account') || pathname.startsWith('/auth');
  const isSettingsActive = pathname === '/account/settings';
  const isCategoriesActive = pathname.startsWith('/category');

  return (
    <aside
      aria-label="Desktop Sidebar Navigation"
      className="hidden md:flex md:w-60 lg:w-64 fixed left-0 top-0 bottom-0 z-40 bg-white border-r border-slate-200 flex-col justify-between py-5 px-3.5 shadow-xs select-none no-print"
    >
      {/* Top: Logo & Branding */}
      <div className="space-y-5">
        <div className="px-2 pt-1 pb-2">
          <BrandLogo size="md" showTagline />
        </div>

        {/* Primary Navigation Menu */}
        <nav className="space-y-1">
          {/* 1. Home */}
          <Link
            href="/"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
              isHomeActive
                ? 'bg-blue-50 text-[#2874f0] shadow-2xs'
                : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Home className="w-4 h-4 stroke-[2.2]" />
            <span>Home</span>
          </Link>

          {/* 2. Categories with quick toggle */}
          <div>
            <button
              onClick={() => setCategoriesOpen((prev) => !prev)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                isCategoriesActive || categoriesOpen
                  ? 'bg-blue-50/60 text-[#2874f0]'
                  : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <LayoutGrid className="w-4 h-4 stroke-[2.2]" />
                <span>Categories</span>
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                  categoriesOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Expandable Categories list */}
            {categoriesOpen && (
              <div className="ml-7 mt-1 space-y-1 border-l-2 border-slate-100 pl-2 text-xs">
                {categories.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/category/${cat.slug}`}
                    className={`block py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-colors ${
                      pathname === `/category/${cat.slug}`
                        ? 'text-[#2874f0] font-bold bg-blue-50/40'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    {cat.name}
                  </Link>
                ))}
                <Link
                  href="/search?q="
                  className="block py-1.5 px-2 rounded-lg text-[11px] font-semibold text-slate-500 hover:text-slate-800"
                >
                  All Products
                </Link>
              </div>
            )}
          </div>

          {/* 3. Cart Trigger */}
          <button
            onClick={openCart}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-all cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <ShoppingCart className="w-4 h-4 stroke-[2.2]" />
              <span>My Cart</span>
            </div>
            {isHydrated && totalItems > 0 && (
              <span className="bg-[#ff6161] text-white text-[10px] font-black px-1.5 py-0.5 rounded-full">
                {totalItems}
              </span>
            )}
          </button>

          {/* 4. Account */}
          <Link
            href={user ? '/account' : '/auth/login'}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
              isAccountActive && !isSettingsActive
                ? 'bg-blue-50 text-[#2874f0] shadow-2xs'
                : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <User className="w-4 h-4 stroke-[2.2]" />
            <span>{user ? 'My Account' : 'Sign In / Register'}</span>
          </Link>

          {/* 5. Settings */}
          <Link
            href={user ? '/account/settings' : '/auth/login'}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
              isSettingsActive
                ? 'bg-blue-50 text-[#2874f0] shadow-2xs'
                : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Settings className="w-4 h-4 stroke-[2.2]" />
            <span>Settings</span>
          </Link>

          {/* 6. About Us */}
          <Link
            href="/about"
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
              pathname === '/about'
                ? 'bg-blue-50 text-[#2874f0] shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Info className="w-4 h-4 stroke-[2.2]" />
            <span>About Us</span>
          </Link>

          {/* 7. Contact Support */}
          <Link
            href="/contact"
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
              pathname === '/contact'
                ? 'bg-blue-50 text-[#2874f0] shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <PhoneCall className="w-4 h-4 stroke-[2.2]" />
            <span>Contact Us</span>
          </Link>

          {/* 8. Admin Console (if Admin role) */}
          {user?.role === 'ADMIN' && (
            <Link
              href="/admin"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 transition-colors mt-2"
            >
              <ShieldCheck className="w-4 h-4 stroke-[2.2]" />
              <span>Admin Console</span>
            </Link>
          )}
        </nav>

        {/* Featured Brother 4-Bottle Mini Banner in Sidebar */}
        <div className="mt-4 p-3 rounded-2xl bg-gradient-to-br from-blue-900 to-indigo-950 text-white shadow-sm space-y-2">
          <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-amber-300">
            <Sparkles className="w-3 h-3" />
            <span>Best Seller</span>
          </div>
          <div className="text-xs font-bold leading-tight">
            Brother 4-Bottle Ink Pack
          </div>
          <div className="text-[11px] text-blue-200">
            Cyan, Magenta, Yellow &amp; Black set at ₹1,899 (Save ₹1,100).
          </div>
          <Link
            href="/product/brother-bt5000-set4"
            className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 hover:underline pt-1"
          >
            <span>View 4-Pack Set</span>
            <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Bottom Section: Support & Info */}
      <div className="pt-4 border-t border-slate-100 space-y-2">
        <div className="flex items-center gap-2.5 px-2 py-1.5 text-xs text-slate-500">
          <Headphones className="w-4 h-4 text-[#2874f0] shrink-0" />
          <div className="leading-tight">
            <div className="font-semibold text-slate-800 text-[11px]">24/7 Helpline</div>
            <div className="text-[10px] text-slate-500">{CONTACT_PHONE}</div>
          </div>
        </div>

        {/* User Mini Bar */}
        {user ? (
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
            <div className="min-w-0 pr-2">
              <div className="text-xs font-bold text-slate-900 truncate">
                {user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user.email}
              </div>
              <div className="text-[10px] text-slate-400 truncate">{user.email}</div>
            </div>
            <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" title="Active session" />
          </div>
        ) : (
          <Link
            href="/auth/login"
            className="block w-full py-2 text-center rounded-xl bg-[#2874f0] hover:bg-[#1264e8] text-white text-xs font-bold shadow-xs transition-colors"
          >
            Login to VED-HUB
          </Link>
        )}
      </div>
    </aside>
  );
}

