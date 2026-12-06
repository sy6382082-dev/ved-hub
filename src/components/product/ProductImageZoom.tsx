'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

interface ProductImageZoomProps {
  images: string[];
  productName: string;
  badge?: string | null;
  discount?: number;
}

export function ProductImageZoom({
  images,
  productName,
  badge,
  discount,
}: ProductImageZoomProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [lensPos, setLensPos] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [modalZoom, setModalZoom] = useState(1);
  const [modalPan, setModalPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  const containerRef = useRef<HTMLDivElement>(null);
  const touchSwipeStartX = useRef<number | null>(null);
  const modalTouchStart = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const safeImages = images.length > 0 ? images : ['/images/brother-ink-products.jpg'];
  const activeImage = safeImages[selectedImage] || safeImages[0] || '/images/brother-ink-products.jpg';

  const supportsHoverZoom = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Desktop Hover coordinate calculation (skipped on touch screens)
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current || !supportsHoverZoom()) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setLensPos({ x, y });
  }, []);

  const handleMouseEnter = () => {
    if (supportsHoverZoom()) setIsHovered(true);
  };
  const handleMouseLeave = () => setIsHovered(false);

  const handleMainTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    setIsHovered(false);
    touchSwipeStartX.current = e.touches[0].clientX;
  };

  const handleMainTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchSwipeStartX.current === null || safeImages.length <= 1) return;
    const diff = touchSwipeStartX.current - e.changedTouches[0].clientX;
    if (diff > 45) {
      setSelectedImage((i) => (i + 1) % safeImages.length);
    } else if (diff < -45) {
      setSelectedImage((i) => (i - 1 + safeImages.length) % safeImages.length);
    }
    touchSwipeStartX.current = null;
  };

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') setSelectedImage((i) => (i + 1) % images.length);
      if (e.key === 'ArrowLeft') setSelectedImage((i) => (i - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxOpen, images.length]);

  // Modal Pan Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (modalZoom <= 1) return;
    setIsDragging(true);
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      panX: modalPan.x,
      panY: modalPan.y,
    };
  };

  const handleModalMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || modalZoom <= 1) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setModalPan({
      x: dragStart.current.panX + dx,
      y: dragStart.current.panY + dy,
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  return (
    <div className="space-y-3 select-none">
      {/* Main Image Container with Flipkart-style Interactive Zoom */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleMainTouchStart}
        onTouchEnd={handleMainTouchEnd}
        onClick={() => {
          setIsHovered(false);
          setModalZoom(1);
          setModalPan({ x: 0, y: 0 });
          setLightboxOpen(true);
        }}
        className="relative aspect-[4/3] sm:aspect-square w-full rounded-2xl overflow-hidden bg-white border border-slate-200/90 shadow-sm cursor-zoom-in transition-all group"
      >
        {/* Main Product Image with Magnification */}
        <div
          className="absolute inset-0 p-2 sm:p-4 flex items-center justify-center transition-transform duration-100 ease-out"
          style={{
            transformOrigin: `${lensPos.x}% ${lensPos.y}%`,
            transform: isHovered ? 'scale(2.3)' : 'scale(1)',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activeImage}
            alt={productName}
            className="w-full h-full object-contain pointer-events-none transition-transform duration-200"
            onError={(e) => {
              const img = e.currentTarget;
              if (!img.dataset.fallbackApplied) {
                img.dataset.fallbackApplied = '1';
                img.src = '/images/brother-ink-products.jpg';
              }
            }}
          />
        </div>

        {/* Mobile/Quick Prev-Next arrows when multiple images exist */}
        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedImage((i) => (i - 1 + safeImages.length) % safeImages.length);
              }}
              aria-label="Previous product image"
              className="absolute left-2 top-1/2 -translate-y-1/2 z-10 p-1.5 rounded-full bg-white/90 text-slate-800 border border-slate-200 shadow-sm sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedImage((i) => (i + 1) % safeImages.length);
              }}
              aria-label="Next product image"
              className="absolute right-2 top-1/2 -translate-y-1/2 z-10 p-1.5 rounded-full bg-white/90 text-slate-800 border border-slate-200 shadow-sm sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Badges in Top Left */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 pointer-events-none">
          {badge && <Badge variant="default">{badge}</Badge>}
        </div>

        {/* Discount in Top Right */}
        {discount && discount > 0 ? (
          <div className="absolute top-3 right-3 z-10 bg-[#388e3c] text-white text-xs font-bold px-2 py-0.5 rounded shadow-xs pointer-events-none">
            {discount}% OFF
          </div>
        ) : null}

        {/* Flipkart Zoom Helper Pill */}
        <div className="absolute bottom-3 right-3 z-10 bg-slate-900/75 backdrop-blur-xs text-white text-[11px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-sm opacity-90 group-hover:opacity-100 transition-opacity pointer-events-none">
          <Maximize2 className="w-3 h-3 text-amber-300" />
          <span className="hidden sm:inline">Hover to zoom • Click to expand</span>
          <span className="sm:hidden">Tap to zoom</span>
        </div>
      </div>

      {/* Thumbnail Bar */}
      {images.length > 1 && (
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-thin">
          {images.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => setSelectedImage(idx)}
              className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 transition-all p-1 bg-white shrink-0 cursor-pointer shadow-xs ${
                selectedImage === idx
                  ? 'border-[#2874f0] ring-2 ring-blue-100 scale-[1.02]'
                  : 'border-slate-200 opacity-70 hover:opacity-100 hover:border-slate-400'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img}
                alt={`${productName} thumbnail ${idx + 1}`}
                className="w-full h-full object-contain"
              />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen HD Lightbox Modal (Flipkart Zoom Mode) */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex flex-col justify-between animate-fade-in">
          {/* Top Control Bar */}
          <div className="flex items-center justify-between px-3 sm:px-6 py-3 border-b border-white/10 text-white z-20 bg-black/40 gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-xs sm:text-sm font-bold truncate max-w-[150px] sm:max-w-md">
                {productName}
              </span>
              <span className="text-[11px] sm:text-xs text-slate-400 shrink-0">
                ({selectedImage + 1}/{safeImages.length})
              </span>
            </div>

            {/* Zoom & Close Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setModalZoom((z) => Math.min(4, z + 0.5))}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setModalZoom((z) => {
                    const next = Math.max(1, z - 0.5);
                    if (next === 1) setModalPan({ x: 0, y: 0 });
                    return next;
                  });
                }}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setModalZoom(1);
                  setModalPan({ x: 0, y: 0 });
                }}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                title="Reset Zoom"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="p-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white transition-colors cursor-pointer ml-2"
                title="Close (Esc)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Main Fullscreen Viewer */}
          <div
            className={`relative flex-1 flex items-center justify-center overflow-hidden p-4 touch-none ${
              modalZoom > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
            }`}
            onMouseDown={handleMouseDown}
            onMouseMove={handleModalMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={(e) => {
              const t = e.touches[0];
              modalTouchStart.current = { x: t.clientX, y: t.clientY, panX: modalPan.x, panY: modalPan.y };
            }}
            onTouchMove={(e) => {
              if (!modalTouchStart.current || modalZoom <= 1) return;
              const t = e.touches[0];
              setModalPan({
                x: modalTouchStart.current.panX + (t.clientX - modalTouchStart.current.x),
                y: modalTouchStart.current.panY + (t.clientY - modalTouchStart.current.y),
              });
            }}
            onTouchEnd={(e) => {
              if (modalTouchStart.current && modalZoom === 1 && safeImages.length > 1) {
                const dx = modalTouchStart.current.x - e.changedTouches[0].clientX;
                if (dx > 45) setSelectedImage((i) => (i + 1) % safeImages.length);
                else if (dx < -45) setSelectedImage((i) => (i - 1 + safeImages.length) % safeImages.length);
              }
              modalTouchStart.current = null;
            }}
            onClick={() => {
              if (modalZoom === 1) {
                setModalZoom(2.5);
              }
            }}
          >
            {/* Prev Photo Arrow */}
            {images.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedImage((i) => (i - 1 + images.length) % images.length);
                  setModalZoom(1);
                  setModalPan({ x: 0, y: 0 });
                }}
                className="absolute left-4 z-20 p-2.5 rounded-full bg-black/60 hover:bg-black/90 text-white transition-all cursor-pointer border border-white/20"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            {/* Zoomable Image Container */}
            <div
              className="max-w-4xl max-h-[75vh] w-full h-full flex items-center justify-center transition-transform duration-75"
              style={{
                transform: `scale(${modalZoom}) translate(${modalPan.x / modalZoom}px, ${modalPan.y / modalZoom}px)`,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeImage}
                alt={productName}
                className="max-h-[75vh] max-w-full object-contain pointer-events-none drop-shadow-2xl"
              />
            </div>

            {/* Next Photo Arrow */}
            {images.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedImage((i) => (i + 1) % images.length);
                  setModalZoom(1);
                  setModalPan({ x: 0, y: 0 });
                }}
                className="absolute right-4 z-20 p-2.5 rounded-full bg-black/60 hover:bg-black/90 text-white transition-all cursor-pointer border border-white/20"
                aria-label="Next image"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Bottom Thumbnails Strip */}
          {images.length > 1 && (
            <div className="py-3 px-4 bg-black/50 border-t border-white/10 flex items-center justify-center gap-3 z-20 overflow-x-auto">
              {images.map((img, idx) => (
                <button
                  key={`modal-${img}-${idx}`}
                  type="button"
                  onClick={() => {
                    setSelectedImage(idx);
                    setModalZoom(1);
                    setModalPan({ x: 0, y: 0 });
                  }}
                  className={`relative w-14 h-14 rounded-lg overflow-hidden border-2 transition-all p-1 bg-white shrink-0 cursor-pointer ${
                    selectedImage === idx
                      ? 'border-[#2874f0] ring-2 ring-blue-300 scale-105'
                      : 'border-white/30 opacity-60 hover:opacity-100'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt={`Thumb ${idx + 1}`} className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
