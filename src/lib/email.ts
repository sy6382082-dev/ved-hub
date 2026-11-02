import nodemailer from 'nodemailer';
import { SITE_NAME, CONTACT_EMAIL } from '@/lib/constants';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

/**
 * Configure SMTP transporter using standard environment variables.
 * Compatible with GoDaddy, Hostinger, Google Workspace, Brevo, AWS SES, etc.
 */
function getTransporter() {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass,
    },
  });
}

/**
 * Send an email via SMTP or simulate safely in dev / unconfigured mode.
 */
export async function sendEmail(opts: EmailOptions): Promise<{ success: boolean; simulated?: boolean }> {
  const from = process.env.SMTP_FROM || `"${SITE_NAME} Support" <${CONTACT_EMAIL}>`;

  const transporter = getTransporter();
  if (!transporter) {
    console.info(`[EMAIL SIMULATION] Sent to: ${opts.to}`);
    console.info(`[EMAIL SIMULATION] Subject: ${opts.subject}`);
    console.info(`[EMAIL SIMULATION] From: ${from}`);
    console.info(`[EMAIL SIMULATION] (Configure SMTP_HOST, SMTP_USER, SMTP_PASS to deliver live emails)`);
    return { success: true, simulated: true };
  }

  try {
    await transporter.sendMail({
      from,
      to: opts.to,
      subject: opts.subject,
      html: opts.html,
      text: opts.text,
    });
    return { success: true, simulated: false };
  } catch (error) {
    console.error('[sendEmail Error]', error);
    // Never crash caller - log and return safe failure
    return { success: false };
  }
}

/**
 * 1. Order Confirmation & Tax Invoice Receipt Email
 */
export async function sendOrderConfirmationInvoiceEmail({
  customerEmail,
  customerName,
  order,
}: {
  customerEmail: string;
  customerName: string;
  order: {
    id: string;
    orderNumber: string;
    grandTotal: number;
    subtotal: number;
    shipping: number;
    tax: number;
    paymentStatus: string;
    items: Array<{
      productName: string;
      quantity: number;
      price: number;
    }>;
    shippingAddress?: {
      fullName: string;
      addressLine1: string;
      city: string;
      state: string;
      pincode: string;
    } | null;
  };
}) {
  const itemsRows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #e5e5e5; font-size: 13px; color: #171717;">
          <strong>${item.productName}</strong>
        </td>
        <td style="padding: 10px; border-bottom: 1px solid #e5e5e5; font-size: 13px; text-align: center; color: #555;">
          ${item.quantity}
        </td>
        <td style="padding: 10px; border-bottom: 1px solid #e5e5e5; font-size: 13px; text-align: right; color: #171717; font-weight: 600;">
          ₹${((item.price * item.quantity) / 100).toLocaleString('en-IN')}
        </td>
      </tr>
    `
    )
    .join('');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Tax Invoice & Order Receipt - ${order.orderNumber}</title>
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f7f9fa; margin: 0; padding: 24px;">
      <table align="center" width="100%" max-width="600" style="max-width: 600px; background-color: #ffffff; border-radius: 8px; overflow: hidden; border: 1px solid #e5e5e5; box-shadow: 0 2px 8px rgba(0,0,0,0.04);">
        <!-- Header -->
        <tr>
          <td style="background-color: #171717; padding: 24px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 22px; font-weight: 700; letter-spacing: 0.5px;">${SITE_NAME}</h1>
            <p style="color: #a3a3a3; margin: 4px 0 0 0; font-size: 12px;">Tax Invoice &amp; Official Order Confirmation</p>
          </td>
        </tr>

        <!-- Greeting -->
        <tr>
          <td style="padding: 24px;">
            <p style="font-size: 14px; color: #171717; margin: 0 0 12px 0;">Hello <strong>${customerName || 'Customer'}</strong>,</p>
            <p style="font-size: 13px; color: #555; line-height: 1.5; margin: 0 0 18px 0;">
              Thank you for shopping at <strong>${SITE_NAME}</strong>. We are pleased to confirm that your order <strong>#${order.orderNumber}</strong> has been confirmed and registered.
            </p>

            <!-- Order Meta Pill -->
            <div style="background-color: #f5f5f5; border-radius: 6px; padding: 14px; margin-bottom: 20px; font-size: 12px; color: #333;">
              <table width="100%" style="font-size: 12px;">
                <tr>
                  <td style="color: #777;">Order Number:</td>
                  <td style="font-weight: 600; text-align: right; color: #171717;">#${order.orderNumber}</td>
                </tr>
                <tr>
                  <td style="color: #777;">Payment Status:</td>
                  <td style="font-weight: 600; text-align: right; color: #16a34a; text-transform: uppercase;">${order.paymentStatus}</td>
                </tr>
                <tr>
                  <td style="color: #777;">Date:</td>
                  <td style="font-weight: 600; text-align: right; color: #171717;">${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                </tr>
              </table>
            </div>

            <!-- Items Table -->
            <table width="100%" style="border-collapse: collapse; margin-bottom: 20px;">
              <thead>
                <tr style="background-color: #fafafa; border-bottom: 2px solid #e5e5e5;">
                  <th style="padding: 8px 10px; text-align: left; font-size: 11px; text-transform: uppercase; color: #777;">Product</th>
                  <th style="padding: 8px 10px; text-align: center; font-size: 11px; text-transform: uppercase; color: #777;">Qty</th>
                  <th style="padding: 8px 10px; text-align: right; font-size: 11px; text-transform: uppercase; color: #777;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${itemsRows}
              </tbody>
            </table>

            <!-- Financials -->
            <table width="100%" style="font-size: 12px; margin-bottom: 24px; border-top: 1px solid #e5e5e5; padding-top: 10px;">
              <tr>
                <td style="color: #777; padding: 3px 0;">Subtotal:</td>
                <td style="text-align: right; font-weight: 600; color: #171717;">₹${(order.subtotal / 100).toLocaleString('en-IN')}</td>
              </tr>
              <tr>
                <td style="color: #777; padding: 3px 0;">Shipping Fee:</td>
                <td style="text-align: right; font-weight: 600; color: #171717;">${order.shipping === 0 ? 'FREE' : `₹${(order.shipping / 100).toLocaleString('en-IN')}`}</td>
              </tr>
              <tr>
                <td style="color: #777; padding: 3px 0;">GST (18% Included):</td>
                <td style="text-align: right; font-weight: 600; color: #171717;">₹${(order.tax / 100).toLocaleString('en-IN')}</td>
              </tr>
              <tr style="font-size: 15px; border-top: 2px solid #171717;">
                <td style="padding: 8px 0; font-weight: 700; color: #171717;">Grand Total:</td>
                <td style="padding: 8px 0; text-align: right; font-weight: 700; color: #171717;">₹${(order.grandTotal / 100).toLocaleString('en-IN')}</td>
              </tr>
            </table>

            <!-- Action Link -->
            <div style="text-align: center; margin: 28px 0;">
              <a href="https://ved-hub.in/order-confirmation/${order.id}" style="display: inline-block; background-color: #2874f0; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-size: 13px; font-weight: 600;">
                Download Official Tax Invoice PDF
              </a>
            </div>

            <!-- Guarantee Note -->
            <div style="background-color: #eff6ff; border: 1px solid #bfdbfe; border-radius: 6px; padding: 12px; font-size: 11px; color: #1e40af; line-height: 1.4;">
              <strong>🛡️ 7-Day Replacement &amp; Return Guarantee:</strong> Need help with your delivery or items? Contact our support team at <a href="mailto:${CONTACT_EMAIL}" style="color: #1d4ed8; font-weight: 600;">${CONTACT_EMAIL}</a> within 7 calendar days.
            </div>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background-color: #fafafa; border-top: 1px solid #e5e5e5; padding: 16px 24px; text-align: center; font-size: 11px; color: #777;">
            <p style="margin: 0 0 4px 0;">VED-HUB Retail &amp; Solutions | Mumbai, Maharashtra, India</p>
            <p style="margin: 0;">For queries, write to <a href="mailto:${CONTACT_EMAIL}" style="color: #171717;">${CONTACT_EMAIL}</a></p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  return sendEmail({
    to: customerEmail,
    subject: `Order Confirmed: #${order.orderNumber} - Tax Invoice & Receipt from ${SITE_NAME}`,
    html,
  });
}

/**
 * 2. Password Reset Email
 */
export async function sendPasswordResetEmail({
  email,
  resetUrl,
  customerName,
}: {
  email: string;
  resetUrl: string;
  customerName?: string;
}) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f7f9fa; padding: 24px; margin: 0;">
      <table align="center" width="100%" max-width="500" style="max-width: 500px; background-color: #ffffff; border-radius: 8px; border: 1px solid #e5e5e5; padding: 24px;">
        <tr>
          <td style="text-align: center; padding-bottom: 20px;">
            <h2 style="margin: 0; color: #171717;">${SITE_NAME}</h2>
            <p style="margin: 4px 0 0 0; color: #737373; font-size: 12px;">Password Reset Request</p>
          </td>
        </tr>
        <tr>
          <td style="font-size: 13px; color: #333; line-height: 1.6;">
            <p>Hello ${customerName || 'there'},</p>
            <p>We received a request to reset the password for your ${SITE_NAME} account associated with <strong>${email}</strong>.</p>
            <div style="text-align: center; margin: 24px 0;">
              <a href="${resetUrl}" style="background-color: #171717; color: #ffffff; padding: 11px 22px; border-radius: 6px; text-decoration: none; font-size: 13px; font-weight: 600;">
                Reset My Password
              </a>
            </div>
            <p style="color: #737373; font-size: 11px;">
              This link is valid for 1 hour. If you did not make this request, you can safely ignore this email.
            </p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  return sendEmail({
    to: email,
    subject: `Reset your ${SITE_NAME} account password`,
    html,
  });
}

/**
 * 3. Order Shipped Notification
 */
export async function sendOrderShippedEmail({
  customerEmail,
  orderNumber,
  courierName,
  trackingNumber,
}: {
  customerEmail: string;
  orderNumber: string;
  courierName?: string;
  trackingNumber?: string;
}) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f7f9fa; padding: 24px; margin: 0;">
      <table align="center" width="100%" max-width="560" style="max-width: 560px; background-color: #ffffff; border-radius: 8px; border: 1px solid #e5e5e5; padding: 24px;">
        <tr>
          <td style="text-align: center; padding-bottom: 16px;">
            <h2 style="margin: 0; color: #171717;">📦 Your Order is on the Way!</h2>
            <p style="margin: 4px 0 0 0; color: #737373; font-size: 12px;">Order #${orderNumber}</p>
          </td>
        </tr>
        <tr>
          <td style="font-size: 13px; color: #333; line-height: 1.6;">
            <p>Great news! Your package for order <strong>#${orderNumber}</strong> has been handed over to our delivery partner.</p>
            <div style="background-color: #f5f5f5; border-radius: 6px; padding: 14px; margin: 16px 0;">
              <p style="margin: 0 0 6px 0; font-size: 12px; color: #666;">Courier: <strong>${courierName || 'BlueDart / Delhivery Express'}</strong></p>
              <p style="margin: 0; font-size: 12px; color: #666;">Tracking ID: <strong style="color: #2874f0;">${trackingNumber || 'VED' + Date.now().toString().slice(-8)}</strong></p>
            </div>
            <p style="font-size: 12px; color: #555;">Expected delivery: 2-4 business days.</p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  return sendEmail({
    to: customerEmail,
    subject: `Your order #${orderNumber} has been shipped! - ${SITE_NAME}`,
    html,
  });
}

/**
 * 4. Order Delivered Notification
 */
export async function sendOrderDeliveredEmail({
  customerEmail,
  orderNumber,
}: {
  customerEmail: string;
  orderNumber: string;
}) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f7f9fa; padding: 24px; margin: 0;">
      <table align="center" width="100%" max-width="560" style="max-width: 560px; background-color: #ffffff; border-radius: 8px; border: 1px solid #e5e5e5; padding: 24px;">
        <tr>
          <td style="text-align: center; padding-bottom: 16px;">
            <h2 style="margin: 0; color: #16a34a;">✅ Order Delivered!</h2>
            <p style="margin: 4px 0 0 0; color: #737373; font-size: 12px;">Order #${orderNumber}</p>
          </td>
        </tr>
        <tr>
          <td style="font-size: 13px; color: #333; line-height: 1.6;">
            <p>Your order <strong>#${orderNumber}</strong> has been successfully delivered.</p>
            <p>We hope you love your purchase! If you need any assistance, remember that all purchases are covered by our <strong>7-Day Replacement Guarantee</strong>.</p>
            <p style="font-size: 12px; color: #737373;">For help or feedback, reach out to <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  return sendEmail({
    to: customerEmail,
    subject: `Delivered: Your order #${orderNumber} has arrived - ${SITE_NAME}`,
    html,
  });
}

