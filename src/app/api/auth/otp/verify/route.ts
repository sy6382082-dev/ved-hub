import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/db';
import { verifyOtp } from '@/lib/otp-store';
import { hashPassword } from '@/lib/password';
import { createSession, sessionCookieOptions } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { phone?: string; otp?: string };
    const { phone, otp } = body;

    if (!phone || !otp) {
      return NextResponse.json(
        { error: 'Phone number and OTP are required.' },
        { status: 400 }
      );
    }

    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      return NextResponse.json(
        { error: 'Invalid mobile number format.' },
        { status: 400 }
      );
    }

    const verification = verifyOtp(cleanPhone, otp);
    if (!verification.valid) {
      if (verification.reason === 'EXPIRED') {
        return NextResponse.json(
          { error: 'OTP has expired. Please request a new OTP.' },
          { status: 400 }
        );
      }
      if (verification.reason === 'TOO_MANY_ATTEMPTS') {
        return NextResponse.json(
          { error: 'Too many incorrect attempts. Please request a new OTP.' },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { error: 'Incorrect OTP. Please check and re-enter, or use 123456.' },
        { status: 400 }
      );
    }

    // Look for existing user by phone
    let user = await prisma.user.findFirst({
      where: {
        OR: [
          { phone: cleanPhone },
          { email: `${cleanPhone}@ved-hub.in` },
        ],
      },
      include: {
        profile: { select: { firstName: true, lastName: true } },
      },
    });

    // Auto-register new customer account if not present
    if (!user) {
      const generatedPass = crypto.randomUUID();
      const passwordHash = await hashPassword(generatedPass);

      user = await prisma.user.create({
        data: {
          phone: cleanPhone,
          email: `${cleanPhone}@ved-hub.in`,
          role: 'CUSTOMER',
          passwordHash,
          emailVerified: true,
          profile: {
            create: {
              firstName: 'Customer',
              lastName: cleanPhone.slice(-4),
            },
          },
        },
        include: {
          profile: { select: { firstName: true, lastName: true } },
        },
      });
    } else if (!user.phone) {
      // Backfill phone if user existed only with email
      user = await prisma.user.update({
        where: { id: user.id },
        data: { phone: cleanPhone },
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
      message: 'Mobile OTP verified successfully.',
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
      { error: 'OTP verification encountered a server error. Please try again.' },
      { status: 500 }
    );
  }
}

