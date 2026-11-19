'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  X,
  Search,
  Home,
  LayoutGrid,
  User,
  Settings,
  ShoppingCart,
  ShieldCheck,
  ChevronDown,
  Info,
  PhoneCall,
  Headphones,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { categories } from '@/data/categories';
import { CONTACT_PHONE } from '@/lib/constants';
import { BrandLogo } from '@/components/ui/BrandLogo';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onSearchSubmit: (e: React.FormEvent) => void;
}

export function MobileMenu({
  isOpen,
  onClose,
  searchQuery,
  setSearchQuery,
  onSearchSubmit,
}: MobileMenuProps) {
  const pathname = usePathname();
  const { totalItems, openCart, isHydrated } = useCart();
  const { user } = useAuth();
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  if (!isOpen) return null;

  // Single active highlight
  const isHomeActive = pathname === '/';
  const isCategoriesActive = pathname.startsWith('/category');
  const isCartActive = pathname === '/cart';
  const isSettingsActive = pathname === '/account/settings';
  const isAccountActive =
    (pathname.startsWith('/account') || pathname.startsWith('/auth')) && !isSettingsActive;
  const isAboutActive = pathname === '/about';
  const isContactActive = pathname === '/contact';
  const isAdminActive = pathname.startsWith('/admin');

  return (
    <div className="fixed inset-0 z-50 md:hidden animate-fade-in">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Menu Panel matching Desktop Sidebar */}
      <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-white shadow-2xl p-5 flex flex-col justify-between border-r border-slate-200 animate-slide-in-right overflow-y-auto">
        <div className="space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div onClick={onClose} className="cursor-pointer">
              <BrandLogo size="md" showTagline />
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Search */}
          <form
            onSubmit={(e) => {
              onSearchSubmit(e);
              onClose();
            }}
            className="relative w-full"
          >
            <input
              type="text"
              placeholder="Search products, brands..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:border-[#2874f0] focus:bg-white text-slate-900 placeholder:text-slate-400 outline-none transition-all"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          </form>

          {/* Navigation Links - Matching Desktop Sidebar Perfectly */}
          <nav className="space-y-1.5">
            {/* 1. Home */}
            <Link
              href="/"
              onClick={onClose}
              className={`flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-sm transition-all ${
                isHomeActive
                  ? 'bg-[#2874f0] text-white font-bold shadow-sm'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-medium'
              }`}
            >
              <Home className="w-5 h-5 stroke-[2.2]" />
              <span>Home</span>
            </Link>

            {/* 2. Categories with toggle */}
            <div>
              <button
                type="button"
                onClick={() => setCategoriesOpen((prev) => !prev)}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm transition-all cursor-pointer ${
                  isCategoriesActive
                    ? 'bg-[#2874f0] text-white font-bold shadow-sm'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-medium'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <LayoutGrid className="w-5 h-5 stroke-[2.2]" />
                  <span>Categories</span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    isCategoriesActive ? 'text-white' : 'text-slate-400'
                  } ${categoriesOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {/* Expandable Categories list */}
              {categoriesOpen && (
                <div className="ml-7 mt-1.5 space-y-1 border-l-2 border-slate-100 pl-3 text-sm">
                  {categories.map((cat) => {
                    const isThisCat = pathname === `/category/${cat.slug}`;
                    return (
                      <Link
                        key={cat.slug}
                        href={`/category/${cat.slug}`}
                        onClick={onClose}
                        className={`block py-2 px-2.5 rounded-lg text-xs transition-colors ${
                          isThisCat
                            ? 'bg-blue-50 text-[#2874f0] font-bold'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
                        }`}
                      >
                        {cat.name}
                      </Link>
                    );
                  })}
                  <Link
                    href="/search"
                    onClick={onClose}
                    className={`block py-2 px-2.5 rounded-lg text-xs transition-colors ${
                      pathname === '/search'
                        ? 'bg-blue-50 text-[#2874f0] font-bold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
                    }`}
                  >
                    All Products
                  </Link>
                </div>
              )}
            </div>

            {/* 3. My Cart */}
            <Link
              href="/cart"
              onClick={onClose}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm transition-all cursor-pointer ${
                isCartActive
                  ? 'bg-[#2874f0] text-white font-bold shadow-sm'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-medium'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <ShoppingCart className="w-5 h-5 stroke-[2.2]" />
                <span>My Cart</span>
              </div>
              {isHydrated && totalItems > 0 && (
                <span
                  className={`text-xs font-black px-2 py-0.5 rounded-full shadow-xs ${
                    isCartActive ? 'bg-[#ffe500] text-slate-950' : 'bg-[#ff6161] text-white'
                  }`}
                >
                  {totalItems}
                </span>
              )}
            </Link>

            {/* 4. Account */}
            <Link
              href={user ? '/account' : '/auth/login?redirect=/account'}
              onClick={onClose}
              className={`flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-sm transition-all ${
                isAccountActive
                  ? 'bg-[#2874f0] text-white font-bold shadow-sm'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-medium'
              }`}
            >
              <User className="w-5 h-5 stroke-[2.2]" />
              <span>{user ? 'My Account' : 'Sign In / Register'}</span>
            </Link>

            {/* 5. Settings */}
            <Link
              href={user ? '/account/settings' : '/auth/login?redirect=/account/settings'}
              onClick={onClose}
              className={`flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-sm transition-all ${
                isSettingsActive
                  ? 'bg-[#2874f0] text-white font-bold shadow-sm'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-medium'
              }`}
            >
              <Settings className="w-5 h-5 stroke-[2.2]" />
              <span>Settings</span>
            </Link>

            {/* 6. About Us */}
            <Link
              href="/about"
              onClick={onClose}
              className={`flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-sm transition-all ${
                isAboutActive
                  ? 'bg-[#2874f0] text-white font-bold shadow-sm'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-medium'
              }`}
            >
              <Info className="w-5 h-5 stroke-[2.2]" />
              <span>About Us</span>
            </Link>

            {/* 7. Contact Us */}
            <Link
              href="/contact"
              onClick={onClose}
              className={`flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-sm transition-all ${
                isContactActive
                  ? 'bg-[#2874f0] text-white font-bold shadow-sm'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-medium'
              }`}
            >
              <PhoneCall className="w-5 h-5 stroke-[2.2]" />
              <span>Contact Us</span>
            </Link>

            {/* 8. Admin Console - Only visible to ADMIN */}
            {user?.role === 'ADMIN' && (
              <Link
                href="/admin"
                prefetch={true}
                onClick={onClose}
                className={`flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-sm transition-all ${
                  isAdminActive
                    ? 'bg-purple-700 text-white font-bold shadow-sm'
                    : 'text-purple-700 bg-purple-50 hover:bg-purple-100 font-bold'
                }`}
              >
                <ShieldCheck className="w-5 h-5 stroke-[2.2]" />
                <span>Admin Console</span>
              </Link>
            )}
          </nav>
        </div>

        {/* Bottom Support Information */}
        <div className="pt-4 border-t border-slate-200 space-y-3">
          <div className="flex items-center gap-3 px-2 py-1 text-sm text-slate-600">
            <Headphones className="w-5 h-5 text-[#2874f0] shrink-0" />
            <div className="leading-tight">
              <div className="font-bold text-slate-900 text-xs">Customer Helpline</div>
              <div className="text-xs text-slate-600 font-mono mt-0.5">{CONTACT_PHONE}</div>
            </div>
          </div>

          {user ? (
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <div className="min-w-0 pr-2">
                <div className="text-xs font-bold text-slate-900 truncate">
                  {user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user.email}
                </div>
                <div className="text-[11px] text-slate-500 truncate">{user.email}</div>
              </div>
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
            </div>
          ) : (
            <Link
              href="/auth/login?redirect=/account"
              onClick={onClose}
              className="block w-full py-2.5 text-center rounded-xl bg-[#2874f0] hover:bg-[#1264e8] text-white text-xs font-bold shadow-xs transition-colors"
            >
              Login to VED-HUB
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
