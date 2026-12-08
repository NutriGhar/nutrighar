'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCustomerAuth } from '@/context/CustomerAuthContext';

export default function CustomerProfilePage() {
  const router = useRouter();
  const { customer, isAuthenticated, isLoading, updateProfile, logout } = useCustomerAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (customer) {
      setName(customer.name?.startsWith('User +91') ? '' : customer.name || '');
      setEmail(customer.email?.includes('@phone.nutrighar.com') ? '' : customer.email || '');
    }
  }, [customer]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-white">
        <div className="w-8 h-8 border-4 border-[#4A661B] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated || !customer) {
    return (
      <div className="min-h-[65vh] bg-white flex items-center justify-center px-4">
        <div className="max-w-md w-full p-8 rounded-[20px] bg-[#F2F6EC] border border-[#D4D8CE] text-center space-y-4">
          <h1 className="text-2xl font-semibold text-[#111111]">Welcome to Nutri Ghar</h1>
          <p className="text-sm text-[#525252]">Sign in to manage your profile, orders, and saved addresses.</p>
          <Link
            href="/login?redirect=/profile"
            className="inline-block px-6 py-3 rounded-[12px] bg-[#4A661B] text-white text-sm font-semibold"
          >
            Login / Sign Up
          </Link>
        </div>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      setSaving(true);
      const res = await updateProfile({ name: name.trim(), email: email.trim() || undefined });
      if (res.success) {
        setMsg({ type: 'success', text: 'Profile updated successfully' });
      } else {
        setMsg({ type: 'error', text: res.error || 'Failed to update profile' });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#111111] pb-16">
      <div className="bg-white border-b border-[#D4D8CE]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#111111]">My Profile</h1>
            <p className="text-xs sm:text-sm text-[#525252] mt-0.5">
              {customer.phone ? `+91 ${customer.phone}` : customer.email}
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push('/');
            }}
            className="px-4 py-2 rounded-[12px] bg-[#FFDAD6] text-[#93000A] text-xs font-semibold cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 md:grid-cols-12 gap-6">
        <form onSubmit={handleSave} className="md:col-span-7 p-6 rounded-[20px] bg-white border border-[#D4D8CE] space-y-4">
          <h2 className="text-lg font-semibold text-[#111111]">Personal Details</h2>
          {msg && (
            <div
              className={`p-3 rounded-[12px] text-xs font-medium ${
                msg.type === 'success' ? 'bg-[#E9F2DA] text-[#1B3B2B]' : 'bg-[#FFDAD6] text-[#93000A]'
              }`}
            >
              {msg.text}
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-[#525252] mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#525252] mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-[12px] bg-[#4A661B] hover:bg-[#3B5215] text-white text-sm font-semibold cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        <div className="md:col-span-5 space-y-3">
          {[
            { href: '/orders', title: 'My Orders & Tracking', sub: 'View order history and live kitchen progress' },
            { href: '/addresses', title: 'Saved Addresses', sub: 'Manage home and office delivery locations' },
            { href: '/wishlist', title: 'My Wishlist', sub: 'Items saved for later' },
            { href: '/offers', title: 'Offers & Coupons', sub: 'Browse active Nutri Ghar promo codes' },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block p-4 rounded-[16px] bg-white border border-[#D4D8CE] hover:border-[#4A661B] transition-colors"
            >
              <p className="text-sm font-semibold text-[#111111]">{item.title} →</p>
              <p className="text-xs text-[#525252] mt-0.5">{item.sub}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
