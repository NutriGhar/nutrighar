'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCustomerAuth } from '@/context/CustomerAuthContext';

interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  postalCode: string;
  isDefault: boolean;
}

export default function MyAddressesPage() {
  const { isAuthenticated, isLoading: authLoading, customer } = useCustomerAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    isDefault: true,
  });

  const loadAddresses = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/addresses');
      const data = await res.json();
      if (data.success) setAddresses(data.data || []);
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (customer) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || customer.name || '',
        phone: prev.phone || customer.phone || '',
      }));
    }
    if (!authLoading && isAuthenticated) {
      loadAddresses();
    } else if (!authLoading) {
      setIsLoading(false);
    }
  }, [isAuthenticated, authLoading, customer]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      setSaving(true);
      const res = await fetch('/api/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        setForm({
          label: 'Home',
          fullName: customer?.name || '',
          phone: customer?.phone || '',
          line1: '',
          line2: '',
          city: '',
          state: '',
          postalCode: '',
          isDefault: false,
        });
        await loadAddresses();
      } else {
        setError(data.error || 'Could not save address');
      }
    } catch {
      setError('Failed to save address');
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (id: string) => {
    await fetch(`/api/addresses/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isDefault: true }),
    });
    await loadAddresses();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/addresses/${id}`, { method: 'DELETE' });
    await loadAddresses();
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-white">
        <div className="w-8 h-8 border-4 border-[#4A661B] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-[65vh] bg-white flex items-center justify-center px-4">
        <div className="max-w-md w-full p-8 rounded-[20px] bg-[#F2F6EC] border border-[#D4D8CE] text-center space-y-4">
          <h1 className="text-2xl font-semibold text-[#111111]">Sign in to Manage Addresses</h1>
          <Link
            href="/login?redirect=/addresses"
            className="inline-block px-6 py-3 rounded-[12px] bg-[#4A661B] text-white text-sm font-semibold"
          >
            Login Now
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#111111] pb-16">
      <div className="bg-white border-b border-[#D4D8CE]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#111111]">My Addresses</h1>
          <p className="text-xs sm:text-sm text-[#525252] mt-0.5">
            Save home and office addresses for 1-tap checkout
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          {addresses.length === 0 ? (
            <div className="p-8 rounded-[20px] bg-white border border-[#D4D8CE] text-center text-sm text-[#525252]">
              No saved addresses yet. Add one using the form.
            </div>
          ) : (
            addresses.map((addr) => (
              <div
                key={addr.id}
                className="p-5 rounded-[20px] bg-white border border-[#D4D8CE] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F2F6EC] text-[#4A661B] text-xs font-semibold">
                      {addr.label}
                    </span>
                    {addr.isDefault && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#1B3B2B] text-white text-[10px] font-semibold">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="font-semibold text-[#111111]">{addr.fullName}</p>
                  <p className="text-xs text-[#525252]">
                    {addr.line1}
                    {addr.line2 ? `, ${addr.line2}` : ''}
                  </p>
                  <p className="text-xs text-[#525252]">
                    {addr.city}, {addr.state} - {addr.postalCode} • {addr.phone}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!addr.isDefault && (
                    <button
                      type="button"
                      onClick={() => handleSetDefault(addr.id)}
                      className="px-3 py-1.5 rounded-[8px] border border-[#D4D8CE] text-xs font-semibold hover:border-[#4A661B] cursor-pointer"
                    >
                      Set Default
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(addr.id)}
                    className="px-3 py-1.5 rounded-[8px] bg-[#FFDAD6] text-[#93000A] text-xs font-semibold cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={handleAdd}
          className="lg:col-span-5 p-6 rounded-[20px] bg-white border border-[#D4D8CE] space-y-4 h-fit"
        >
          <h2 className="text-lg font-semibold text-[#111111]">New Delivery Address</h2>
          {error && <p className="text-xs text-[#BA1A1A]">{error}</p>}
          <div className="flex gap-2">
            {['Home', 'Office', 'Other'].map((lbl) => (
              <button
                key={lbl}
                type="button"
                onClick={() => setForm({ ...form, label: lbl })}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                  form.label === lbl
                    ? 'bg-[#4A661B] text-white border-[#4A661B]'
                    : 'bg-[#F7F8F5] text-[#111111] border-[#D4D8CE]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          <input
            type="text"
            required
            placeholder="Full Name *"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm"
          />
          <input
            type="tel"
            required
            placeholder="Mobile Number *"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm"
          />
          <input
            type="text"
            required
            placeholder="House / Flat / Street *"
            value={form.line1}
            onChange={(e) => setForm({ ...form, line1: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="City *"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm"
            />
            <input
              type="text"
              required
              placeholder="State *"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm"
            />
          </div>
          <input
            type="text"
            required
            placeholder="PIN Code *"
            value={form.postalCode}
            onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm font-mono"
          />
          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-[12px] bg-[#4A661B] hover:bg-[#3B5215] text-white text-sm font-semibold cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Address'}
          </button>
        </form>
      </div>
    </div>
  );
}
