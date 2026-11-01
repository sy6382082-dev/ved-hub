import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  FileText,
  ShieldCheck,
  CreditCard,
  Truck,
  RotateCcw,
  AlertTriangle,
  ChevronRight,
  Scale,
  Mail,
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
  title: `Terms & Conditions | ${SITE_NAME} - ${SITE_DOMAIN}`,
  description:
    `Official Terms and Conditions of Sale and Website Use for ${SITE_NAME} (${SITE_DOMAIN}). Read our purchasing guidelines, payment rules, return terms, and consumer rights.`,
};

export default function TermsPage() {
  return (
    <div className="bg-white min-h-screen text-[#171717] py-8 sm:py-12 border-b border-[#e5e5e5]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#737373]">
          <Link href="/" className="hover:text-[#171717] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#171717] font-medium">Terms &amp; Conditions</span>
        </nav>

        {/* Page Header */}
        <div className="space-y-3 pb-6 border-b border-[#e5e5e5]">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[#f5f5f5] border border-[#e5e5e5] text-xs font-medium text-[#737373]">
            <FileText className="w-3.5 h-3.5 text-[#171717]" />
            <span>Legal Agreement • {SITE_DOMAIN}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#171717]">
            Terms &amp; Conditions
          </h1>

          <p className="text-xs sm:text-sm text-[#737373] leading-relaxed max-w-2xl">
            Please read these Terms and Conditions carefully before using or purchasing from {SITE_NAME} (<span className="font-mono text-[#171717]">{SITE_DOMAIN}</span>). By accessing the website or placing an order, you agree to be legally bound by these terms.
          </p>

          <div className="text-[11px] text-[#737373] pt-1">
            Last Updated: November 2026 • Governed under the Laws of India
          </div>
        </div>

        {/* Highlights Banner */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl border border-[#e5e5e5] bg-[#fafafa] space-y-1">
            <div className="flex items-center gap-2 font-bold text-xs text-[#171717]">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Genuine Inks &amp; Goods</span>
            </div>
            <p className="text-[11px] text-[#737373] leading-relaxed">
              All branded inks are authentic OEM batch imports with verifiable packaging and standard manufacturer assurance.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-[#e5e5e5] bg-[#fafafa] space-y-1">
            <div className="flex items-center gap-2 font-bold text-xs text-[#171717]">
              <RotateCcw className="w-4 h-4 text-blue-600 shrink-0" />
              <span>7-Day Return Guarantee</span>
            </div>
            <p className="text-[11px] text-[#737373] leading-relaxed">
              Clear replacement and refund coverage for damaged, defective, or incorrect shipments delivered across India.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-[#e5e5e5] bg-[#fafafa] space-y-1">
            <div className="flex items-center gap-2 font-bold text-xs text-[#171717]">
              <CreditCard className="w-4 h-4 text-purple-600 shrink-0" />
              <span>Secure Transactions</span>
            </div>
            <p className="text-[11px] text-[#737373] leading-relaxed">
              Encrypted checkouts supporting Cash on Delivery (COD), UPI, debit/credit cards, and net banking via certified gateways.
            </p>
          </div>
        </div>

        {/* Terms Content Sections */}
        <div className="space-y-8 text-xs sm:text-sm text-[#737373] leading-relaxed">
          {/* Section 1: Acceptance */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-[#171717] flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#f5f5f5] text-[#171717] text-xs font-bold flex items-center justify-center">1</span>
              <span>Acceptance of Terms</span>
            </h2>
            <p>
              These Terms and Conditions constitute a legally binding electronic agreement between you (&ldquo;Customer&rdquo;, &ldquo;User&rdquo;, or &ldquo;You&rdquo;) and <strong className="text-[#171717]">{SITE_NAME}</strong> (&ldquo;We&rdquo;, &ldquo;Our&rdquo;, or &ldquo;Us&rdquo;), the operator of <span className="font-mono text-[#171717]">{SITE_DOMAIN}</span>.
            </p>
            <p>
              This electronic record is generated by a computer system and does not require any physical or digital signatures. If you do not agree with any part of these terms, please discontinue using the website immediately.
            </p>
          </section>

          {/* Section 2: Account Registration */}
          <section className="space-y-3 pt-4 border-t border-[#e5e5e5]">
            <h2 className="text-base sm:text-lg font-bold text-[#171717] flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#f5f5f5] text-[#171717] text-xs font-bold flex items-center justify-center">2</span>
              <span>User Account &amp; Eligibility</span>
            </h2>
            <p>
              To place orders on {SITE_NAME}, you must be at least 18 years of age or accessing under the supervision of a parent or legal guardian. When creating an account:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#171717]">
              <li>You agree to provide accurate, current, and complete personal and delivery information.</li>
              <li>You are responsible for safeguarding your login credentials and passwords.</li>
              <li>You agree to notify us immediately in the event of any unauthorized access to your account.</li>
            </ul>
          </section>

          {/* Section 3: Product Authenticity & Pricing */}
          <section className="space-y-3 pt-4 border-t border-[#e5e5e5]">
            <h2 className="text-base sm:text-lg font-bold text-[#171717] flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#f5f5f5] text-[#171717] text-xs font-bold flex items-center justify-center">3</span>
              <span>Product Authenticity, Catalog &amp; Pricing</span>
            </h2>
            <p>
              All prices displayed on {SITE_DOMAIN} are listed in Indian Rupees (INR, ₹) and include applicable Goods and Services Tax (GST) unless explicitly noted otherwise.
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#171717]">
              <li>
                <strong>Genuine Brother Inks:</strong> All Brother printer ink items (including BT5000 Cyan, Magenta, Yellow, and BTD60BK Black) listed are original manufacturer-grade consumables. Brand names and model references are used purely to identify equipment compatibility.
              </li>
              <li>
                <strong>Handcrafted Jewellery &amp; Lifestyle Items:</strong> Handcrafted accessories may exhibit slight natural variations in polish, luster, or artisanal finishing, which is the hallmark of authentic handmade goods.
              </li>
              <li>
                <strong>Pricing Errors:</strong> In the rare event of a typographical or system pricing error, {SITE_NAME} reserves the right to cancel any orders placed at an incorrect price before dispatch and issue a complete refund.
              </li>
            </ul>
          </section>

          {/* Section 4: Orders & Payment Terms */}
          <section className="space-y-3 pt-4 border-t border-[#e5e5e5]">
            <h2 className="text-base sm:text-lg font-bold text-[#171717] flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#f5f5f5] text-[#171717] text-xs font-bold flex items-center justify-center">4</span>
              <span>Order Confirmation &amp; Payment Methods</span>
            </h2>
            <p>
              An order placed by a customer constitutes an offer to purchase. Order acceptance is confirmed once your parcel is packed and an official dispatch invoice with tracking number is generated.
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#171717]">
              <li>
                <strong>Cash on Delivery (COD):</strong> Available for eligible pin codes across India. The exact cash/UPI amount must be handed to the delivery courier agent upon parcel handover.
              </li>
              <li>
                <strong>Online Payments:</strong> Processed through RBI-compliant, 256-bit SSL encrypted payment gateways. We do not store banking passwords, OTPs, or card security numbers.
              </li>
            </ul>
          </section>

          {/* Section 5: Shipping & Delivery Guidelines */}
          <section className="space-y-3 pt-4 border-t border-[#e5e5e5]">
            <h2 className="text-base sm:text-lg font-bold text-[#171717] flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#f5f5f5] text-[#171717] text-xs font-bold flex items-center justify-center">5</span>
              <span>Shipping, Delivery &amp; Risk of Loss</span>
            </h2>
            <p>
              We ship orders through reputed express courier networks. Standard delivery transit times are typically <strong>2 to 5 business days</strong> for metro cities and <strong>4 to 7 business days</strong> for non-metro/regional destinations.
            </p>
            <p>
              Title and risk of loss for products pass to you upon successful delivery handover by the courier partner to the address specified in your order.
            </p>
          </section>

          {/* Section 6: Returns, Replacements & Refunds */}
          <section className="space-y-3 pt-4 border-t border-[#e5e5e5]">
            <h2 className="text-base sm:text-lg font-bold text-[#171717] flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#f5f5f5] text-[#171717] text-xs font-bold flex items-center justify-center">6</span>
              <span>7-Day Return &amp; Refund Guarantee</span>
            </h2>
            <p>
              We offer a transparent 7-day return policy from the date of package delivery. If you receive a product that is damaged in transit, defective, or mismatching your order:
            </p>
            <p>
              Please notify us within 7 days of delivery. For full details on return eligibility, pickup procedures, and refund timelines, please review our comprehensive{' '}
              <Link href="/return-policy" className="text-blue-700 underline font-semibold">
                Return &amp; Refund Policy
              </Link>.
            </p>
          </section>

          {/* Section 7: Intellectual Property */}
          <section className="space-y-3 pt-4 border-t border-[#e5e5e5]">
            <h2 className="text-base sm:text-lg font-bold text-[#171717] flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#f5f5f5] text-[#171717] text-xs font-bold flex items-center justify-center">7</span>
              <span>Intellectual Property &amp; Trademarks</span>
            </h2>
            <p>
              All content on {SITE_DOMAIN} — including text, logos, icons, graphics, catalog layouts, and software — is the proprietary property of {SITE_NAME} and protected by Indian copyright and intellectual property legislation.
            </p>
            <p className="text-[11px] text-[#737373]">
              <em>Disclaimer:</em> &ldquo;Brother&rdquo; and specific printer model numbers (e.g. DCP-T510W, BT5000, BTD60BK) are registered trademarks of Brother Industries, Ltd. Their use on this website is strictly nominative for the descriptive purpose of indicating consumable compatibility.
            </p>
          </section>

          {/* Section 8: Limitation of Liability */}
          <section className="space-y-3 pt-4 border-t border-[#e5e5e5]">
            <h2 className="text-base sm:text-lg font-bold text-[#171717] flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#f5f5f5] text-[#171717] text-xs font-bold flex items-center justify-center">8</span>
              <span>Limitation of Liability</span>
            </h2>
            <p>
              To the maximum extent permitted by applicable Indian law, {SITE_NAME} shall not be liable for any indirect, incidental, or consequential damages resulting from the use or inability to use the products or website. In all circumstances, our maximum aggregate liability shall be strictly limited to the purchase price paid for the specific order under dispute.
            </p>
          </section>

          {/* Section 9: Governing Law & Jurisdiction */}
          <section className="space-y-3 pt-4 border-t border-[#e5e5e5]">
            <h2 className="text-base sm:text-lg font-bold text-[#171717] flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#f5f5f5] text-[#171717] text-xs font-bold flex items-center justify-center">9</span>
              <span>Governing Law &amp; Jurisdiction</span>
            </h2>
            <p>
              These Terms and Conditions shall be governed by and construed in accordance with the laws of the Republic of India. Any legal dispute, controversy, or claim arising out of or in connection with transactions on {SITE_DOMAIN} shall be subject to the exclusive jurisdiction of the competent courts in <strong>Mumbai, Maharashtra, India</strong>.
            </p>
          </section>

          {/* Section 10: Contact Us */}
          <section className="space-y-3 pt-4 border-t border-[#e5e5e5]">
            <h2 className="text-base sm:text-lg font-bold text-[#171717] flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#f5f5f5] text-[#171717] text-xs font-bold flex items-center justify-center">10</span>
              <span>Customer Inquiries &amp; Legal Notices</span>
            </h2>
            <p>
              For legal inquiries, terms clarifications, or customer service, please reach out to:
            </p>
            <div className="p-4 rounded-xl bg-[#fafafa] border border-[#e5e5e5] text-xs space-y-1 text-[#171717]">
              <p><strong>Entity:</strong> {SITE_NAME} Internet Services</p>
              <p><strong>Official Website:</strong> <span className="font-mono">{SITE_DOMAIN}</span></p>
              <p><strong>Email:</strong> <a href={`mailto:${CONTACT_EMAIL}`} className="text-blue-700 underline font-mono">{CONTACT_EMAIL}</a></p>
              <p><strong>Helpline:</strong> <span className="font-mono">{CONTACT_PHONE}</span> (Mon - Sat: 9:00 AM - 8:00 PM IST)</p>
              <p><strong>Address:</strong> {ADDRESS}</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

