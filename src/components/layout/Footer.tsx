'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Store,
  HelpCircle,
  Gift,
  Award,
  ShieldCheck,
} from 'lucide-react';
import { SITE_NAME, CONTACT_PHONE, ADDRESS } from '@/lib/constants';
import { useToast } from '@/components/ui/Toast';

export function Footer() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    showToast('Subscribed to VED-HUB exclusive deals!', 'success');
    setEmail('');
  };

  return (
    <footer className="bg-[#172337] text-[#878787] text-xs border-t border-slate-700 no-print">
      {/* Upper Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8 pb-10 border-b border-[#2d3b55]">
          {/* Col 1: ABOUT */}
          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider">
              About
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Careers
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  VED-HUB Stories
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Press Releases
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Corporate Information
                </span>
              </li>
            </ul>
          </div>

          {/* Col 2: GROUP COMPANIES */}
          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider">
              Group Companies
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Brother India
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  VED-HUB Logistics
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  VED Artisan Guild
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Cleartrip India
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Shopsy Hub
                </span>
              </li>
            </ul>
          </div>

          {/* Col 3: HELP */}
          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider">
              Help
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="#faq-section" className="hover:text-white transition-colors">
                  Payments
                </a>
              </li>
              <li>
                <a href="#faq-section" className="hover:text-white transition-colors">
                  Shipping &amp; Delivery
                </a>
              </li>
              <li>
                <Link href="/return-policy" className="hover:text-white transition-colors">
                  Cancellation &amp; Returns
                </Link>
              </li>
              <li>
                <a href="#faq-section" className="hover:text-white transition-colors">
                  FAQ &amp; Tracking
                </a>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Report Infringement
                </span>
              </li>
            </ul>
          </div>

          {/* Col 4: CONSUMER POLICY */}
          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider">
              Consumer Policy
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/return-policy" className="hover:text-white transition-colors">
                  Cancellation &amp; Returns
                </Link>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Terms Of Use
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Security
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Privacy Policy
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Sitemap
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Grievance Redressal
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  EPR Compliance
                </span>
              </li>
            </ul>
          </div>

          {/* Col 5: MAIL US (Flipkart border-left style) */}
          <div className="space-y-3 lg:border-l lg:border-[#2d3b55] lg:pl-6 col-span-2 sm:col-span-1">
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider">
              Mail Us:
            </h4>
            <p className="text-xs text-[#9e9e9e] leading-relaxed">
              VED-HUB Internet Private Limited,<br />
              Buildings Alyssa, Begonia &amp;<br />
              Clove Embassy Tech Village,<br />
              Outer Ring Road, Bengaluru 560103,<br />
              Karnataka, India
            </p>
            <div className="pt-2 text-xs">
              <span className="font-semibold text-white">Social:</span>
              <div className="flex items-center gap-3 mt-1.5 text-slate-300">
                <span className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center hover:text-white hover:bg-blue-600 transition-colors cursor-pointer">
                  f
                </span>
                <span className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center hover:text-white hover:bg-slate-700 transition-colors cursor-pointer">
                  𝕏
                </span>
                <span className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center hover:text-white hover:bg-red-600 transition-colors cursor-pointer">
                  ▶
                </span>
                <span className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center hover:text-white hover:bg-pink-600 transition-colors cursor-pointer">
                  📷
                </span>
              </div>
            </div>
          </div>

          {/* Col 6: REGISTERED OFFICE ADDRESS */}
          <div className="space-y-3 col-span-2 sm:col-span-1">
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider">
              Registered Office Address:
            </h4>
            <p className="text-xs text-[#9e9e9e] leading-relaxed">
              VED-HUB Internet Private Limited,<br />
              {ADDRESS}<br />
              CIN : U51109KA2012PTC066107<br />
              Telephone: <a href={`tel:${CONTACT_PHONE}`} className="text-[#2874f0] hover:underline">{CONTACT_PHONE}</a>
            </p>
            <div className="pt-1">
              <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> 100% Secure &amp; GST Registered
              </span>
            </div>
          </div>
        </div>

        {/* Newsletter strip */}
        <div className="pt-6 pb-2 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <span className="font-bold text-white text-xs block sm:inline">
              Subscribe to VED-HUB Offers &amp; Updates:
            </span>{' '}
            <span className="text-xs text-[#9e9e9e]">Get instant notifications on price drops and OEM bundles.</span>
          </div>
          <form onSubmit={handleNewsletterSubmit} className="flex gap-2 w-full sm:w-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="px-3 py-1.5 rounded-md bg-[#233148] border border-slate-700 text-white placeholder:text-[#878787] text-xs outline-none focus:border-[#2874f0] w-full sm:w-64"
            />
            <button
              type="submit"
              className="px-4 py-1.5 rounded-md bg-[#2874f0] hover:bg-[#1264e8] text-white font-bold text-xs transition-colors shrink-0"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>

      {/* Flipkart-Style Golden Action Bar on Bottom */}
      <div className="bg-[#101b2b] border-t border-[#2d3b55] py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-4 text-xs">
          {/* Quick links with golden icons */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 sm:gap-6 text-slate-300">
            <span className="flex items-center gap-1.5 hover:text-amber-400 transition-colors cursor-pointer">
              <Store className="w-4 h-4 text-amber-400" />
              <span>Become a Seller</span>
            </span>
            <span className="flex items-center gap-1.5 hover:text-amber-400 transition-colors cursor-pointer">
              <Award className="w-4 h-4 text-amber-400" />
              <span>Advertise</span>
            </span>
            <span className="flex items-center gap-1.5 hover:text-amber-400 transition-colors cursor-pointer">
              <Gift className="w-4 h-4 text-amber-400" />
              <span>Gift Cards</span>
            </span>
            <a href="#faq-section" className="flex items-center gap-1.5 hover:text-amber-400 transition-colors">
              <HelpCircle className="w-4 h-4 text-amber-400" />
              <span>Help Center</span>
            </a>
          </div>

          {/* Copyright notice */}
          <div className="text-[#9e9e9e] text-center text-[11px]">
            © 2007-{new Date().getFullYear()} {SITE_NAME}.com • All rights reserved
          </div>

          {/* Payment Badges (Flipkart style) */}
          <div className="flex items-center gap-2 flex-wrap justify-center text-[10px] font-bold text-slate-400">
            <span className="bg-[#1e2c44] px-2 py-0.5 rounded text-white border border-slate-700">VISA</span>
            <span className="bg-[#1e2c44] px-2 py-0.5 rounded text-white border border-slate-700">MasterCard</span>
            <span className="bg-[#1e2c44] px-2 py-0.5 rounded text-white border border-slate-700">RuPay</span>
            <span className="bg-[#1e2c44] px-2 py-0.5 rounded text-amber-300 border border-slate-700">UPI</span>
            <span className="bg-[#1e2c44] px-2 py-0.5 rounded text-emerald-400 border border-slate-700">NetBanking</span>
            <span className="bg-[#1e2c44] px-2 py-0.5 rounded text-white border border-slate-700">COD</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
