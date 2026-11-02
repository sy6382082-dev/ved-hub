'use client';

import React, { Suspense, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  Phone,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { SITE_NAME } from '@/lib/constants';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') ?? '/account';
  const { login } = useAuth();

  // Tab mode: 'phone' or 'email'
  const [authMode, setAuthMode] = useState<'phone' | 'email'>('phone');

  // Email form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Phone OTP form state
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [previewOtp, setPreviewOtp] = useState<string | null>(null);

  // Status & loading
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Countdown timer for OTP resend
  useEffect(() => {
    if (countdown <= 0) return;
    const interval = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [countdown]);

  // Handle standard email + password login
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setIsLoading(true);

    const result = await login(email.trim(), password);
    setIsLoading(false);
    if (result.success) {
      const targetUrl = redirect && redirect.startsWith('/') ? redirect : '/account';
      window.location.href = targetUrl;
    } else {
      setError(result.error ?? 'Login failed. Please verify credentials.');
    }
  };

  // Handle OTP request
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: cleanPhone }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to send OTP.');
      }

      setOtpSent(true);
      setCountdown(30);
      if (data.previewOtp) {
        setPreviewOtp(data.previewOtp);
      }
      setSuccessMsg(`OTP sent to +91 ${cleanPhone}. Enter code to continue.`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle OTP verification
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!otp.trim()) {
      setError('Please enter the 6-digit verification code.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: phone.replace(/\D/g, '').slice(-10),
          otp: otp.trim(),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Invalid OTP code.');
      }

      setSuccessMsg('Mobile verified! Redirecting…');
      setTimeout(() => {
        const targetUrl = redirect && redirect.startsWith('/') ? redirect : '/account';
        window.location.href = targetUrl;
      }, 500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'OTP verification failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">
        {/* Card */}
        <div className="bg-white rounded-lg border border-[#e5e5e5] p-6 sm:p-8 space-y-5">
          {/* Logo & Headline */}
          <div className="text-center space-y-1.5">
            <Link href="/" className="inline-block">
              <span className="font-bold text-2xl tracking-tight text-[#171717]">
                {SITE_NAME}
              </span>
            </Link>
            <h1 className="text-xl font-bold text-[#171717]">Welcome to {SITE_NAME}</h1>
            <p className="text-xs text-[#737373]">
              Quick login or create account seamlessly
            </p>
          </div>

          {/* Flipkart-style Tab Switcher */}
          <div className="grid grid-cols-2 p-1 bg-[#f5f5f5] rounded-lg border border-[#e5e5e5] text-xs font-medium">
            <button
              type="button"
              onClick={() => {
                setAuthMode('phone');
                setError('');
                setSuccessMsg('');
              }}
              className={`py-2 px-3 rounded-md transition-all flex items-center justify-center gap-1.5 ${
                authMode === 'phone'
                  ? 'bg-white text-[#171717] font-semibold shadow-sm'
                  : 'text-[#737373] hover:text-[#171717]'
              }`}
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Mobile OTP</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('email');
                setError('');
                setSuccessMsg('');
              }}
              className={`py-2 px-3 rounded-md transition-all flex items-center justify-center gap-1.5 ${
                authMode === 'email'
                  ? 'bg-white text-[#171717] font-semibold shadow-sm'
                  : 'text-[#737373] hover:text-[#171717]'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email &amp; Password</span>
            </button>
          </div>

          {/* Error notice */}
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-md bg-[#fafafa] border border-red-300 text-xs text-red-600">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Success notice */}
          {successMsg && (
            <div className="flex items-center gap-2 p-3 rounded-md bg-emerald-50 border border-emerald-300 text-xs text-emerald-800">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* TAB 1: MOBILE OTP LOGIN */}
          {authMode === 'phone' && (
            <div className="space-y-4">
              {!otpSent ? (
                <form onSubmit={handleSendOtp} className="space-y-4" noValidate>
                  <div>
                    <label
                      htmlFor="phone-input"
                      className="block text-xs font-medium text-[#171717] mb-1"
                    >
                      Enter Mobile Number
                    </label>
                    <div className="relative flex rounded-md border border-[#e5e5e5] bg-white overflow-hidden focus-within:border-[#171717] transition-colors">
                      <div className="px-3 py-2 bg-[#f5f5f5] border-r border-[#e5e5e5] text-xs font-semibold text-[#171717] flex items-center gap-1 select-none">
                        <span>🇮🇳</span>
                        <span>+91</span>
                      </div>
                      <input
                        id="phone-input"
                        type="tel"
                        maxLength={10}
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                        className="w-full px-3 py-2 bg-transparent text-xs text-[#171717] placeholder:text-[#737373] outline-none font-medium tracking-wide"
                        placeholder="9820012345"
                        autoFocus
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-[#737373]">
                      We will send a 6-digit OTP code to verify your mobile number.
                    </p>
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    isLoading={isLoading}
                    className="w-full text-xs font-medium bg-[#2874f0] hover:bg-[#1f5ec2]"
                  >
                    Request OTP
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4" noValidate>
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label
                        htmlFor="otp-input"
                        className="block text-xs font-medium text-[#171717]"
                      >
                        Enter 6-digit OTP
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setOtpSent(false);
                          setOtp('');
                        }}
                        className="text-[11px] text-blue-600 hover:underline"
                      >
                        Change number
                      </button>
                    </div>

                    <div className="relative">
                      <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373] pointer-events-none" />
                      <input
                        id="otp-input"
                        type="text"
                        maxLength={6}
                        required
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                        className="w-full pl-9 pr-3 py-2 rounded-md border border-[#e5e5e5] bg-white text-xs font-mono tracking-widest text-[#171717] placeholder:text-[#737373] focus:border-[#171717] outline-none transition-colors"
                        placeholder="••••••"
                        autoFocus
                      />
                    </div>

                    {/* Developer/Testing Convenience helper */}
                    {previewOtp && (
                      <div className="mt-2 p-2 rounded bg-blue-50 border border-blue-200 text-[11px] text-blue-800 flex items-center justify-between">
                        <span className="flex items-center gap-1 font-medium">
                          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                          Testing OTP Code: <strong>{previewOtp}</strong> (or 123456)
                        </span>
                        <button
                          type="button"
                          onClick={() => setOtp(previewOtp)}
                          className="text-[10px] uppercase font-bold underline text-blue-700"
                        >
                          Auto-fill
                        </button>
                      </div>
                    )}

                    <div className="flex justify-between items-center mt-2 text-[11px] text-[#737373]">
                      <span>Code valid for 5 minutes</span>
                      {countdown > 0 ? (
                        <span>Resend in {countdown}s</span>
                      ) : (
                        <button
                          type="button"
                          onClick={handleSendOtp}
                          disabled={isLoading}
                          className="font-medium text-blue-600 hover:underline"
                        >
                          Resend OTP
                        </button>
                      )}
                    </div>
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    isLoading={isLoading}
                    className="w-full text-xs font-medium bg-[#2874f0] hover:bg-[#1f5ec2]"
                  >
                    Verify &amp; Continue
                  </Button>
                </form>
              )}
            </div>
          )}

          {/* TAB 2: EMAIL & PASSWORD LOGIN */}
          {authMode === 'email' && (
            <form onSubmit={handleEmailSubmit} className="space-y-4" noValidate>
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-medium text-[#171717] mb-1"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373] pointer-events-none" />
                  <input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-md border border-[#e5e5e5] bg-white text-xs text-[#171717] placeholder:text-[#737373] focus:border-[#171717] outline-none transition-colors"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label
                    htmlFor="password"
                    className="block text-xs font-medium text-[#171717]"
                  >
                    Password
                  </label>
                  <Link
                    href="/auth/forgot-password"
                    className="text-xs text-[#737373] hover:text-[#171717] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373] pointer-events-none" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-10 py-2 rounded-md border border-[#e5e5e5] bg-white text-xs text-[#171717] placeholder:text-[#737373] focus:border-[#171717] outline-none transition-colors"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#737373] hover:text-[#171717]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isLoading}
                className="w-full text-xs font-medium"
              >
                Sign In
              </Button>
            </form>
          )}

          {/* Footer link */}
          <div className="pt-3 border-t border-[#e5e5e5] text-center text-xs text-[#737373]">
            Don&apos;t have an account?{' '}
            <Link
              href={`/auth/register?redirect=${encodeURIComponent(redirect)}`}
              className="font-medium text-[#171717] hover:underline"
            >
              Create account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-[#171717] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
