'use client';

import React, { Suspense, useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { trackPageView } from '@/lib/meta-pixel';

function MetaPixelNavigationWatcher() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isFirstMount = useRef(true);
  const searchKey = searchParams?.toString() || '';

  useEffect(() => {
    // Initial PageView is fired by the base Meta Pixel snippet in RootLayout.
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    trackPageView();
  }, [pathname, searchKey]);

  return null;
}

export function MetaPixelRouteTracker() {
  return (
    <Suspense fallback={null}>
      <MetaPixelNavigationWatcher />
    </Suspense>
  );
}
