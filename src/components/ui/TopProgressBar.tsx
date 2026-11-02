'use client';

import React, { useEffect, useState, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

/**
 * TopProgressBar
 * High-performance Flipkart-inspired route transition loading bar.
 * Gives instant visual feedback on navigation clicks and page transitions.
 */
export function TopProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Trigger completion when route finishes changing
  useEffect(() => {
    if (isLoading) {
      setProgress(100);
      const hideTimeout = setTimeout(() => {
        setIsLoading(false);
        setVisible(false);
        setProgress(0);
      }, 250);
      return () => clearTimeout(hideTimeout);
    }
  }, [pathname, searchParams]);

  // Intercept click on internal links
  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('a');
      if (!target) return;

      const href = target.getAttribute('href');
      const targetAttr = target.getAttribute('target');

      // Ignore external links, downloads, hash-only anchors, or new tabs
      if (
        !href ||
        href.startsWith('http') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        href.startsWith('#') ||
        targetAttr === '_blank'
      ) {
        return;
      }

      // If navigating to the same URL, don't trigger
      const currentUrl = window.location.pathname + window.location.search;
      if (href === currentUrl) return;

      // Start progress animation
      setIsLoading(true);
      setVisible(true);
      setProgress(25);

      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 88) {
            if (timerRef.current) clearInterval(timerRef.current);
            return prev;
          }
          return prev + Math.floor(Math.random() * 15 + 10);
        });
      }, 120);
    };

    window.addEventListener('click', handleAnchorClick);
    return () => {
      window.removeEventListener('click', handleAnchorClick);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[99999] pointer-events-none transition-opacity duration-200"
      style={{ opacity: progress === 100 ? 0 : 1 }}
    >
      <div
        className="h-[3px] bg-gradient-to-r from-[#2874f0] via-[#3b82f6] to-[#fbbf24] shadow-[0_0_10px_rgba(40,116,240,0.7)] transition-all ease-out"
        style={{
          width: `${progress}%`,
          transitionDuration: progress === 100 ? '180ms' : '280ms',
        }}
      />
    </div>
  );
}

