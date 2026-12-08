'use client';

import { useState, useEffect } from 'react';

interface Coupon {
  id: string;
  code: string;
  title: string;
  description?: string | null;
  discountType: string;
  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number | null;
  isActive: boolean;
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    code: '',
    title: '',
    description: '',
    discountType: 'percent',
    discountValue: '10',
    minOrderAmount: '499',
    maxDiscount: '',
  });

  const loadCoupons = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/coupons?all=true&t=' + Date.now(), { cache: 'no-store' });
      const data = await res.json();
      if (data.success) setCoupons(data.data || []);
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      setSaving(true);
      const res = await fetch('/api/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          discountValue: Number(form.discountValue),
          minOrderAmount: Number(form.minOrderAmount) || 0,
          maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : null,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setForm({
          code: '',
          title: '',
          description: '',
          discountType: 'percent',
          discountValue: '10',
          minOrderAmount: '499',
          maxDiscount: '',
        });
        await loadCoupons();
      } else {
        setError(data.error || 'Failed to create coupon');
      }
    } catch {
      setError('Failed to create coupon');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (c: Coupon) => {
    await fetch(`/api/coupons/${c.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !c.isActive }),
    });
    await loadCoupons();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/coupons/${id}`, { method: 'DELETE' });
    await loadCoupons();
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <span className="text-xs uppercase tracking-[0.2em] text-[#4A661B] font-semibold block mb-1">
          Promotions
        </span>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#111111]">Coupons &amp; Offers</h1>
        <p className="text-sm text-[#525252] mt-1">
          Create and manage discount codes visible on the Offers page and validated at checkout.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Create Form */}
        <form
          onSubmit={handleCreate}
          className="lg:col-span-5 p-6 rounded-[20px] bg-white border border-[#D4D8CE] space-y-4 h-fit"
        >
          <h2 className="text-lg font-semibold text-[#111111]">Create New Coupon</h2>
          {error && <p className="text-xs text-[#BA1A1A]">{error}</p>}
          <div>
            <label className="block text-xs font-semibold text-[#525252] mb-1">Coupon Code *</label>
            <input
              type="text"
              required
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              placeholder="DIWALI20"
              className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm font-mono uppercase"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#525252] mb-1">Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Flat 20% Off Festive Laddus"
              className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#525252] mb-1">Description</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Valid on orders above ₹499"
              className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#525252] mb-1">Type</label>
              <select
                value={form.discountType}
                onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm"
              >
                <option value="percent">Percent (%)</option>
                <option value="flat">Flat (₹)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#525252] mb-1">Value *</label>
              <input
                type="number"
                required
                min={1}
                value={form.discountValue}
                onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm tabular-nums"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#525252] mb-1">Min Order (₹)</label>
              <input
                type="number"
                min={0}
                value={form.minOrderAmount}
                onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#525252] mb-1">Max Discount (₹)</label>
              <input
                type="number"
                min={0}
                value={form.maxDiscount}
                onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })}
                placeholder="Optional"
                className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm tabular-nums"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-[12px] bg-[#4A661B] hover:bg-[#3B5215] text-white text-sm font-semibold cursor-pointer"
          >
            {saving ? 'Creating...' : 'Create Coupon'}
          </button>
        </form>

        {/* Coupons List */}
        <div className="lg:col-span-7 space-y-3">
          {isLoading ? (
            <div className="p-8 text-center text-sm text-[#525252]">Loading coupons...</div>
          ) : coupons.length === 0 ? (
            <div className="p-8 rounded-[20px] bg-white border border-[#D4D8CE] text-center text-sm text-[#525252]">
              No coupons configured yet.
            </div>
          ) : (
            coupons.map((c) => (
              <div
                key={c.id}
                className="p-5 rounded-[16px] bg-white border border-[#D4D8CE] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-semibold px-2.5 py-0.5 rounded-[8px] bg-[#F2F6EC] text-[#1B3B2B]">
                      {c.code}
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        c.isActive ? 'bg-[#E9F2DA] text-[#1B3B2B]' : 'bg-[#EBEBEB] text-[#525252]'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#111111]">{c.title}</p>
                  <p className="text-xs text-[#525252]">
                    {c.discountType === 'flat' ? `₹${c.discountValue} off` : `${c.discountValue}% off`} • Min ₹
                    {c.minOrderAmount}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleActive(c)}
                    className="px-3 py-1.5 rounded-[8px] border border-[#D4D8CE] text-xs font-semibold cursor-pointer"
                  >
                    {c.isActive ? 'Pause' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(c.id)}
                    className="px-3 py-1.5 rounded-[8px] bg-[#FFDAD6] text-[#93000A] text-xs font-semibold cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
