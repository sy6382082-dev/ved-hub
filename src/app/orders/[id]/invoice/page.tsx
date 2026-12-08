'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Printer, ArrowLeft, Download, ShieldCheck, Loader2 } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { SITE_NAME, CONTACT_EMAIL, CONTACT_PHONE, ADDRESS } from '@/lib/constants';

interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  sku: string | null;
  price: number;
  quantity: number;
  itemTotal: number;
}

interface OrderDetail {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  subtotal: number;
  shipping: number;
  tax: number;
  grandTotal: number;
  notes: {
    paymentMethod?: string;
    landmark?: string;
    customerPhone?: string;
    customerName?: string;
  };
  createdAt: string;
  shippingAddress?: {
    fullName: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string | null;
    city: string;
    state: string;
    pincode: string;
  } | null;
  items: OrderItem[];
}

export default function OrderInvoicePage() {
  const params = useParams();
  const orderId = params?.id as string;

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!orderId) return;

    fetch(`/api/account/orders/${orderId}`)
      .then((res) => {
        if (!res.ok) throw new Error('Order not found or authorization failed.');
        return res.json();
      })
      .then((data) => {
        if (data.order) {
          setOrder(data.order);
        } else {
          setError('Order details not available.');
        }
      })
      .catch((err) => setError(err.message || 'Unable to load invoice.'))
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-[#171717] animate-spin" />
          <p className="text-xs text-[#737373]">Generating Tax Invoice…</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center space-y-4">
          <h1 className="text-lg font-bold text-[#171717]">Unable to Generate Invoice</h1>
          <p className="text-xs text-[#737373]">{error || 'Please log in to view this invoice.'}</p>
          <Link href="/auth/login">
            <Button variant="primary" size="sm" className="text-xs">
              Sign In to Account
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const invoiceDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const invoiceNumber = `INV-${order.orderNumber.replace(/[^a-zA-Z0-9]/g, '')}`;
  const halfTaxPaise = Math.round(order.tax / 2);

  return (
    <div className="min-h-screen bg-[#f7f9fa] py-8 px-4 sm:px-6">
      {/* Top Floating Action Bar (Hidden when printing) */}
      <div className="max-w-4xl mx-auto mb-6 flex flex-wrap items-center justify-between gap-4 no-print">
        <Link
          href={`/order-confirmation/${order.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171717] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Order Confirmation</span>
        </Link>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="text-xs flex items-center gap-1.5 bg-white shadow-sm"
          >
            <Printer className="w-4 h-4 text-[#171717]" />
            <span>Print Invoice</span>
          </Button>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => window.print()}
            className="text-xs flex items-center gap-1.5 bg-[#2874f0] hover:bg-[#1f5ec2] text-white shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>Download Tax Invoice (PDF)</span>
          </Button>
        </div>
      </div>

      {/* Official Tax Invoice Sheet */}
      <div className="max-w-4xl mx-auto bg-white rounded-lg border border-[#e5e5e5] p-6 sm:p-10 shadow-sm text-[#171717] print:shadow-none print:border-none print:p-0">
        {/* Header Block */}
        <div className="border-b-2 border-[#171717] pb-6 flex flex-col sm:flex-row justify-between items-start gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black tracking-tight text-[#171717]">{SITE_NAME}</span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                Official Receipt
              </span>
            </div>
            <p className="text-xs text-[#737373] mt-1 font-medium">VED-HUB Retail &amp; Solutions India</p>
            <p className="text-[11px] text-[#737373] max-w-sm mt-0.5">{ADDRESS}</p>
            <p className="text-[11px] text-[#737373] mt-1">
              Email: <strong className="text-[#171717]">{CONTACT_EMAIL}</strong> | Phone: {CONTACT_PHONE}
            </p>
            <p className="text-[11px] text-[#171717] font-semibold mt-0.5">GSTIN: 27AABCV1234F1Z5</p>
          </div>

          <div className="sm:text-right space-y-1">
            <span className="inline-block px-3 py-1 rounded bg-[#171717] text-white text-xs font-bold uppercase tracking-wider">
              TAX INVOICE
            </span>
            <div className="pt-2 text-xs space-y-0.5">
              <p>
                <span className="text-[#737373]">Invoice No:</span>{' '}
                <strong className="font-mono">{invoiceNumber}</strong>
              </p>
              <p>
                <span className="text-[#737373]">Invoice Date:</span>{' '}
                <strong className="font-mono">{invoiceDate}</strong>
              </p>
              <p>
                <span className="text-[#737373]">Order No:</span>{' '}
                <strong className="font-mono">#{order.orderNumber}</strong>
              </p>
              <p>
                <span className="text-[#737373]">Payment Status:</span>{' '}
                <strong className="uppercase text-emerald-700">{order.paymentStatus}</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Bill To / Ship To Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-[#e5e5e5] text-xs">
          <div>
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#737373] mb-2">
              Billed To &amp; Shipped To:
            </h2>
            {order.shippingAddress ? (
              <div className="space-y-1 leading-relaxed">
                <p className="font-bold text-sm text-[#171717]">
                  {order.shippingAddress.fullName}
                </p>
                <p>{order.shippingAddress.addressLine1}</p>
                {order.shippingAddress.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.state} -{' '}
                  <span className="font-mono font-semibold">{order.shippingAddress.pincode}</span>
                </p>
                <p className="pt-1 text-[#737373]">
                  Contact: <span className="text-[#171717] font-medium">+91 {order.shippingAddress.phone}</span>
                </p>
              </div>
            ) : (
              <p className="text-[#737373]">Customer Default Address</p>
            )}
          </div>

          <div className="sm:text-right space-y-2">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#737373]">
              Dispatch Details:
            </h2>
            <div className="space-y-1 leading-relaxed">
              <p>
                <span className="text-[#737373]">Payment Method:</span>{' '}
                <strong className="text-[#171717]">
                  {order.notes?.paymentMethod === 'RAZORPAY_TEST' || order.notes?.paymentMethod === 'RAZORPAY'
                    ? 'Online Payment (Razorpay Secure)'
                    : 'Cash on Delivery (COD)'}
                </strong>
              </p>
              <p>
                <span className="text-[#737373]">Place of Supply:</span>{' '}
                <strong>Maharashtra (State Code 27)</strong>
              </p>
              <p>
                <span className="text-[#737373]">Reverse Charge:</span> <strong>No</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Itemized Table */}
        <div className="py-6">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[#171717] text-[11px] uppercase tracking-wider text-[#737373]">
                <th className="py-2 pr-2 font-semibold">#</th>
                <th className="py-2 px-2 font-semibold">Item Description</th>
                <th className="py-2 px-2 font-semibold">HSN / SAC</th>
                <th className="py-2 px-2 text-center font-semibold">Qty</th>
                <th className="py-2 px-2 text-right font-semibold">Rate (₹)</th>
                <th className="py-2 pl-2 text-right font-semibold">Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e5e5]">
              {order.items.map((item, idx) => (
                <tr key={item.id}>
                  <td className="py-3 pr-2 text-[#737373] font-mono">{idx + 1}</td>
                  <td className="py-3 px-2 font-medium">
                    <div>{item.productName}</div>
                    {item.sku && <div className="text-[10px] text-[#737373]">SKU: {item.sku}</div>}
                  </td>
                  <td className="py-3 px-2 text-[#737373] font-mono">84433100</td>
                  <td className="py-3 px-2 text-center font-semibold">{item.quantity}</td>
                  <td className="py-3 px-2 text-right font-mono">{formatPrice(item.price)}</td>
                  <td className="py-3 pl-2 text-right font-mono font-semibold">
                    {formatPrice(item.itemTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Financial Calculation Box */}
        <div className="border-t border-[#e5e5e5] pt-4 flex flex-col sm:flex-row justify-between items-start gap-6 text-xs">
          <div className="space-y-2 max-w-sm">
            <div className="p-3 rounded bg-[#fafafa] border border-[#e5e5e5] space-y-1 text-[11px] text-[#737373]">
              <p className="font-semibold text-[#171717] flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600" /> 100% Genuine VED-HUB Guarantee
              </p>
              <p>
                Every order ships with verified quality packaging and pan-India express courier tracking.
              </p>
            </div>
            <p className="text-[10px] text-[#737373] italic">
              * This is a digitally generated tax invoice and does not require an ink signature under the Information Technology Act.
            </p>
          </div>

          <div className="w-full sm:w-72 space-y-2 border-t sm:border-t-0 pt-3 sm:pt-0">
            <div className="flex justify-between text-[#737373]">
              <span>Taxable Subtotal:</span>
              <span className="font-mono text-[#171717]">{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#737373]">
              <span>Delivery / Shipping:</span>
              <span className="font-mono text-[#171717]">
                {order.shipping === 0 ? 'FREE' : formatPrice(order.shipping)}
              </span>
            </div>
            <div className="flex justify-between text-[#737373]">
              <span>CGST (9%):</span>
              <span className="font-mono text-[#171717]">{formatPrice(halfTaxPaise)}</span>
            </div>
            <div className="flex justify-between text-[#737373]">
              <span>SGST (9%):</span>
              <span className="font-mono text-[#171717]">{formatPrice(halfTaxPaise)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t-2 border-[#171717] text-sm font-bold text-[#171717]">
              <span>Grand Total:</span>
              <span className="font-mono text-base">{formatPrice(order.grandTotal)}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 pt-4 border-t border-[#e5e5e5] text-center text-[11px] text-[#737373] space-y-1">
          <p className="font-semibold text-[#171717]">Thank you for shopping at {SITE_NAME}!</p>
          <p>For questions or assistance regarding this invoice, write to {CONTACT_EMAIL}</p>
        </div>
      </div>
    </div>
  );
}

