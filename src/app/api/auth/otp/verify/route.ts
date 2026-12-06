import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/db';
import { verifyOtp } from '@/lib/otp-store';
import { hashPassword } from '@/lib/password';
import { createSession, sessionCookieOptions } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string; otp?: string };
    const { email, otp } = body;

    if (!email || !otp) {
      return NextResponse.json(
        { error: 'Email address and verification code are required.' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanOtp = otp.trim();

    const verification = await verifyOtp(cleanEmail, cleanOtp);
    if (!verification.valid) {
      if (verification.reason === 'EXPIRED') {
        return NextResponse.json(
          { error: 'Verification code has expired. Please request a new code.' },
          { status: 400 }
        );
      }
      if (verification.reason === 'TOO_MANY_ATTEMPTS') {
        return NextResponse.json(
          { error: 'Too many incorrect attempts. Please request a new verification code.' },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { error: 'Incorrect verification code. Please check your inbox and try again.' },
        { status: 400 }
      );
    }

    // Look for existing user by email
    let user = await prisma.user.findUnique({
      where: { email: cleanEmail },
      include: {
        profile: { select: { firstName: true, lastName: true } },
      },
    });

    // Auto-register new customer account if not present
    if (!user) {
      const generatedPass = crypto.randomUUID();
      const passwordHash = await hashPassword(generatedPass);

      // Extract a default first name from email prefix (e.g. john.doe@... -> John)
      const emailPrefix = cleanEmail.split('@')[0] || 'Customer';
      const cleanName =
        emailPrefix.charAt(0).toUpperCase() +
        emailPrefix.slice(1).replace(/[._0-9]/g, ' ').trim();

      user = await prisma.user.create({
        data: {
          email: cleanEmail,
          role: 'CUSTOMER',
          passwordHash,
          emailVerified: true,
          profile: {
            create: {
              firstName: cleanName || 'Customer',
              lastName: '',
            },
          },
        },
        include: {
          profile: { select: { firstName: true, lastName: true } },
        },
      });
    } else if (!user.emailVerified) {
      // Mark email as verified
      user = await prisma.user.update({
        where: { id: user.id },
        data: { emailVerified: true },
        include: {
          profile: { select: { firstName: true, lastName: true } },
        },
      });
    }

    // Generate JWT session cookie
    const token = await createSession({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    const opts = sessionCookieOptions();

    const response = NextResponse.json({
      success: true,
      message: 'Email verified successfully. Welcome to VED-HUB!',
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        role: user.role,
        firstName: user.profile?.firstName ?? null,
        lastName: user.profile?.lastName ?? null,
      },
    });

    response.cookies.set(opts.name, token, opts);
    return response;
  } catch (err) {
    console.error('[POST /api/auth/otp/verify]', err);
    return NextResponse.json(
      { error: 'Verification encountered an error. Please try again.' },
      { status: 500 }
    );
  }
}
