import { FAQItem } from '@/types';
import { CONTACT_PHONE, CONTACT_EMAIL, GRIEVANCE_OFFICER } from '@/lib/constants';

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
    category: 'Returns',
    question: 'What is your 7-day return and replacement policy?',
    answer:
      'Every order is backed by our 7-Day Return and Replacement Guarantee. If any product arrives damaged in transit, defective, or mismatching your order, you can initiate a return or free replacement within 7 calendar days of delivery. Ink bottles must be factory-sealed and uninstalled, and jewellery must be in original condition with tags intact.',
  },
  {
    id: 'faq-4',
    category: 'Refunds',
    question: 'How do refunds get processed and what is the timeline?',
    answer:
      'Once a returned package is collected and verified by our warehouse team, refunds are approved immediately. The amount is automatically refunded back to your original payment method (via Razorpay for UPI, debit/credit cards, and Net Banking). Refunds typically reflect in your bank account within 5 to 7 business days. For Cash on Delivery orders, refunds are credited directly to your verified UPI ID or bank account.',
  },
  {
    id: 'faq-5',
    category: 'Returns',
    question: 'How do I request a return or replacement?',
    answer:
      `To request a return within the 7-day window, simply navigate to 'My Orders' in your account, email ${CONTACT_EMAIL}, or call our support line at ${CONTACT_PHONE} (Mon - Sat: 9:00 AM - 8:00 PM IST) with your Order Number and photo of the package. Our support team will schedule a doorstep return pickup.`,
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
    question: 'Who do I contact for customer grievances or escalation?',
    answer:
      `For any unresolved order queries or statutory compliance concerns under the Consumer Protection (E-Commerce) Rules 2020, you may contact our designated Grievance Officer: ${GRIEVANCE_OFFICER.name} (${GRIEVANCE_OFFICER.designation}) via email at ${GRIEVANCE_OFFICER.email} or by post at our registered office in Mumbai. All grievances receive formal acknowledgement within 48 hours.`,
  },
];
