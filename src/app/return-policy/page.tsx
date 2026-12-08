import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Truck,
  Banknote,
  PackageCheck,
  CreditCard,
  Mail,
  Phone,
  Clock,
  MapPin,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import {
  SITE_NAME,
  CONTACT_PHONE,
  CONTACT_EMAIL,
  CONTACT_HOURS,
  ADDRESS,
} from '@/lib/constants';

export const metadata: Metadata = {
  title: `Shipping, Cancellation & Store Policy | ${SITE_NAME}`,
  description:
    'Read the official shipping, Cash on Delivery, cancellation, and customer support policy for VED-HUB.',
};

export default function ReturnPolicyPage() {
  return (
    <div className="bg-white min-h-screen text-[#171717] py-8 sm:py-12 border-b border-[#e5e5e5]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#737373]">
          <Link href="/" className="hover:text-[#171717] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#171717] font-medium">Shipping &amp; Store Policy</span>
        </nav>

        {/* Page Header */}
        <div className="space-y-3 pb-6 border-b border-[#e5e5e5]">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[#f5f5f5] border border-[#e5e5e5] text-xs font-medium text-[#737373]">
            <Truck className="w-3.5 h-3.5 text-[#171717]" />
            <span>Pan-India Express Dispatch &amp; Cash on Delivery</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#171717]">
            Shipping, Cancellation &amp; Store Policy
          </h1>
          <p className="text-xs sm:text-sm text-[#737373] leading-relaxed max-w-2xl">
            At {SITE_NAME}, we focus on fast pan-India dispatch, genuine quality-verified supplies, and convenient Cash on Delivery &amp; online payments.
          </p>
          <div className="text-[11px] text-[#737373] pt-1">
            Effective Date: October 2026 • Applicable domain: <span className="font-mono text-[#171717]">ved-hub.in</span>
          </div>
        </div>

        {/* 4 Summary Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-[#fafafa] border border-[#e5e5e5] space-y-2">
            <div className="flex items-center gap-2 text-[#171717]">
              <Truck className="w-4 h-4" />
              <h3 className="font-semibold text-xs uppercase tracking-wider">Express Dispatch</h3>
            </div>
            <p className="text-xs text-[#737373] leading-relaxed">
              Pan-India courier shipping with live tracking from dispatch to doorstep delivery.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-[#fafafa] border border-[#e5e5e5] space-y-2">
            <div className="flex items-center gap-2 text-[#171717]">
              <Banknote className="w-4 h-4" />
              <h3 className="font-semibold text-xs uppercase tracking-wider">Cash on Delivery</h3>
            </div>
            <p className="text-xs text-[#737373] leading-relaxed">
              Pay conveniently via COD on eligible pin codes or UPI, cards, and net banking.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-[#fafafa] border border-[#e5e5e5] space-y-2">
            <div className="flex items-center gap-2 text-[#171717]">
              <PackageCheck className="w-4 h-4" />
              <h3 className="font-semibold text-xs uppercase tracking-wider">Verified Packing</h3>
            </div>
            <p className="text-xs text-[#737373] leading-relaxed">
              Every order is inspected and packed in tamper-resistant protective packaging.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-[#fafafa] border border-[#e5e5e5] space-y-2">
            <div className="flex items-center gap-2 text-[#171717]">
              <CreditCard className="w-4 h-4" />
              <h3 className="font-semibold text-xs uppercase tracking-wider">Pre-Ship Cancel</h3>
            </div>
            <p className="text-xs text-[#737373] leading-relaxed">
              Cancel free before dispatch; prepaid cancellations refund within 5–7 business days.
            </p>
          </div>
        </div>

        {/* Policy Body */}
        <div className="space-y-8 text-xs sm:text-sm text-[#737373] leading-relaxed">
          {/* Section 1 */}
          <section className="space-y-3 pb-6 border-b border-[#e5e5e5]">
            <h2 className="text-base sm:text-lg font-bold text-[#171717] flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#171717] text-white text-xs flex items-center justify-center font-mono">1</span>
              Pan-India Express Dispatch &amp; Delivery Timelines
            </h2>
            <p>
              Orders of <strong>₹499 and above</strong> qualify for Free Express Delivery across India. Orders under ₹499 carry a flat ₹49 shipping fee.
            </p>
            <div className="p-3.5 rounded-md bg-[#fafafa] border border-[#e5e5e5] text-xs space-y-1.5 text-[#171717]">
              <p className="font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#171717]" />
                Standard Delivery Window
              </p>
              <p className="text-[#737373]">
                Deliveries typically arrive within <strong>2 to 4 business days</strong> in metro cities and <strong>4 to 7 business days</strong> across other serviceable PIN codes in India. Live tracking is available inside your Account Orders page.
              </p>
            </div>
          </section>

          {/* Section 2 */}
          <section className="space-y-3 pb-6 border-b border-[#e5e5e5]">
            <h2 className="text-base sm:text-lg font-bold text-[#171717] flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#171717] text-white text-xs flex items-center justify-center font-mono">2</span>
              Cash on Delivery (COD) &amp; Online Payments
            </h2>
            <p>
              We accept <strong>Cash on Delivery (COD)</strong> on serviceable Indian PIN codes as well as encrypted online payments via <strong>Razorpay</strong> (UPI, credit/debit cards, and net banking).
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>COD Handover:</strong> Please pay the exact order total via cash or courier UPI at the time of delivery.
              </li>
              <li>
                <strong>Genuine Supplies:</strong> Every product is packed factory-sealed and checked before courier handover.
              </li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="space-y-3 pb-6 border-b border-[#e5e5e5]">
            <h2 className="text-base sm:text-lg font-bold text-[#171717] flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#171717] text-white text-xs flex items-center justify-center font-mono">3</span>
              Order Cancellations Before Dispatch
            </h2>
            <p>
              You can cancel your order free of charge at any time before it is dispatched by visiting your{' '}
              <Link href="/account/orders" className="text-[#171717] underline font-medium">
                Account Orders
              </Link>{' '}
              page. Once an order has been handed over to the courier and marked shipped, it cannot be cancelled online.
            </p>
          </section>

          {/* Section 4 */}
          <section className="space-y-3 pb-6 border-b border-[#e5e5e5]">
            <h2 className="text-base sm:text-lg font-bold text-[#171717] flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#171717] text-white text-xs flex items-center justify-center font-mono">4</span>
              Transit Damage &amp; Order Support
            </h2>
            <p>
              All sales are final once delivered. If a shipment arrives physically damaged, leaking, or with missing items from transit, please contact our support team within <strong>48 hours of delivery</strong> with your Order ID, clear parcel photos, and an unboxing video so our team can assist you.
            </p>
          </section>

          {/* Section 5 */}
          <section className="space-y-3 pb-6 border-b border-[#e5e5e5]">
            <h2 className="text-base sm:text-lg font-bold text-[#171717] flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#171717] text-white text-xs flex items-center justify-center font-mono">5</span>
              Refund Timelines for Cancelled Prepaid Orders
            </h2>
            <p>
              For prepaid orders cancelled prior to dispatch (or approved support refunds), amounts are settled back to your original payment source via <strong>Razorpay</strong>:
            </p>
            <div className="overflow-x-auto border border-[#e5e5e5] rounded-lg mt-2">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#fafafa] border-b border-[#e5e5e5] text-[#171717]">
                  <tr>
                    <th className="p-3 font-semibold">Original Payment Mode</th>
                    <th className="p-3 font-semibold">Refund Destination</th>
                    <th className="p-3 font-semibold">Estimated Reflection Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e5e5]">
                  <tr>
                    <td className="p-3 font-medium text-[#171717]">UPI (Google Pay, PhonePe, Paytm)</td>
                    <td className="p-3">Original linked bank account via UPI</td>
                    <td className="p-3 font-medium text-[#171717]">3 to 5 business days</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-medium text-[#171717]">Credit / Debit Card &amp; Net Banking</td>
                    <td className="p-3">Original card or originating bank account</td>
                    <td className="p-3 font-medium text-[#171717]">5 to 7 business days</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 6 */}
          <section className="space-y-4">
            <h2 className="text-base sm:text-lg font-bold text-[#171717] flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#171717] text-white text-xs flex items-center justify-center font-mono">6</span>
              Contact Customer Support
            </h2>
            <p>
              For shipping inquiries, pre-dispatch cancellations, or order assistance, reach out to our team:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="p-4 rounded-lg bg-[#fafafa] border border-[#e5e5e5] space-y-2">
                <div className="flex items-center gap-2 text-[#171717]">
                  <Mail className="w-4 h-4" />
                  <span className="font-semibold text-xs uppercase tracking-wider">Email Support</span>
                </div>
                <p className="text-xs text-[#171717] font-medium">{CONTACT_EMAIL}</p>
                <p className="text-[11px] text-[#737373]">
                  Include your Order ID in the email subject for fastest resolution.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-[#fafafa] border border-[#e5e5e5] space-y-2">
                <div className="flex items-center gap-2 text-[#171717]">
                  <Phone className="w-4 h-4" />
                  <span className="font-semibold text-xs uppercase tracking-wider">Telephone Support</span>
                </div>
                <p className="text-xs text-[#171717] font-medium">{CONTACT_PHONE}</p>
                <p className="text-[11px] text-[#737373] flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {CONTACT_HOURS}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-white border border-[#e5e5e5] text-xs text-[#737373] flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#171717] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#171717] block">Dispatch &amp; Registered Office</span>
                <p>{ADDRESS}</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
