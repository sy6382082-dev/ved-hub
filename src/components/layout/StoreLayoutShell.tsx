'use client';

import React, { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import { Header } from './Header';
import { Footer } from './Footer';
import { LeftSidebar } from './LeftSidebar';
import { BottomNavBar } from './BottomNavBar';
import { CartDrawer } from '@/components/modals/CartDrawer';
import { BackToTop } from '@/components/ui/BackToTop';
import { CookieConsent } from '@/components/ui/CookieConsent';
import { SkipToContent } from '@/components/ui/SkipToContent';
import { TopProgressBar } from '@/components/ui/TopProgressBar';

export function StoreLayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith('/admin');

  if (isAdmin) {
    return (
      <>
        <Suspense fallback={null}>
          <TopProgressBar />
        </Suspense>
        <SkipToContent />
        <main id="main-content" className="flex-1">
          {children}
        </main>
      </>
    );
  }

  return (
    <>
      <Suspense fallback={null}>
        <TopProgressBar />
      </Suspense>
      <SkipToContent />
      {/* Left Sidebar for Laptop/Desktop view (hidden on phone) */}
      <LeftSidebar />

      {/* Main wrapper offset by Left Sidebar on laptop */}
      <div className="flex-1 min-w-0 w-full flex flex-col md:pl-64 lg:pl-68 min-h-screen pb-16 md:pb-0">
        <Header />
        <main id="main-content" className="flex-1 min-w-0 animate-fade-in transition-all">
          {children}
        </main>
        <Footer />
      </div>

      {/* Mobile Bottom Navigation Bar (hidden on laptop) */}
      <BottomNavBar />

      <CartDrawer />
      <BackToTop />
      <CookieConsent />
    </>
  );
}

