import { FAQItem } from '@/types';
import { CONTACT_PHONE, CONTACT_EMAIL } from '@/lib/constants';

export const faqItems: FAQItem[] = [
  {
    id: 'faq-1',
    category: 'Shipping',
    question: 'What are the delivery timelines across India?',
    answer:
      'Standard deliveries typically take 2-4 business days for metro cities (Mumbai, Delhi NCR, Bengaluru, Hyderabad, Chennai, Kolkata, Pune) and 4-7 business days for other regions across India. All orders are packed in tamper-resistant courier packaging and shipped via trusted logistics partners including BlueDart, Delhivery, and India Post.',
  },
  {
    id: 'faq-2',
    category: 'Shipping',
    question: 'Is shipping free on VED-HUB?',
    answer:
      'Yes! We offer Free Express Shipping on all orders of ₹499 and above. For orders below ₹499, a nominal flat shipping fee of ₹49 is applied at checkout to cover courier dispatch costs.',
  },
  {
    id: 'faq-3',
    category: 'Payments & COD',
    question: 'Is Cash on Delivery (COD) available across India?',
    answer:
      'Yes! We offer Pan-India Express Dispatch with Cash on Delivery (COD) available on serviceable PIN codes across India, alongside secure Razorpay UPI, card, and Net Banking checkouts.',
  },
  {
    id: 'faq-4',
    category: 'Cancellations',
    question: 'Can I cancel an order and how do prepaid refunds work?',
    answer:
      'You can cancel your order free of charge anytime before it is dispatched from your Account Orders page. For cancelled prepaid orders, refunds are automatically processed back to your original payment method via Razorpay within 3 to 7 business days.',
  },
  {
    id: 'faq-5',
    category: 'Support',
    question: 'What if my package arrives damaged in transit?',
    answer:
      `All orders are packed in tamper-resistant protective packaging. If a parcel is damaged during courier transit, please contact ${CONTACT_EMAIL} or ${CONTACT_PHONE} (Mon - Sat: 9:00 AM - 8:00 PM IST) within 48 hours of delivery with your Order Number and parcel photos/unboxing video.`,
  },
  {
    id: 'faq-6',
    category: 'Authenticity',
    question: 'Are all Brother printer inks and cartridges 100% genuine OEM?',
    answer:
      'Yes, absolutely. We source original Brother consumables (BT5000 Cyan, Magenta, Yellow, and BTD60BK Black) directly with factory tamper-evident security holograms, verified batch numbers, and manufacturer warranty coverage. We do not sell refilled, remanufactured, or counterfeit cartridges.',
  },
  {
    id: 'faq-7',
    category: 'Payments',
    question: 'What payment methods does VED-HUB accept?',
    answer:
      'We support all major Indian payment methods secured by Razorpay: UPI (Google Pay, PhonePe, Paytm, BHIM), RuPay, Visa, MasterCard, Net Banking across 50+ Indian banks, and Cash on Delivery (COD) on eligible orders.',
  },
  {
    id: 'faq-8',
    category: 'Invoicing & Tax',
    question: 'Are prices inclusive of GST? Can I download a Tax Invoice?',
    answer:
      'Yes! All prices listed on VED-HUB are inclusive of 18% Goods and Services Tax (GST). Immediately after placing your order, an official GST Tax Invoice is available for 1-click PDF download on your Order Confirmation screen and under your Account Orders page. A copy is also emailed from support@ved-hub.in.',
  },
  {
    id: 'faq-9',
    category: 'Support',
    question: 'Who do I contact for customer support or order escalation?',
    answer:
      `For any order queries, tracking updates, or support assistance, our dedicated customer support team is available via email at ${CONTACT_EMAIL} or by calling our customer helpline at ${CONTACT_PHONE} (Mon-Sat, 9:00 AM - 8:00 PM IST). We respond to all queries promptly.`,
  },
];
