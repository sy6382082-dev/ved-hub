import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ShieldCheck,
  Lock,
  Eye,
  FileText,
  Cookie,
  UserCheck,
  ChevronRight,
  HelpCircle,
  Mail,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import {
  SITE_NAME,
  SITE_DOMAIN,
  CONTACT_PHONE,
  CONTACT_EMAIL,
  ADDRESS,
} from '@/lib/constants';

export const metadata: Metadata = {
  title: `Privacy Policy | ${SITE_NAME} - ${SITE_DOMAIN}`,
  description:
    `Official Privacy Policy for ${SITE_NAME} (${SITE_DOMAIN}). Learn how we protect your personal information, handle cookies, adhere to Google AdSense advertising policies, and comply with Indian IT & DPDP laws.`,
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-white min-h-screen text-[#171717] py-8 sm:py-12 border-b border-[#e5e5e5]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#737373]">
          <Link href="/" className="hover:text-[#171717] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#171717] font-medium">Privacy Policy</span>
        </nav>

        {/* Page Header */}
        <div className="space-y-3 pb-6 border-b border-[#e5e5e5]">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[#f5f5f5] border border-[#e5e5e5] text-xs font-medium text-[#737373]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#171717]" />
            <span>Data Protection &amp; Advertising Compliance</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#171717]">
            Privacy Policy
          </h1>

          <p className="text-xs sm:text-sm text-[#737373] leading-relaxed max-w-2xl">
            This Privacy Policy describes how {SITE_NAME} (<span className="font-mono text-[#171717]">{SITE_DOMAIN}</span>) collects, uses, stores, and protects your personal data when you visit our website, register an account, or place orders.
          </p>

          <div className="text-[11px] text-[#737373] pt-1">
            Last Updated: November 2026 • Effective for all users of <span className="font-mono text-[#171717]">{SITE_DOMAIN}</span>
          </div>
        </div>

        {/* Policy Notice Box */}
        <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900 leading-relaxed space-y-1">
          <div className="font-bold flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-blue-700 shrink-0" />
            <span>Commitment to Your Privacy &amp; Data Security</span>
          </div>
          <p className="text-blue-800 text-[11px]">
            We value your trust. We do not sell, rent, or trade your personal information to third parties for marketing purposes without your explicit consent. All payment details are processed through secure, encrypted, PCI-DSS certified payment gateways.
          </p>
        </div>

        {/* Policy Content Sections */}
        <div className="space-y-8 text-xs sm:text-sm text-[#737373] leading-relaxed">
          {/* Section 1: Information We Collect */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-[#171717] flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#f5f5f5] text-[#171717] text-xs font-bold flex items-center justify-center">1</span>
              <span>Information We Collect</span>
            </h2>
            <p>
              When you browse, register, or order from <strong className="text-[#171717]">{SITE_DOMAIN}</strong>, we may collect the following categories of information:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#171717]">
              <li>
                <strong>Personal Identification Data:</strong> Full name, email address, contact phone number, and delivery addresses provided during account registration or checkout.
              </li>
              <li>
                <strong>Order &amp; Transaction Information:</strong> Items purchased, order numbers, transaction dates, invoices, and chosen payment methods (e.g., Cash on Delivery, UPI, Cards, Net Banking). <em>Note: We do not store sensitive credit/debit card numbers or CVVs on our servers.</em>
              </li>
              <li>
                <strong>Device &amp; Log Data:</strong> Internet Protocol (IP) address, browser type, operating system, referring URLs, pages viewed, time spent on pages, and network diagnostic timestamps.
              </li>
              <li>
                <strong>Communications:</strong> Inquiries, customer support messages, emails, or helpline correspondence sent to our support desk.
              </li>
            </ul>
          </section>

          {/* Section 2: How We Use Your Information */}
          <section className="space-y-3 pt-4 border-t border-[#e5e5e5]">
            <h2 className="text-base sm:text-lg font-bold text-[#171717] flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#f5f5f5] text-[#171717] text-xs font-bold flex items-center justify-center">2</span>
              <span>How We Use Your Information</span>
            </h2>
            <p>
              We process your personal data strictly for lawful e-commerce operations, including:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#171717]">
              <li>Fulfilling, packaging, and dispatching your product orders via trusted courier partners.</li>
              <li>Sending essential order confirmations, shipping tracking updates, and invoices.</li>
              <li>Providing customer support, handling 7-day return/replacement requests, and resolving inquiries.</li>
              <li>Preventing fraudulent transactions and ensuring overall website security.</li>
              <li>Complying with statutory legal obligations under Indian taxation (GST) and e-commerce consumer laws.</li>
            </ul>
          </section>

          {/* Section 3: Google AdSense & Third-Party Advertising Policy (MANDATORY FOR ADSENSE) */}
          <section className="space-y-3 pt-4 border-t border-[#e5e5e5] bg-amber-50/50 p-5 rounded-2xl border border-amber-200">
            <h2 className="text-base sm:text-lg font-bold text-amber-950 flex items-center gap-2">
              <Cookie className="w-5 h-5 text-amber-700 shrink-0" />
              <span>3. Google AdSense &amp; Third-Party Advertising Policy</span>
            </h2>
            <p className="text-xs text-amber-900 leading-relaxed">
              This website uses <strong>Google AdSense</strong> to display relevant advertisements to visitors. To ensure full compliance with Google AdSense program policies, please note the following:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-xs text-amber-950">
              <li>
                <strong>Third-Party Vendors &amp; Cookies:</strong> Third-party vendors, including Google, use cookies to serve ads based on a user&apos;s prior visits to this website (<span className="font-mono font-semibold">{SITE_DOMAIN}</span>) or other websites on the Internet.
              </li>
              <li>
                <strong>DoubleClick DART Cookie:</strong> Google&apos;s use of advertising cookies enables it and its partners to serve ads to users based on their visits to our site and/or other sites on the Internet.
              </li>
              <li>
                <strong>Opting Out of Personalized Ads:</strong> Users may opt out of personalized advertising by visiting Google&apos;s Ads Settings at{' '}
                <a
                  href="https://www.google.com/settings/ads"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold underline text-blue-700 inline-flex items-center gap-0.5"
                >
                  <span>Google Ads Settings</span>
                  <ExternalLink className="w-3 h-3" />
                </a>.
              </li>
              <li>
                Alternatively, users can opt out of a third-party vendor&apos;s use of cookies for personalized advertising by visiting{' '}
                <a
                  href="https://www.aboutads.info/choices/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold underline text-blue-700 inline-flex items-center gap-0.5"
                >
                  <span>www.aboutads.info/choices</span>
                  <ExternalLink className="w-3 h-3" />
                </a>.
              </li>
            </ul>
          </section>

          {/* Section 4: Cookies & Tracking Technologies */}
          <section className="space-y-3 pt-4 border-t border-[#e5e5e5]">
            <h2 className="text-base sm:text-lg font-bold text-[#171717] flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#f5f5f5] text-[#171717] text-xs font-bold flex items-center justify-center">4</span>
              <span>Cookies &amp; Local Storage</span>
            </h2>
            <p>
              We use first-party session cookies (such as <code className="bg-[#f5f5f5] px-1 py-0.5 rounded font-mono text-xs">vedhub_session</code>) solely to authenticate user logins, preserve shopping cart contents, and maintain your wishlist.
            </p>
            <p>
              You have the ability to accept or decline cookies through your browser settings. However, disabling all functional cookies may prevent you from logging in, maintaining items in your cart, or checking out.
            </p>
          </section>

          {/* Section 5: Data Sharing & Disclosures */}
          <section className="space-y-3 pt-4 border-t border-[#e5e5e5]">
            <h2 className="text-base sm:text-lg font-bold text-[#171717] flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#f5f5f5] text-[#171717] text-xs font-bold flex items-center justify-center">5</span>
              <span>Information Sharing &amp; Third Parties</span>
            </h2>
            <p>
              We share user information only with trusted service partners required to complete our service to you:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#171717]">
              <li>
                <strong>Logistics &amp; Courier Partners:</strong> Recipient name, delivery address, and phone number are shared with our logistics partners (e.g., Delhivery, BlueDart, India Post) to ensure accurate parcel dispatch.
              </li>
              <li>
                <strong>Payment Gateways:</strong> Transaction amounts and order identifiers are securely transmitted to RBI-authorized payment processors (e.g., Razorpay) under end-to-end 256-bit TLS encryption.
              </li>
              <li>
                <strong>Legal Authorities:</strong> We may disclose information if mandated by a formal warrant, court order, or governmental law enforcement inquiry under Indian jurisdiction.
              </li>
            </ul>
          </section>

          {/* Section 6: Security & Data Retention */}
          <section className="space-y-3 pt-4 border-t border-[#e5e5e5]">
            <h2 className="text-base sm:text-lg font-bold text-[#171717] flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#f5f5f5] text-[#171717] text-xs font-bold flex items-center justify-center">6</span>
              <span>Data Protection &amp; Security Measures</span>
            </h2>
            <p>
              We implement industry-standard physical, technical, and managerial safeguards to protect your personal information against unauthorized access, loss, or alteration. All communication with <span className="font-mono text-[#171717]">{SITE_DOMAIN}</span> is secured using modern HTTPS / TLS 1.3 encryption. Passwords stored in our database are irreversibly hashed using standard bcrypt algorithms.
            </p>
          </section>

          {/* Section 7: User Rights under Indian Law */}
          <section className="space-y-3 pt-4 border-t border-[#e5e5e5]">
            <h2 className="text-base sm:text-lg font-bold text-[#171717] flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#f5f5f5] text-[#171717] text-xs font-bold flex items-center justify-center">7</span>
              <span>Your Data Rights</span>
            </h2>
            <p>
              In accordance with the Digital Personal Data Protection Act (DPDP) and IT Rules, you have the right to:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#171717]">
              <li>Access and review the personal information associated with your account at any time via <Link href="/account" className="text-blue-700 underline font-medium">My Account</Link>.</li>
              <li>Update or correct inaccurate contact details or shipping addresses.</li>
              <li>Request the closure and deletion of your user account by submitting a request to our Grievance Officer.</li>
            </ul>
          </section>

          {/* Section 8: Grievance Officer Details */}
          <section className="space-y-3 pt-4 border-t border-[#e5e5e5]">
            <h2 className="text-base sm:text-lg font-bold text-[#171717] flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#f5f5f5] text-[#171717] text-xs font-bold flex items-center justify-center">8</span>
              <span>Grievance Officer &amp; Contact Information</span>
            </h2>
            <p>
              In accordance with the Information Technology Act 2000 and the Consumer Protection (E-Commerce) Rules 2020, the contact details of the Grievance Officer for {SITE_NAME} are provided below:
            </p>
            <div className="p-4 rounded-xl bg-[#fafafa] border border-[#e5e5e5] text-xs space-y-1 text-[#171717]">
              <p><strong>Designation:</strong> Data Protection &amp; Grievance Officer</p>
              <p><strong>Entity:</strong> {SITE_NAME} Internet Services</p>
              <p><strong>Official Domain:</strong> <span className="font-mono">{SITE_DOMAIN}</span></p>
              <p><strong>Email:</strong> <a href={`mailto:${CONTACT_EMAIL}`} className="text-blue-700 underline font-mono">{CONTACT_EMAIL}</a></p>
              <p><strong>Helpline:</strong> <span className="font-mono">{CONTACT_PHONE}</span> (Mon - Sat: 9:00 AM - 8:00 PM IST)</p>
              <p><strong>Postal Address:</strong> {ADDRESS}</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

