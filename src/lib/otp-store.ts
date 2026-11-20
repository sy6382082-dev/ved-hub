/**
 * src/lib/otp-store.ts
 * In-memory secure OTP storage with automatic TTL expiry and max-attempt guards.
 */

interface OtpRecord {
  otp: string;
  expiresAt: number;
  attempts: number;
}

const otpMap = new Map<string, OtpRecord>();

// Clean expired OTPs every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, value] of otpMap.entries()) {
      if (value.expiresAt < now) {
        otpMap.delete(key);
      }
    }
  }, 5 * 60 * 1000);
}

function normalizeKey(identifier: string): string {
  return identifier.trim().toLowerCase();
}

export function saveOtp(identifier: string, otp: string, ttlSeconds = 300): void {
  const key = normalizeKey(identifier);
  otpMap.set(key, {
    otp: otp.trim(),
    expiresAt: Date.now() + ttlSeconds * 1000,
    attempts: 0,
  });
}

export function verifyOtp(
  identifier: string,
  inputOtp: string
): { valid: boolean; reason?: 'NOT_FOUND' | 'EXPIRED' | 'TOO_MANY_ATTEMPTS' | 'INCORRECT' } {
  const key = normalizeKey(identifier);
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

  if (record.otp === inputOtp.trim()) {
    otpMap.delete(key);
    return { valid: true };
  }

  return { valid: false, reason: 'INCORRECT' };
}
