'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  ShoppingCart,
  Menu,
  User,
  LogOut,
  Package,
  Heart,
  Settings,
  ChevronDown,
  X,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { SITE_NAME } from '@/lib/constants';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { MobileMenu } from './MobileMenu';

export function Header() {
  const router = useRouter();
  const { totalItems, openCart, isHydrated } = useCart();
  const { user, isLoading, logout } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setAccountDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  const handleLogout = async () => {
    setAccountDropdownOpen(false);
    await logout();
    router.push('/');
  };

  const userInitials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() ||
      user.email[0].toUpperCase()
    : '';

  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b border-[#e5e5e5] no-print">
        {/* Top Announcement Bar - Clean single trust bar */}
        <div className="bg-[#172337] text-white text-xs sm:text-sm py-2 px-4 text-center font-medium border-b border-slate-800 flex items-center justify-center gap-2">
          <span>
            🚚 <strong>Free Express Delivery</strong> on orders ₹499+ • 100% Genuine Supplies • Pan-India Express Dispatch &amp; Cash on Delivery Available
          </span>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            {/* Left: Mobile hamburger & Brand */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="md:hidden">
                <BrandLogo size="sm" />
              </div>
            </div>

            {/* Middle: Desktop Search Bar */}
            <div className="hidden md:flex flex-1 max-w-lg mx-6">
              <form onSubmit={handleSearchSubmit} className="relative w-full">
                <input
                  type="text"
                  placeholder="Search for Products, Brands and More"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:border-[#2874f0] focus:bg-white focus:ring-2 focus:ring-blue-100 text-slate-900 placeholder:text-slate-400 transition-all outline-none"
                />
                <button
                  type="submit"
                  aria-label="Search"
                  className="absolute left-3.5 top-3 text-slate-400 hover:text-[#2874f0] transition-colors"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Account area */}
              <div className="relative" ref={dropdownRef}>
                {isLoading ? (
                  <div className="w-9 h-9 rounded-md bg-[#f5f5f5] animate-pulse" />
                ) : user ? (
                  <>
                    <button
                      onClick={() => setAccountDropdownOpen((v) => !v)}
                      aria-label="Account menu"
                      aria-expanded={accountDropdownOpen}
                      className="flex items-center gap-1.5 h-9 px-2.5 rounded-md text-[#171717] hover:bg-[#f5f5f5] transition-colors border border-transparent hover:border-[#e5e5e5]"
                    >
                      <div className="w-6 h-6 rounded-full bg-[#171717] text-white font-semibold text-[11px] flex items-center justify-center">
                        {userInitials}
                      </div>
                      <ChevronDown className={`w-3.5 h-3.5 text-[#737373] transition-transform ${accountDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {accountDropdownOpen && (
                      <div className="absolute right-0 mt-1.5 w-56 bg-white rounded-lg shadow-md border border-[#e5e5e5] py-1.5 z-50">
                        <div className="px-4 py-2 border-b border-[#e5e5e5]">
                          <p className="text-xs font-semibold text-[#171717] truncate">
                            {user.firstName ? `${user.firstName} ${user.lastName ?? ''}`.trim() : user.email}
                          </p>
                          <p className="text-[11px] text-[#737373] truncate">{user.email}</p>
                        </div>
                        <Link
                          href="/account"
                          onClick={() => setAccountDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#171717] hover:bg-[#f5f5f5] transition-colors"
                        >
                          <User className="w-3.5 h-3.5 text-[#737373]" />
                          My Account
                        </Link>
                        <Link
                          href="/account/orders"
                          onClick={() => setAccountDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#171717] hover:bg-[#f5f5f5] transition-colors"
                        >
                          <Package className="w-3.5 h-3.5 text-[#737373]" />
                          My Orders
                        </Link>
                        <Link
                          href="/account/wishlist"
                          onClick={() => setAccountDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#171717] hover:bg-[#f5f5f5] transition-colors"
                        >
                          <Heart className="w-3.5 h-3.5 text-[#737373]" />
                          Wishlist
                        </Link>
                        <Link
                          href="/account/settings"
                          onClick={() => setAccountDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#171717] hover:bg-[#f5f5f5] transition-colors"
                        >
                          <Settings className="w-3.5 h-3.5 text-[#737373]" />
                          Settings
                        </Link>
                        {user?.role === 'ADMIN' && (
                          <Link
                            href="/admin"
                            onClick={() => setAccountDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#171717] hover:bg-[#f5f5f5] border-t border-[#e5e5e5]"
                          >
                            <Package className="w-3.5 h-3.5 text-[#171717]" />
                            Admin Console
                          </Link>
                        )}
                        <div className="border-t border-[#e5e5e5] mt-1 pt-1">
                          <button
                            onClick={handleLogout}
                            className="flex items-center gap-2.5 w-full px-4 py-2 text-xs text-[#737373] hover:text-[#171717] hover:bg-[#f5f5f5] transition-colors"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            Sign Out
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <Link
                    href="/auth/login?redirect=/account"
                    className="flex items-center gap-1.5 h-9 px-3 rounded-md text-[#171717] hover:bg-[#f5f5f5] transition-colors text-xs font-medium border border-[#e5e5e5]"
                  >
                    <User className="w-4 h-4" />
                    <span>Sign In</span>
                  </Link>
                )}
              </div>

              {/* Cart Trigger - Brand Blue & Flipkart Style */}
              <Link
                href="/cart"
                aria-label={`Open Cart (${isHydrated ? totalItems : 0} items)`}
                className="flex items-center gap-2 h-9 px-3.5 rounded-xl bg-[#2874f0] hover:bg-[#1264e8] active:scale-95 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4 stroke-[2.2]" />
                <span className="hidden sm:inline">Cart</span>
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#ffe500] text-slate-950 flex items-center justify-center text-[10px] font-black shadow-xs">
                  {isHydrated ? (totalItems > 99 ? '99+' : totalItems) : 0}
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* Mobile Search Bar Row (Phone View) */}
        <div className="md:hidden px-4 pb-3 pt-1 border-t border-slate-100 bg-white">
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <input
              type="text"
              placeholder="Search for Products, Brands and More"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:border-[#2874f0] focus:bg-white focus:ring-2 focus:ring-blue-100 text-slate-900 placeholder:text-slate-400 transition-all outline-none shadow-xs"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute left-3.5 top-3 text-slate-400 hover:text-[#2874f0] transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </form>
        </div>
      </header>

      {/* Mobile Drawer */}
      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
      />
    </>
  );
}
