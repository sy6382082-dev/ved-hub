'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Zap,
  Sparkles,
} from 'lucide-react';

export function BrotherBrandAdBanner() {
  return (
    <section className="w-full my-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Flipkart-style Sponsored Brand Ad Container */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0d1f3c] via-[#102a54] to-[#1e4680] text-white shadow-xl border border-blue-900/50">
        {/* Flipkart Authentic "Ad" Badge in Corner */}
        <div className="absolute top-3.5 left-3.5 z-20 flex items-center gap-2">
          <span className="bg-black/70 hover:bg-black text-white text-[10px] font-black tracking-widest uppercase px-2 py-0.5 rounded shadow-sm border border-white/20 backdrop-blur-xs select-none">
            Ad
          </span>
          <span className="text-[11px] font-semibold text-blue-200/90 tracking-wide hidden sm:inline">
            Sponsored Brand Store
          </span>
        </div>

        {/* 100% Genuine Tag in Top Right */}
        <div className="absolute top-3.5 right-3.5 z-20">
          <span className="bg-emerald-500/90 text-white text-[11px] font-bold px-3 py-1 rounded-full flex items-center gap-1.5 shadow-sm backdrop-blur-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-white" />
            <span>100% Genuine OEM Guaranteed</span>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 p-6 sm:p-8 pt-12 sm:pt-10">
          {/* Left Column: Brand Info, Offer & CTA */}
          <div className="lg:col-span-7 space-y-4 z-10">
            {/* Brand Title */}
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl font-black tracking-tighter text-white uppercase italic">
                  brother
                </span>
                <span className="text-xs text-blue-300 font-medium tracking-wider">
                  at your side
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white leading-tight">
                Brother Genuine Ink Bottles
              </h2>
              <p className="text-sm sm:text-base font-semibold text-amber-300 flex items-center gap-1.5">
                <Zap className="w-4 h-4 fill-amber-300 text-amber-300" />
                <span>BT5000 &amp; BTD60BK 4-Bottle Complete Multipack (CMYK)</span>
              </p>
            </div>

            {/* Value Bullet Points */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-200 pt-1">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span><strong>6,500 Pages</strong> Black + <strong>5,000</strong> Color</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Japanese OEM ink prevents nozzle clogs</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Sealed with Brother Security Hologram</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Fits DCP-T220, T420W, T520W, T820DW, etc.</span>
              </div>
            </div>

            {/* Price & Call To Action */}
            <div className="pt-3 flex flex-wrap items-center gap-4 sm:gap-6 border-t border-white/10">
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-black text-white">
                    ₹1,899
                  </span>
                  <span className="text-sm text-slate-400 line-through">
                    ₹2,999
                  </span>
                  <span className="bg-emerald-500 text-white text-xs font-black px-2 py-0.5 rounded shadow-xs">
                    37% OFF
                  </span>
                </div>
                <div className="text-[11px] text-emerald-300 font-semibold mt-0.5">
                  Save ₹1,100 • Free Express Delivery
                </div>
              </div>

              <Link
                href="/products/brother-bt5000-4-bottle-multipack"
                className="inline-flex items-center gap-2 bg-[#ffc200] hover:bg-[#e6ae00] text-slate-950 font-black text-xs sm:text-sm px-5 py-3 rounded-xl shadow-lg transition-all active:scale-[0.98] cursor-pointer"
              >
                <span>Shop Pack of 4</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </Link>
            </div>
          </div>

          {/* Right Column: Pack of 4 Product Photo */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
            <Link
              href="/products/brother-bt5000-4-bottle-multipack"
              className="group block relative w-full max-w-sm rounded-xl overflow-hidden bg-white/5 p-3 hover:bg-white/10 transition-colors border border-white/10 shadow-2xl"
            >
              <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden bg-white">
                <Image
                  src="/images/products/brother-bt5000/brother-bt5000-4bottles-white.jpg"
                  alt="Brother BT5000 Genuine 4-Bottle Multipack (Black, Cyan, Magenta, Yellow)"
                  fill
                  sizes="(max-width: 768px) 100vw, 400px"
                  className="object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                  priority
                />
              </div>

              {/* Product Subtag */}
              <div className="mt-2.5 flex items-center justify-between text-xs px-1">
                <span className="font-bold text-white flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>4 Bottles • Full CMYK Pack</span>
                </span>
                <span className="text-[11px] font-bold text-blue-300 group-hover:underline flex items-center gap-0.5">
                  View Product →
                </span>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

