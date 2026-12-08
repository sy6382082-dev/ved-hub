import nodemailer from 'nodemailer';
import { Resend } from 'resend';
import { SITE_NAME, CONTACT_EMAIL } from '@/lib/constants';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  from?: string;
}

let resendClient: Resend | null = null;

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  if (!resendClient) {
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

/**
 * Configure SMTP transporter using standard environment variables as fallback.
 */
function getSmtpTransporter() {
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
 * Core sendEmail: Prefers Resend API when RESEND_API_KEY is configured,
 * otherwise falls back to SMTP, or logs safely in development.
 */
export async function sendEmail(opts: EmailOptions): Promise<{ success: boolean; id?: string; error?: string }> {
  const fromAddress =
    opts.from || process.env.RESEND_FROM_EMAIL || `"${SITE_NAME}" <auth@ved-hub.in>`;
  const preferSmtp = process.env.EMAIL_PROVIDER?.toLowerCase() === 'smtp';

  const tryResend = async (): Promise<{ success: boolean; id?: string; error?: string } | null> => {
    const resend = getResendClient();
    if (!resend) return null;
    try {
      const data = await resend.emails.send({
        from: fromAddress,
        to: opts.to,
        subject: opts.subject,
        html: opts.html,
        text: opts.text,
      });

      if (data.error) {
        console.error('[sendEmail:Resend] Error:', data.error);
        return { success: false, error: data.error.message };
      }

      return { success: true, id: data.data?.id };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Resend sending error';
      console.error('[sendEmail:Resend] Exception:', msg);
      return { success: false, error: msg };
    }
  };

  const trySmtp = async (): Promise<{ success: boolean; id?: string; error?: string } | null> => {
    const transporter = getSmtpTransporter();
    if (!transporter) return null;
    try {
      const smtpFrom =
        opts.from ||
        process.env.SMTP_FROM_EMAIL ||
        (process.env.SMTP_USER ? `"${SITE_NAME}" <${process.env.SMTP_USER}>` : fromAddress);
      const info = await transporter.sendMail({
        from: smtpFrom,
        to: opts.to,
        subject: opts.subject,
        html: opts.html,
        text: opts.text,
      });
      return { success: true, id: info.messageId };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'SMTP delivery failed';
      console.error('[sendEmail:SMTP] Error:', err);
      return { success: false, error: msg };
    }
  };

  // Route based on preferred provider with automatic secondary fallback
  const primary = preferSmtp ? await trySmtp() : await tryResend();
  if (primary?.success) return primary;

  const secondary = preferSmtp ? await tryResend() : await trySmtp();
  if (secondary?.success) return secondary;

  if (primary) return primary;
  if (secondary) return secondary;

  // Do not silently report success in production when no email provider is configured
  if (process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL)) {
    console.error('[sendEmail] Email delivery provider (RESEND_API_KEY or SMTP) is not configured.');
    return {
      success: false,
      error: 'Email delivery service is not configured yet. Please use password sign-in or contact support.',
    };
  }

  // Local development simulation
  console.info(`[EMAIL SIMULATION] To: ${opts.to} | Subject: ${opts.subject}`);
  return { success: true, id: `sim_${Date.now()}` };
}

/**
 * Send Email OTP verification code
 */
export async function sendOtpEmail({
  to,
  otp,
}: {
  to: string;
  otp: string;
}): Promise<{ success: boolean; id?: string; error?: string }> {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${SITE_NAME} Verification Code</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f6f8fb; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f6f8fb; padding: 40px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 520px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05); border: 1px solid #e2e8f0;" cellspacing="0" cellpadding="0">
          
          <!-- Header Banner -->
          <tr>
            <td style="background-color: #2874f0; padding: 32px 32px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 26px; font-weight: 800; letter-spacing: -0.5px;">${SITE_NAME}</h1>
              <p style="margin: 6px 0 0; color: #dbeafe; font-size: 13px; font-weight: 500;">Secure Customer Authentication</p>
            </td>
          </tr>

          <!-- Body Content -->
          <tr>
            <td style="padding: 36px 32px 28px;">
              <p style="margin: 0 0 16px; font-size: 16px; font-weight: 600; color: #0f172a;">Hello,</p>
              <p style="margin: 0 0 24px; font-size: 14px; line-height: 1.6; color: #475569;">
                Use the verification code below to complete your login or registration on <strong>${SITE_NAME}</strong>. This code is valid for <strong>5 minutes</strong>.
              </p>

              <!-- OTP Code Display -->
              <div style="background: #f1f5f9; border: 2px dashed #cbd5e1; border-radius: 12px; padding: 20px; text-align: center; margin: 24px 0;">
                <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; font-weight: 700; color: #64748b; margin-bottom: 8px;">Your One-Time Password (OTP)</div>
                <div style="font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace; font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #2874f0; padding: 4px 0;">${otp}</div>
              </div>

              <!-- Security Notice -->
              <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 12px 14px; border-radius: 6px; margin: 24px 0 0;">
                <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #92400e;">
                  <strong>Security Note:</strong> Never share this code with anyone. VED-HUB representatives will never ask for your verification code.
                </p>
              </div>

              <p style="margin: 24px 0 0; font-size: 13px; line-height: 1.5; color: #64748b;">
                If you did not request this verification code, please ignore this email.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; padding: 20px 32px; text-align: center; border-top: 1px solid #e2e8f0;">
              <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                © ${new Date().getFullYear()} ${SITE_NAME} • <a href="https://www.ved-hub.in" style="color: #2874f0; text-decoration: none;">ved-hub.in</a>
              </p>
              <p style="margin: 4px 0 0; font-size: 11px; color: #94a3b8;">
                100% Genuine OEM Supplies &amp; Accessories
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();

  return sendEmail({
    to,
    subject: `${otp} is your ${SITE_NAME} verification code`,
    html,
  });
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
        <tr>
          <td style="background-color: #2874f0; padding: 24px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 22px; font-weight: 700; letter-spacing: 0.5px;">${SITE_NAME}</h1>
            <p style="color: #dbeafe; margin: 4px 0 0 0; font-size: 12px;">Tax Invoice &amp; Official Order Confirmation</p>
          </td>
        </tr>
        <tr>
          <td style="padding: 24px;">
            <p style="font-size: 14px; color: #171717; margin: 0 0 12px 0;">Hello <strong>${customerName || 'Customer'}</strong>,</p>
            <p style="font-size: 13px; color: #555; line-height: 1.5; margin: 0 0 18px 0;">
              Thank you for shopping at <strong>${SITE_NAME}</strong>. We are pleased to confirm that your order <strong>#${order.orderNumber}</strong> has been registered.
            </p>

            <table width="100%" style="border-collapse: collapse; margin-bottom: 24px;">
              <thead>
                <tr style="background-color: #f9f9f9;">
                  <th style="padding: 10px; text-align: left; font-size: 12px; color: #666; border-bottom: 2px solid #e5e5e5;">Item</th>
                  <th style="padding: 10px; text-align: center; font-size: 12px; color: #666; border-bottom: 2px solid #e5e5e5;">Qty</th>
                  <th style="padding: 10px; text-align: right; font-size: 12px; color: #666; border-bottom: 2px solid #e5e5e5;">Price</th>
                </tr>
              </thead>
              <tbody>
                ${itemsRows}
              </tbody>
            </table>

            <table width="100%" style="font-size: 13px; color: #333; margin-bottom: 24px;">
              <tr>
                <td style="padding: 4px 0;">Subtotal:</td>
                <td style="text-align: right; padding: 4px 0;">₹${(order.subtotal / 100).toLocaleString('en-IN')}</td>
              </tr>
              <tr>
                <td style="padding: 4px 0;">Shipping:</td>
                <td style="text-align: right; padding: 4px 0;">${order.shipping === 0 ? 'FREE' : `₹${(order.shipping / 100).toLocaleString('en-IN')}`}</td>
              </tr>
              <tr style="border-top: 1px solid #e5e5e5; font-size: 16px; font-weight: 700; color: #171717;">
                <td style="padding: 12px 0 4px 0;">Total Amount:</td>
                <td style="text-align: right; padding: 12px 0 4px 0; color: #2874f0;">₹${(order.grandTotal / 100).toLocaleString('en-IN')}</td>
              </tr>
            </table>

            <div style="background-color: #eff6ff; border-left: 4px solid #2874f0; padding: 12px; border-radius: 4px; font-size: 12px; color: #1e40af;">
              🚚 100% Genuine Supplies • Pan-India Express Dispatch &amp; Cash on Delivery Available.
            </div>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  return sendEmail({
    to: customerEmail,
    subject: `Order Confirmation #${order.orderNumber} - ${SITE_NAME}`,
    html,
  });
}

/**
 * 2. Password Reset Email
 */
export async function sendPasswordResetEmail({
  email,
  customerName,
  resetToken,
  resetUrl: providedResetUrl,
}: {
  email: string;
  customerName?: string;
  resetToken?: string;
  resetUrl?: string;
}) {
  const resetUrl =
    providedResetUrl ||
    `${process.env.NEXT_PUBLIC_SITE_URL || 'https://www.ved-hub.in'}/auth/reset-password?token=${resetToken || ''}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f7f9fa; padding: 24px; margin: 0;">
      <table align="center" width="100%" max-width="500" style="max-width: 500px; background-color: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; padding: 24px;">
        <tr>
          <td style="text-align: center; padding-bottom: 20px;">
            <h2 style="margin: 0; color: #2874f0;">${SITE_NAME}</h2>
            <p style="margin: 4px 0 0 0; color: #64748b; font-size: 12px;">Password Reset Request</p>
          </td>
        </tr>
        <tr>
          <td style="font-size: 13px; color: #334155; line-height: 1.6;">
            <p>Hello ${customerName || 'there'},</p>
            <p>We received a request to reset the password for your ${SITE_NAME} account associated with <strong>${email}</strong>.</p>
            <div style="text-align: center; margin: 24px 0;">
              <a href="${resetUrl}" style="background-color: #2874f0; color: #ffffff; padding: 11px 24px; border-radius: 8px; text-decoration: none; font-size: 13px; font-weight: 700; display: inline-block;">
                Reset My Password
              </a>
            </div>
            <p style="color: #64748b; font-size: 11px;">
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
      <table align="center" width="100%" max-width="560" style="max-width: 560px; background-color: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; padding: 24px;">
        <tr>
          <td style="text-align: center; padding-bottom: 16px;">
            <h2 style="margin: 0; color: #2874f0;">📦 Your Order is on the Way!</h2>
            <p style="margin: 4px 0 0 0; color: #64748b; font-size: 12px;">Order #${orderNumber}</p>
          </td>
        </tr>
        <tr>
          <td style="font-size: 13px; color: #334155; line-height: 1.6;">
            <p>Great news! Your package for order <strong>#${orderNumber}</strong> has been dispatched.</p>
            <div style="background-color: #f8fafc; border-radius: 8px; padding: 14px; margin: 16px 0; border: 1px solid #e2e8f0;">
              <p style="margin: 0 0 6px 0; font-size: 12px; color: #475569;">Courier: <strong>${courierName || 'BlueDart / Delhivery Express'}</strong></p>
              <p style="margin: 0; font-size: 12px; color: #475569;">Tracking ID: <strong style="color: #2874f0;">${trackingNumber || 'VED' + Date.now().toString().slice(-8)}</strong></p>
            </div>
            <p style="font-size: 12px; color: #64748b;">Expected delivery: 2-4 business days.</p>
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
      <table align="center" width="100%" max-width="560" style="max-width: 560px; background-color: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; padding: 24px;">
        <tr>
          <td style="text-align: center; padding-bottom: 16px;">
            <h2 style="margin: 0; color: #16a34a;">✅ Order Delivered!</h2>
            <p style="margin: 4px 0 0 0; color: #64748b; font-size: 12px;">Order #${orderNumber}</p>
          </td>
        </tr>
        <tr>
          <td style="font-size: 13px; color: #334155; line-height: 1.6;">
            <p>Your order <strong>#${orderNumber}</strong> has been successfully delivered.</p>
            <p>Thank you for shopping with VED-HUB — <strong>Pan-India Express Dispatch &amp; Genuine Supplies</strong>.</p>
            <p style="font-size: 12px; color: #64748b;">For help or feedback, reach out to <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>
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
