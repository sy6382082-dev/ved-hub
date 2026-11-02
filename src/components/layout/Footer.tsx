'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Store,
  HelpCircle,
  Award,
  ShieldCheck,
  Phone,
  Mail,
  MapPin,
  Clock,
  UserCheck,
} from 'lucide-react';
import {
  SITE_NAME,
  CONTACT_PHONE,
  CONTACT_EMAIL,
  CONTACT_HOURS,
  ADDRESS,
  CIN_NUMBER,
  GSTIN_NUMBER,
  COMPANY_NAME,
  GRIEVANCE_OFFICER,
  SOCIAL_LINKS,
} from '@/lib/constants';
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
    showToast('Subscribed to VED-HUB exclusive updates & OEM offers!', 'success');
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
              About VED-HUB
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/about#authenticity" className="hover:text-white transition-colors">
                  Brand Authenticity
                </Link>
              </li>
              <li>
                <Link href="/return-policy" className="hover:text-white transition-colors">
                  7-Day Return Promise
                </Link>
              </li>
              <li>
                <Link href="/search" className="hover:text-white transition-colors">
                  Product Catalogue
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Bulk &amp; Reseller Supply
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 2: POPULAR CATEGORIES (Replaces misleading group companies) */}
          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider">
              Shop Categories
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/category/printer-ink" className="hover:text-white transition-colors">
                  Printer Inks &amp; Toners
                </Link>
              </li>
              <li>
                <Link href="/product/brother-bt5000-set4" className="hover:text-white transition-colors">
                  Brother 4-Bottle Set (CMYK)
                </Link>
              </li>
              <li>
                <Link href="/category/bracelets" className="hover:text-white transition-colors">
                  Artisan Bangles &amp; Kadas
                </Link>
              </li>
              <li>
                <Link href="/category/hand-accessories" className="hover:text-white transition-colors">
                  Henna &amp; Hand Essentials
                </Link>
              </li>
              <li>
                <Link href="/search" className="hover:text-white transition-colors">
                  Explore Full Store
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: HELP & SUPPORT */}
          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider">
              Help &amp; Support
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Customer Helpline
                </Link>
              </li>
              <li>
                <Link href="/account/orders" className="hover:text-white transition-colors">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/return-policy" className="hover:text-white transition-colors">
                  Cancellation &amp; Returns
                </Link>
              </li>
              <li>
                <Link href="/account/orders" className="hover:text-white transition-colors">
                  Download Tax Invoices
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Report an Issue
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: CONSUMER POLICY & STATUTORY COMPLIANCE */}
          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider">
              Consumer Policy
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link href="/return-policy" className="hover:text-white transition-colors">
                  7-Day Return Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  Security &amp; Cookies
                </Link>
              </li>
              <li>
                <Link href="/contact#grievance" className="hover:text-white transition-colors">
                  Grievance Redressal
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  E-Commerce Compliance
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: CUSTOMER CARE & SOCIAL (Consistent Mumbai Office) */}
          <div className="space-y-3 lg:border-l lg:border-[#2d3b55] lg:pl-6 col-span-2 sm:col-span-1">
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider">
              Customer Support
            </h4>
            <div className="text-xs text-[#9e9e9e] space-y-1.5 leading-relaxed">
              <p className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <a href={`tel:${CONTACT_PHONE}`} className="text-white hover:underline font-semibold">
                  {CONTACT_PHONE}
                </a>
              </p>
              <p className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <a href={`mailto:${CONTACT_EMAIL}`} className="text-white hover:underline">
                  {CONTACT_EMAIL}
                </a>
              </p>
              <p className="flex items-center gap-1.5 text-[11px]">
                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{CONTACT_HOURS}</span>
              </p>
            </div>

            <div className="pt-2 text-xs">
              <span className="font-semibold text-white">Follow Us:</span>
              <div className="flex items-center gap-3 mt-1.5 text-slate-300">
                <a
                  href={SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center hover:text-white hover:bg-pink-600 transition-colors"
                  aria-label="Instagram"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </a>
                <a
                  href={SOCIAL_LINKS.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center hover:text-white hover:bg-slate-700 transition-colors"
                  aria-label="Twitter / X"
                >
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
                <a
                  href={SOCIAL_LINKS.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center hover:text-white hover:bg-blue-600 transition-colors"
                  aria-label="Facebook"
                >
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </a>
                <a
                  href={SOCIAL_LINKS.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center hover:text-white hover:bg-red-600 transition-colors"
                  aria-label="YouTube"
                >
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          {/* Col 6: REGISTERED OFFICE ADDRESS & GRIEVANCE OFFICER */}
          <div className="space-y-3 col-span-2 sm:col-span-1">
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider">
              Registered Office Address:
            </h4>
            <div className="text-xs text-[#9e9e9e] leading-relaxed space-y-1">
              <p className="font-bold text-white">{COMPANY_NAME}</p>
              <p>{ADDRESS}</p>
              <p className="text-[11px]">
                <strong className="text-white">CIN:</strong> {CIN_NUMBER}
              </p>
              <p className="text-[11px]">
                <strong className="text-white">GSTIN:</strong> {GSTIN_NUMBER}
              </p>
            </div>

            {/* Statutory Grievance Redressal Pill */}
            <div className="pt-2 text-[11px] text-slate-300 border-t border-[#2d3b55]">
              <p className="font-semibold text-white flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5 text-blue-400" /> Grievance Officer:
              </p>
              <p className="text-slate-400 text-[10px] mt-0.5">
                {GRIEVANCE_OFFICER.name} • <a href={`mailto:${GRIEVANCE_OFFICER.email}`} className="text-blue-400 underline">{GRIEVANCE_OFFICER.email}</a>
              </p>
            </div>

            <div className="pt-1">
              <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> 100% Genuine Supplies • GST Registered
              </span>
            </div>
          </div>
        </div>

        {/* Newsletter Subscribe Strip */}
        <div className="pt-6 pb-2 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <span className="font-bold text-white text-xs block sm:inline">
              Subscribe to VED-HUB Offers &amp; Updates:
            </span>{' '}
            <span className="text-xs text-[#9e9e9e]">Get notifications on Brother ink restocks and OEM deals.</span>
          </div>
          <form onSubmit={handleNewsletterSubmit} className="flex gap-2 w-full sm:w-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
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
            <Link href="/contact" className="flex items-center gap-1.5 hover:text-amber-400 transition-colors">
              <Store className="w-4 h-4 text-amber-400" />
              <span>Reseller / Seller Inquiry</span>
            </Link>
            <Link href="/about" className="flex items-center gap-1.5 hover:text-amber-400 transition-colors">
              <Award className="w-4 h-4 text-amber-400" />
              <span>About Us</span>
            </Link>
            <Link href="/privacy" className="flex items-center gap-1.5 hover:text-amber-400 transition-colors">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>Privacy &amp; Security</span>
            </Link>
            <Link href="/contact" className="flex items-center gap-1.5 hover:text-amber-400 transition-colors">
              <HelpCircle className="w-4 h-4 text-amber-400" />
              <span>Help Center</span>
            </Link>
          </div>

          {/* Copyright notice */}
          <div className="text-[#9e9e9e] text-center text-[11px]">
            © {new Date().getFullYear()} {SITE_NAME} (ved-hub.in) • All rights reserved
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
