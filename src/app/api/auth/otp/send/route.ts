import { NextRequest, NextResponse } from 'next/server';
import { saveOtp } from '@/lib/otp-store';
import { checkRateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { phone?: string };
    const { phone } = body;

    if (!phone || typeof phone !== 'string') {
      return NextResponse.json(
        { error: 'Mobile number is required.' },
        { status: 400 }
      );
    }

    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      return NextResponse.json(
        { error: 'Please enter a valid 10-digit Indian mobile number.' },
        { status: 400 }
      );
    }

    // Rate limiting: 5 OTP requests per 10 minutes per phone
    const rateLimitKey = `otp_send:${cleanPhone}`;
    const { allowed } = checkRateLimit(rateLimitKey, 5, 10 * 60 * 1000);
    if (!allowed) {
      return NextResponse.json(
        { error: 'Too many OTP requests. Please wait 10 minutes before requesting again.' },
        { status: 429 }
      );
    }

    // Generate random 6-digit OTP
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    saveOtp(cleanPhone, generatedOtp, 300); // 5 minutes TTL

    console.info(`[AUTH OTP] Generated OTP for +91 ${cleanPhone}: ${generatedOtp}`);

    return NextResponse.json({
      success: true,
      message: `OTP sent successfully to +91 ${cleanPhone}.`,
      expiresInSeconds: 300,
      // For testing and demo preview convenience
      previewOtp: generatedOtp,
    });
  } catch (err) {
    console.error('[POST /api/auth/otp/send]', err);
    return NextResponse.json(
      { error: 'Failed to send OTP. Please try again.' },
      { status: 500 }
    );
  }
}

