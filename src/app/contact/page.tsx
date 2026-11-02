'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Mail,
  Phone,
  Clock,
  MapPin,
  ChevronRight,
  Send,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Package,
  RotateCcw,
  Loader2,
} from 'lucide-react';
import {
  SITE_NAME,
  SITE_DOMAIN,
  CONTACT_PHONE,
  CONTACT_EMAIL,
  CONTACT_HOURS,
  ADDRESS,
  COMPANY_NAME,
  CIN_NUMBER,
  GSTIN_NUMBER,
  GRIEVANCE_OFFICER,
} from '@/lib/constants';
import { Button } from '@/components/ui/Button';

export default function ContactPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [subject, setSubject] = useState('general');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim() || !email.trim() || !message.trim()) {
      setError('Please fill in your name, email address, and message.');
      return;
    }

    if (!email.includes('@') || !email.includes('.')) {
      setError('Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);

    // Simulate sending message
    await new Promise((resolve) => setTimeout(resolve, 800));

    setIsSubmitting(false);
    setSubmitted(true);
    setFullName('');
    setEmail('');
    setPhone('');
    setOrderNumber('');
    setMessage('');
  };

  return (
    <div className="bg-white min-h-screen text-[#171717] py-8 sm:py-12 border-b border-[#e5e5e5]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#737373]">
          <Link href="/" className="hover:text-[#171717] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#171717] font-medium">Contact Us</span>
        </nav>

        {/* Page Header */}
        <div className="space-y-3 pb-6 border-b border-[#e5e5e5]">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[#f5f5f5] border border-[#e5e5e5] text-xs font-medium text-[#737373]">
            <Mail className="w-3.5 h-3.5 text-[#171717]" />
            <span>Customer Care • {SITE_DOMAIN}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#171717]">
            Contact {SITE_NAME}
          </h1>

          <p className="text-xs sm:text-sm text-[#737373] leading-relaxed max-w-2xl">
            Have questions about an order, delivery timing, genuine Brother ink compatibility, or custom bulk orders? Our dedicated team is here to assist you.
          </p>
        </div>

        {/* Contact Information Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl border border-[#e5e5e5] bg-[#fafafa] space-y-2">
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
              <Mail className="w-4 h-4" />
            </div>
            <div className="text-xs font-bold text-[#171717]">Email Support</div>
            <p className="text-xs text-[#737373] break-all">
              <a href={`mailto:${CONTACT_EMAIL}`} className="hover:underline text-blue-700 font-medium">
                {CONTACT_EMAIL}
              </a>
            </p>
            <p className="text-[11px] text-[#737373]">Replies within 24 business hours</p>
          </div>

          <div className="p-4 rounded-xl border border-[#e5e5e5] bg-[#fafafa] space-y-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Phone className="w-4 h-4" />
            </div>
            <div className="text-xs font-bold text-[#171717]">Helpline</div>
            <p className="text-xs text-[#171717] font-mono font-medium">
              {CONTACT_PHONE}
            </p>
            <p className="text-[11px] text-[#737373]">Toll-free customer hotline</p>
          </div>

          <div className="p-4 rounded-xl border border-[#e5e5e5] bg-[#fafafa] space-y-2">
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
            <div className="text-xs font-bold text-[#171717]">Support Hours</div>
            <p className="text-xs text-[#737373] leading-tight">
              {CONTACT_HOURS}
            </p>
            <p className="text-[11px] text-[#737373]">Sunday closed for dispatch</p>
          </div>

          <div className="p-4 rounded-xl border border-[#e5e5e5] bg-[#fafafa] space-y-2">
            <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="text-xs font-bold text-[#171717]">Head Office</div>
            <p className="text-xs text-[#737373] leading-tight line-clamp-2">
              {ADDRESS}
            </p>
            <p className="text-[11px] text-[#737373]">Mumbai, Maharashtra</p>
          </div>
        </div>

        {/* Contact Form & Quick Links */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            <div className="p-6 sm:p-8 rounded-2xl border border-[#e5e5e5] bg-white space-y-6 shadow-xs">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-[#171717]">Send Us a Message</h2>
                <p className="text-xs text-[#737373]">
                  Fill out the form below and our customer experience team will respond promptly.
                </p>
              </div>

              {submitted ? (
                <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-emerald-900">Message Received!</h3>
                  <p className="text-xs text-emerald-700 max-w-md mx-auto leading-relaxed">
                    Thank you for reaching out to {SITE_NAME}. We have logged your request and a customer support specialist will reply to your email within 24 hours.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSubmitted(false)}
                    className="text-xs mt-2 border-emerald-300 text-emerald-800 hover:bg-emerald-100"
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {error && (
                    <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-600 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="fullName" className="block text-xs font-semibold text-[#171717] mb-1">
                        Your Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="fullName"
                        type="text"
                        required
                        placeholder="e.g. Rahul Sharma"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#e5e5e5] bg-white text-[#171717] outline-none focus:border-[#171717] transition-colors"
                      />
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-xs font-semibold text-[#171717] mb-1">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="email"
                        type="email"
                        required
                        placeholder="e.g. rahul@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#e5e5e5] bg-white text-[#171717] outline-none focus:border-[#171717] transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="phone" className="block text-xs font-semibold text-[#171717] mb-1">
                        Mobile Number
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        placeholder="e.g. 7977428591"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#e5e5e5] bg-white text-[#171717] outline-none focus:border-[#171717] transition-colors font-mono"
                      />
                    </div>

                    <div>
                      <label htmlFor="orderNumber" className="block text-xs font-semibold text-[#171717] mb-1">
                        Order Number (Optional)
                      </label>
                      <input
                        id="orderNumber"
                        type="text"
                        placeholder="e.g. #BRO-123456"
                        value={orderNumber}
                        onChange={(e) => setOrderNumber(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#e5e5e5] bg-white text-[#171717] outline-none focus:border-[#171717] transition-colors font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="subject" className="block text-xs font-semibold text-[#171717] mb-1">
                      Inquiry Subject
                    </label>
                    <select
                      id="subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-[#e5e5e5] bg-white text-[#171717] outline-none focus:border-[#171717] transition-colors"
                    >
                      <option value="general">General Store Inquiry</option>
                      <option value="tracking">Order Tracking &amp; Dispatch Status</option>
                      <option value="return">Return, Replacement or Refund</option>
                      <option value="compatibility">Brother Ink Printer Compatibility</option>
                      <option value="bulk">Bulk Purchase &amp; Reseller Inquiry</option>
                      <option value="feedback">Feedback / Other Questions</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-xs font-semibold text-[#171717] mb-1">
                      Your Message <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="message"
                      required
                      rows={4}
                      placeholder="Please describe how we can assist you..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-[#e5e5e5] bg-white text-[#171717] outline-none focus:border-[#171717] transition-colors resize-y"
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto font-bold text-xs flex items-center justify-center gap-2 bg-[#171717] text-white hover:bg-[#333333] h-10 px-6"
                  >
                    {isSubmitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    <span>{isSubmitting ? 'Sending Message...' : 'Submit Message'}</span>
                  </Button>
                </form>
              )}
            </div>
          </div>

          {/* Quick Resolution Sidebar */}
          <div className="space-y-4">
            <div className="p-5 rounded-2xl border border-[#e5e5e5] bg-[#fafafa] space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#171717]">
                Quick Solutions
              </h3>

              <div className="space-y-3 text-xs">
                <Link
                  href="/account/orders"
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-[#e5e5e5] hover:border-[#171717] transition-colors"
                >
                  <Package className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#171717]">Track Your Order</div>
                    <div className="text-[11px] text-[#737373]">Check live dispatch &amp; courier tracking numbers</div>
                  </div>
                </Link>

                <Link
                  href="/return-policy"
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-[#e5e5e5] hover:border-[#171717] transition-colors"
                >
                  <RotateCcw className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#171717]">7-Day Returns &amp; Refunds</div>
                    <div className="text-[11px] text-[#737373]">Read our clear replacement guidelines</div>
                  </div>
                </Link>

                <Link
                  href="/privacy"
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-[#e5e5e5] hover:border-[#171717] transition-colors"
                >
                  <HelpCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#171717]">Privacy &amp; Security</div>
                    <div className="text-[11px] text-[#737373]">Learn how we protect your personal information</div>
                  </div>
                </Link>
              </div>
            </div>

            {/* Statutory Grievance Redressal Card under E-Commerce Rules 2020 */}
            <div id="grievance" className="p-5 rounded-2xl border border-slate-300 bg-slate-50 space-y-2 text-xs text-slate-800">
              <div className="font-bold uppercase tracking-wider text-slate-900 text-[11px] flex items-center gap-1.5">
                <span>Statutory Grievance Redressal</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                In compliance with the Consumer Protection (E-Commerce) Rules, 2020:
              </p>
              <div className="pt-1 text-[11px] space-y-1 text-slate-700">
                <p><strong>Officer:</strong> {GRIEVANCE_OFFICER.name}</p>
                <p><strong>Designation:</strong> {GRIEVANCE_OFFICER.designation}</p>
                <p><strong>Email:</strong> <a href={`mailto:${GRIEVANCE_OFFICER.email}`} className="text-blue-600 underline font-medium">{GRIEVANCE_OFFICER.email}</a></p>
                <p><strong>Helpline:</strong> {GRIEVANCE_OFFICER.phone}</p>
                <p><strong>Address:</strong> {GRIEVANCE_OFFICER.address}</p>
                <p className="text-[10px] text-slate-500 pt-1 border-t border-slate-200">
                  {GRIEVANCE_OFFICER.ackTime} • {GRIEVANCE_OFFICER.resolutionTime}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/60 text-xs text-blue-900 space-y-1.5">
              <div className="font-bold">Looking for Wholesale / Reseller Bulk Orders?</div>
              <p className="text-[11px] text-blue-700 leading-relaxed">
                We supply genuine Brother ink carton cases to verified resellers and institutions across India. Mention &ldquo;Bulk Supply&rdquo; in the subject line above.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

