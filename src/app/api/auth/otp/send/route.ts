import { NextRequest, NextResponse } from 'next/server';
import { saveOtp } from '@/lib/otp-store';
import { checkRateLimit } from '@/lib/rate-limit';
import { sendOtpEmail } from '@/lib/email';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string };
    const { email } = body;

    if (!email || typeof email !== 'string') {
      return NextResponse.json(
        { error: 'Email address is required.' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    // Rate limiting: 5 OTP requests per 10 minutes per email
    const rateLimitKey = `otp_send:${cleanEmail}`;
    const { allowed } = checkRateLimit(rateLimitKey, 5, 10 * 60 * 1000);
    if (!allowed) {
      return NextResponse.json(
        { error: 'Too many verification code requests. Please wait 10 minutes before requesting again.' },
        { status: 429 }
      );
    }

    // Generate random 6-digit OTP
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    await saveOtp(cleanEmail, generatedOtp, 300); // 5 minutes TTL

    console.info(`[AUTH OTP] Generated OTP for email: ${cleanEmail}`);

    // Send the email via Resend
    const sendResult = await sendOtpEmail({
      to: cleanEmail,
      otp: generatedOtp,
    });

    if (!sendResult.success) {
      console.error('[AUTH OTP] Email sending failed:', sendResult.error);
      return NextResponse.json(
        {
          error:
            sendResult.error ||
            'Unable to send verification email. Please verify email settings.',
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `A 6-digit verification code has been sent to ${cleanEmail}. Please check your inbox.`,
      expiresInSeconds: 300,
    });
  } catch (err) {
    console.error('[POST /api/auth/otp/send]', err);
    return NextResponse.json(
      { error: 'Failed to send verification code. Please try again.' },
      { status: 500 }
    );
  }
}
