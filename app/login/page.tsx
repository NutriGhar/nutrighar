'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useCustomerAuth } from '@/context/CustomerAuthContext';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/';
  const { sendOtp, verifyOtp, loginWithPassword, registerWithPassword } = useCustomerAuth();

  const [authMethod, setAuthMethod] = useState<'otp' | 'password'>('otp');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [demoCode, setDemoCode] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    const cleanPhone = phone.trim().replace(/[^0-9]/g, '');
    if (cleanPhone.length !== 10) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }
    try {
      setIsLoading(true);
      const res = await sendOtp(cleanPhone, fullName, 'sms');
      if (res.success) {
        setOtpSent(true);
        setDemoCode(res.otp || res.demoOtp || null);
        setSuccessMsg(res.message || `6-Digit OTP sent to +91 ${cleanPhone}`);
      } else {
        setError(res.error || 'Failed to send OTP');
      }
    } catch {
      setError('Connection error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (otpCode.trim().length < 6) {
      setError('Enter the 6-digit OTP code');
      return;
    }
    try {
      setIsLoading(true);
      const res = await verifyOtp(phone, otpCode.trim(), fullName || undefined);
      if (res.success) {
        router.push(redirectUrl);
      } else {
        setError(res.error || 'Invalid OTP');
      }
    } catch {
      setError('Verification error');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      setIsLoading(true);
      if (authMode === 'login') {
        const res = await loginWithPassword(email, password);
        if (res.success) router.push(redirectUrl);
        else setError(res.error || 'Invalid credentials');
      } else {
        const res = await registerWithPassword({ name: fullName, email, password, phone });
        if (res.success) router.push(redirectUrl);
        else setError(res.error || 'Registration failed');
      }
    } catch {
      setError('Authentication error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] bg-[#F7F8F5] flex items-center justify-center px-4 py-10">
      <div className="max-w-4xl w-full bg-white rounded-[20px] border border-[#D4D8CE] overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-[0_8px_24px_-4px_rgba(48,17,2,0.08)]">
        {/* Left Brand Panel */}
        <div className="md:col-span-5 bg-[#1B3B2B] text-white p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-[11px] font-semibold uppercase tracking-wider text-[#E9F2DA]">
              Nutri Ghar Member
            </span>
            <h1 className="text-2xl sm:text-3xl font-semibold leading-tight">
              Pure Homemade Nutrition, Delivered Daily.
            </h1>
            <p className="text-sm text-[#E9F2DA]/80">
              Sign in to track your orders, save delivery addresses, and manage your wishlist.
            </p>
          </div>
          <ul className="space-y-2 text-xs text-[#E9F2DA]/90">
            <li>✓ 100% Pure A2 Cow Ghee &amp; Stone-Ground Nuts</li>
            <li>✓ One-tap order tracking &amp; quick reorder</li>
            <li>✓ Exclusive member coupons &amp; batch alerts</li>
          </ul>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-[#111111]">Login or Sign Up</h2>
            <div className="inline-flex rounded-[12px] bg-[#F2F6EC] p-1 border border-[#D4D8CE] text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setAuthMethod('otp');
                  setError(null);
                }}
                className={`px-3 py-1.5 rounded-[8px] cursor-pointer ${
                  authMethod === 'otp' ? 'bg-[#4A661B] text-white' : 'text-[#1B3B2B]'
                }`}
              >
                Mobile OTP
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMethod('password');
                  setError(null);
                }}
                className={`px-3 py-1.5 rounded-[8px] cursor-pointer ${
                  authMethod === 'password' ? 'bg-[#4A661B] text-white' : 'text-[#1B3B2B]'
                }`}
              >
                Email
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-[12px] bg-[#FFDAD6] text-[#93000A] text-xs font-medium">{error}</div>
          )}
          {successMsg && (
            <div className="p-3 rounded-[12px] bg-[#E9F2DA] text-[#1B3B2B] text-xs font-medium">{successMsg}</div>
          )}

          {authMethod === 'otp' ? (
            !otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#525252] mb-1">Your Name (Optional)</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Priya Sharma"
                    className="w-full px-4 py-3 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm focus:outline-none focus:border-[#4A661B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#525252] mb-1">10-Digit Mobile Number *</label>
                  <div className="flex">
                    <span className="px-3.5 py-3 rounded-l-[12px] bg-[#F2F6EC] border border-r-0 border-[#D4D8CE] text-sm font-semibold text-[#1B3B2B]">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="98765 43210"
                      className="flex-1 px-4 py-3 rounded-r-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm font-mono focus:outline-none focus:border-[#4A661B]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 rounded-[12px] bg-[#4A661B] hover:bg-[#3B5215] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {isLoading ? 'Sending OTP...' : 'Send OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#525252] mb-1">
                    Enter 6-Digit OTP sent to +91 {phone}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="••••••"
                    className="w-full px-4 py-3 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-center text-lg font-mono tracking-[0.4em] focus:outline-none focus:border-[#4A661B]"
                  />
                  {demoCode && (
                    <p className="text-xs text-[#4A661B] font-mono mt-1.5">Dev OTP: {demoCode}</p>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 rounded-[12px] bg-[#4A661B] hover:bg-[#3B5215] text-white text-sm font-semibold cursor-pointer"
                >
                  {isLoading ? 'Verifying...' : 'Verify & Continue'}
                </button>
                <button
                  type="button"
                  onClick={() => setOtpSent(false)}
                  className="w-full text-xs font-semibold text-[#525252] hover:text-[#111111] cursor-pointer"
                >
                  Change Mobile Number
                </button>
              </form>
            )
          ) : (
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-[#525252] mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-3 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm focus:outline-none focus:border-[#4A661B]"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-[#525252] mb-1">
                  {authMode === 'login' ? 'Email or Mobile *' : 'Email Address *'}
                </label>
                <input
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm focus:outline-none focus:border-[#4A661B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#525252] mb-1">Password *</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm focus:outline-none focus:border-[#4A661B]"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 rounded-[12px] bg-[#4A661B] hover:bg-[#3B5215] text-white text-sm font-semibold cursor-pointer"
              >
                {isLoading ? 'Please wait...' : authMode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
              <button
                type="button"
                onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                className="w-full text-xs font-semibold text-[#4A661B] hover:underline cursor-pointer"
              >
                {authMode === 'login' ? 'New to Nutri Ghar? Create an account' : 'Already have an account? Sign in'}
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-[#EBEBEB] text-center">
            <Link href="/products" className="text-xs text-[#525252] hover:text-[#111111]">
              Continue browsing as guest →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-[#F7F8F5]" />}>
      <LoginContent />
    </Suspense>
  );
}
