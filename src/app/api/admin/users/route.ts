import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin';
import { prisma } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { validateEmail } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const adminUsers = await prisma.user.findMany({
      where: { role: 'ADMIN' },
      select: {
        id: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
        profile: {
          select: {
            firstName: true,
            lastName: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    const formatted = adminUsers.map((u) => ({
      id: u.id,
      email: u.email,
      phone: u.phone,
      role: u.role,
      fullName: [u.profile?.firstName, u.profile?.lastName].filter(Boolean).join(' ') || 'Admin User',
      firstName: u.profile?.firstName || '',
      lastName: u.profile?.lastName || '',
      createdAt: u.createdAt.toISOString(),
      isCurrentAdmin: u.id === auth.user.id,
    }));

    return NextResponse.json({ success: true, users: formatted });
  } catch (error) {
    console.error('[GET /api/admin/users] Error:', error);
    return NextResponse.json({ error: 'Failed to fetch admin users' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const body = (await req.json()) as {
      email?: string;
      password?: string;
      firstName?: string;
      lastName?: string;
      phone?: string;
    };

    const { email, password, firstName, lastName, phone } = body;

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Valid email address is required' }, { status: 400 });
    }

    const emailErr = validateEmail(email);
    if (emailErr) {
      return NextResponse.json({ error: emailErr }, { status: 400 });
    }

    if (!password || typeof password !== 'string' || password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters long' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if user already exists
    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      if (existing.role === 'ADMIN') {
        return NextResponse.json(
          { error: `An administrator account with email "${normalizedEmail}" already exists.` },
          { status: 409 }
        );
      }
      // If customer account exists, promote to ADMIN
      const passwordHash = await bcrypt.hash(password, 12);
      const updated = await prisma.user.update({
        where: { id: existing.id },
        data: {
          role: 'ADMIN',
          passwordHash,
          emailVerified: true,
          phone: phone ? phone.trim() : existing.phone,
          profile: {
            upsert: {
              create: {
                firstName: firstName?.trim() || 'Reseller',
                lastName: lastName?.trim() || 'Admin',
              },
              update: {
                firstName: firstName?.trim() || undefined,
                lastName: lastName?.trim() || undefined,
              },
            },
          },
        },
        include: { profile: true },
      });

      return NextResponse.json({
        success: true,
        message: 'Existing account promoted to Administrator / Reseller successfully!',
        user: {
          id: updated.id,
          email: updated.email,
          role: updated.role,
          fullName: [updated.profile?.firstName, updated.profile?.lastName].filter(Boolean).join(' '),
        },
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const newUser = await prisma.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        role: 'ADMIN',
        emailVerified: true,
        phone: phone ? phone.trim() : null,
        profile: {
          create: {
            firstName: firstName?.trim() || 'Reseller',
            lastName: lastName?.trim() || 'Admin',
          },
        },
      },
      include: { profile: true },
    });

    return NextResponse.json({
      success: true,
      message: 'New Administrator / Reseller account created successfully!',
      user: {
        id: newUser.id,
        email: newUser.email,
        role: newUser.role,
        fullName: [newUser.profile?.firstName, newUser.profile?.lastName].filter(Boolean).join(' '),
        createdAt: newUser.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error('[POST /api/admin/users] Error:', error);
    return NextResponse.json({ error: 'Failed to create admin user' }, { status: 500 });
  }
}

