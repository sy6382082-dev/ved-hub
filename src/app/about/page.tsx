import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ShieldCheck,
  Truck,
  Award,
  Users,
  CheckCircle2,
  ChevronRight,
  Printer,
  Sparkles,
  HeartHandshake,
  ArrowRight,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react';
import {
  SITE_NAME,
  SITE_DOMAIN,
  CONTACT_PHONE,
  CONTACT_EMAIL,
  ADDRESS,
} from '@/lib/constants';

export const metadata: Metadata = {
  title: `About Us | ${SITE_NAME} - ${SITE_DOMAIN}`,
  description:
    `Learn about ${SITE_NAME} (${SITE_DOMAIN}) — India's authentic destination for genuine Brother printer ink sets, handcrafted jewellery, and everyday essentials.`,
};

export default function AboutPage() {
  return (
    <div className="bg-white min-h-screen text-[#171717] py-8 sm:py-12 border-b border-[#e5e5e5]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#737373]">
          <Link href="/" className="hover:text-[#171717] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#171717] font-medium">About Us</span>
        </nav>

        {/* Hero Section */}
        <div className="space-y-4 pb-8 border-b border-[#e5e5e5]">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-700">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <span>Official Brand Story • {SITE_DOMAIN}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#171717] leading-tight">
            About {SITE_NAME}
          </h1>

          <p className="text-sm sm:text-base text-[#737373] leading-relaxed max-w-3xl">
            Welcome to <strong className="text-[#171717] font-semibold">{SITE_NAME}</strong> (<span className="font-mono text-blue-700">{SITE_DOMAIN}</span>) — your verified e-commerce marketplace dedicated to providing 100% authentic printer inks, artisan handcrafted accessories, and everyday essentials with transparent customer service across India.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/search?q="
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#171717] text-white text-xs font-semibold hover:bg-[#333333] transition-colors shadow-sm"
            >
              <span>Explore Products</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#e5e5e5] bg-white text-xs font-semibold text-[#171717] hover:bg-[#fafafa] transition-colors"
            >
              <span>Contact Support</span>
            </Link>
          </div>
        </div>

        {/* Our Mission & Story */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4 text-xs sm:text-sm text-[#737373] leading-relaxed">
            <h2 className="text-xl sm:text-2xl font-bold text-[#171717]">
              Our Mission &amp; Purpose
            </h2>
            <p>
              In an online market flooded with counterfeit printer cartridges and misleading product listings, {SITE_NAME} was created with a clear singular mission: <strong className="text-[#171717]">guaranteeing authenticity and uncompromised quality on every single shipment</strong>.
            </p>
            <p>
              Whether you are an office requiring dependable Brother BT5000 / BTD60 high-yield inks for crisp business printing, or a shopper seeking exquisitely handcrafted jewellery, {SITE_NAME} bridges the gap with strict supplier vetting, batch authenticity checks, and direct door-to-door insured logistics.
            </p>
          </div>

          <div className="bg-[#fafafa] border border-[#e5e5e5] rounded-2xl p-6 sm:p-8 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-[#171717]">
              The {SITE_NAME} Authenticity Seal
            </h3>
            <p className="text-xs text-[#737373] leading-relaxed">
              Every item dispatched from our fulfilment center carries verifiable serial tags, tamper-evident seals, and manufacturer batch verification. We never stock open-box or third-party refurbished items.
            </p>
            <div className="pt-2 border-t border-[#e5e5e5] flex items-center gap-2 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>100% Genuine Guaranteed or Full Refund</span>
            </div>
          </div>
        </div>

        {/* 4 Core Pillars */}
        <div className="space-y-6 pt-4">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-xl sm:text-2xl font-bold text-[#171717]">
              Why Shoppers Trust {SITE_NAME}
            </h2>
            <p className="text-xs text-[#737373]">
              Built from the ground up for transparency, reliability, and consumer satisfaction in India.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-xl border border-[#e5e5e5] bg-white space-y-3">
              <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <Printer className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold text-[#171717]">Genuine Inks &amp; Spares</h3>
              <p className="text-[11px] text-[#737373] leading-relaxed">
                Direct batch sourcing of original Brother BT5000 Cyan, Magenta, Yellow and BTD60BK Black ink bottles.
              </p>
            </div>

            <div className="p-5 rounded-xl border border-[#e5e5e5] bg-white space-y-3">
              <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold text-[#171717]">Curated Handcrafted Goods</h3>
              <p className="text-[11px] text-[#737373] leading-relaxed">
                Artisanal craftsmanship, premium metals, and hand-finished bangles and bracelets designed for durability and elegance.
              </p>
            </div>

            <div className="p-5 rounded-xl border border-[#e5e5e5] bg-white space-y-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Truck className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold text-[#171717]">Express Pan-India Logistics</h3>
              <p className="text-[11px] text-[#737373] leading-relaxed">
                Partnered with premier Indian courier networks with live tracking, SMS alerts, and safe bubble-wrapped packaging.
              </p>
            </div>

            <div className="p-5 rounded-xl border border-[#e5e5e5] bg-white space-y-3">
              <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <HeartHandshake className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold text-[#171717]">Cash on Delivery &amp; Fast Support</h3>
              <p className="text-[11px] text-[#737373] leading-relaxed">
                Convenient COD and online checkout options backed by responsive Mumbai support for every order.
              </p>
            </div>
          </div>
        </div>

        {/* Registered Business Details */}
        <div className="bg-[#fafafa] rounded-2xl border border-[#e5e5e5] p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-bold text-[#171717]">
              Company &amp; Governance Details
            </h2>
            <p className="text-xs text-[#737373]">
              Operating under transparent commercial guidelines complying with the Information Technology Act (2000) and Consumer Protection (E-Commerce) Rules (2020).
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
            <div className="space-y-1.5">
              <span className="font-semibold text-[#171717] flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Operating Location</span>
              </span>
              <p className="text-[#737373] leading-relaxed">
                {ADDRESS}
              </p>
            </div>

            <div className="space-y-1.5">
              <span className="font-semibold text-[#171717] flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Customer Care</span>
              </span>
              <p className="text-[#737373]">
                Email: <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#171717] underline font-mono">{CONTACT_EMAIL}</a>
              </p>
              <p className="text-[11px] text-[#737373]">Response time within 24 hours</p>
            </div>

            <div className="space-y-1.5">
              <span className="font-semibold text-[#171717] flex items-center gap-1.5">
                <Phone className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Helpline Support</span>
              </span>
              <p className="text-[#737373] font-mono">
                {CONTACT_PHONE}
              </p>
              <p className="text-[11px] text-[#737373]">Mon - Sat: 9:00 AM - 8:00 PM IST</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

