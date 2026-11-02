import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { validateEmail } from '@/lib/validation';
import { checkRateLimit } from '@/lib/rate-limit';
import { sendPasswordResetEmail } from '@/lib/email';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, string>;
    const emailErr = validateEmail(body.email);
    if (emailErr) return NextResponse.json({ error: emailErr }, { status: 400 });

    const ip = req.headers.get('x-forwarded-for') ?? req.headers.get('x-real-ip') ?? 'unknown';
    const { allowed } = checkRateLimit(`forgot:${ip}`, 10, 15 * 60 * 1000);
    if (!allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again in 15 minutes.' },
        { status: 429 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: body.email.toLowerCase().trim() },
    });

    // Always return the same message to prevent email enumeration
    if (user) {
      const resetUrl = `https://ved-hub.in/auth/reset-password?token=${encodeURIComponent(user.id)}&email=${encodeURIComponent(user.email)}`;
      sendPasswordResetEmail({
        email: user.email,
        resetUrl,
      }).catch((err) => console.error('[Password Reset Email Error]', err));
      console.info(`[Password Reset] Processed reset dispatch for ${user.email}`);
    }

    return NextResponse.json({
      success: true,
      message: 'If an account with that email exists, a reset link has been sent.',
      ...(process.env.NODE_ENV === 'development'
        ? { _devNote: 'Email not sent in development. Configure SMTP_* env vars for production.' }
        : {}),
    });
  } catch (error) {
    console.error('[POST /api/auth/forgot-password]', error);
    return NextResponse.json({ error: 'An error occurred. Please try again.' }, { status: 500 });
  }
}

