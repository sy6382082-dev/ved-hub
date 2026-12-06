import { prisma } from '@/lib/db';

/**
 * src/lib/otp-store.ts
 * Persistent DB-backed OTP storage for serverless deployments with in-memory fallback.
 */

interface OtpRecord {
  otp: string;
  expiresAt: number;
  attempts: number;
}

const otpMap = new Map<string, OtpRecord>();

function normalizeKey(identifier: string): string {
  return identifier.trim().toLowerCase();
}

export async function saveOtp(identifier: string, otp: string, ttlSeconds = 300): Promise<void> {
  const key = normalizeKey(identifier);
  const cleanOtp = otp.trim();
  const expiresAtDate = new Date(Date.now() + ttlSeconds * 1000);

  try {
    await prisma.emailOtp.upsert({
      where: { id: key },
      update: {
        otp: cleanOtp,
        expiresAt: expiresAtDate,
        attempts: 0,
      },
      create: {
        id: key,
        otp: cleanOtp,
        expiresAt: expiresAtDate,
        attempts: 0,
      },
    });
    return;
  } catch (err) {
    console.warn('[otp-store] Falling back to memory store:', err);
  }

  otpMap.set(key, {
    otp: cleanOtp,
    expiresAt: expiresAtDate.getTime(),
    attempts: 0,
  });
}

export async function verifyOtp(
  identifier: string,
  inputOtp: string
): Promise<{ valid: boolean; reason?: 'NOT_FOUND' | 'EXPIRED' | 'TOO_MANY_ATTEMPTS' | 'INCORRECT' }> {
  const key = normalizeKey(identifier);
  const cleanInput = inputOtp.trim();

  try {
    const dbRecord = await prisma.emailOtp.findUnique({ where: { id: key } });
    if (dbRecord) {
      if (Date.now() > dbRecord.expiresAt.getTime()) {
        await prisma.emailOtp.delete({ where: { id: key } }).catch(() => {});
        return { valid: false, reason: 'EXPIRED' };
      }

      if (dbRecord.attempts >= 5) {
        await prisma.emailOtp.delete({ where: { id: key } }).catch(() => {});
        return { valid: false, reason: 'TOO_MANY_ATTEMPTS' };
      }

      if (dbRecord.otp === cleanInput) {
        await prisma.emailOtp.delete({ where: { id: key } }).catch(() => {});
        return { valid: true };
      }

      await prisma.emailOtp.update({
        where: { id: key },
        data: { attempts: { increment: 1 } },
      });
      return { valid: false, reason: 'INCORRECT' };
    }
  } catch (err) {
    console.warn('[otp-store] Falling back to memory verify:', err);
  }

  const record = otpMap.get(key);
  if (!record) {
    return { valid: false, reason: 'NOT_FOUND' };
  }

  if (Date.now() > record.expiresAt) {
    otpMap.delete(key);
    return { valid: false, reason: 'EXPIRED' };
  }

  if (record.attempts >= 5) {
    otpMap.delete(key);
    return { valid: false, reason: 'TOO_MANY_ATTEMPTS' };
  }

  record.attempts += 1;

  if (record.otp === cleanInput) {
    otpMap.delete(key);
    return { valid: true };
  }

  return { valid: false, reason: 'INCORRECT' };
}
