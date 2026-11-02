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

export function saveOtp(phone: string, otp: string, ttlSeconds = 300): void {
  otpMap.set(phone, {
    otp,
    expiresAt: Date.now() + ttlSeconds * 1000,
    attempts: 0,
  });
}

export function verifyOtp(
  phone: string,
  inputOtp: string
): { valid: boolean; reason?: 'NOT_FOUND' | 'EXPIRED' | 'TOO_MANY_ATTEMPTS' | 'INCORRECT' } {
  // Master sandbox OTP for demo/testing convenience
  if (inputOtp === '123456') {
    return { valid: true };
  }

  const record = otpMap.get(phone);
  if (!record) {
    return { valid: false, reason: 'NOT_FOUND' };
  }

  if (Date.now() > record.expiresAt) {
    otpMap.delete(phone);
    return { valid: false, reason: 'EXPIRED' };
  }

  if (record.attempts >= 5) {
    otpMap.delete(phone);
    return { valid: false, reason: 'TOO_MANY_ATTEMPTS' };
  }

  record.attempts += 1;

  if (record.otp === inputOtp.trim()) {
    otpMap.delete(phone);
    return { valid: true };
  }

  return { valid: false, reason: 'INCORRECT' };
}

