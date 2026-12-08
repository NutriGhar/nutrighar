'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Coupon {
  id: string;
  code: string;
  title: string;
  description?: string | null;
  discountType: string;
  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number | null;
}

export default function OffersCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/coupons')
      .then((r) => r.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          setCoupons(data.data);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const handleCopy = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#111111] pb-16">
      <div className="bg-[#1B3B2B] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E9F2DA] block mb-1">
            KITCHEN DEALS
          </span>
          <h1 className="text-2xl sm:text-4xl font-semibold">Offers &amp; Coupons</h1>
          <p className="text-sm text-[#E9F2DA]/80 mt-1">
            Copy a coupon code or apply it directly at checkout for instant savings.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {isLoading ? (
          <div className="py-12 flex justify-center">
            <div className="w-8 h-8 border-4 border-[#4A661B] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {coupons.map((coupon) => (
              <div
                key={coupon.id}
                className="p-6 rounded-[20px] bg-white border border-[#D4D8CE] flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#F2F6EC] text-[#4A661B] text-xs font-semibold">
                      {coupon.discountType === 'flat'
                        ? `₹${coupon.discountValue} OFF`
                        : `${coupon.discountValue}% OFF`}
                    </span>
                    <span className="text-xs text-[#525252]">
                      Min order ₹{coupon.minOrderAmount}
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-[#111111]">{coupon.title}</h2>
                  {coupon.description && (
                    <p className="text-sm text-[#525252]">{coupon.description}</p>
                  )}
                </div>

                <div className="pt-4 border-t border-dashed border-[#D4D8CE] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleCopy(coupon.code)}
                    className="px-4 py-2 rounded-[10px] bg-[#F2F6EC] border border-[#4A661B]/40 font-mono text-sm font-semibold text-[#1B3B2B] cursor-pointer"
                  >
                    {copiedCode === coupon.code ? '✓ Copied!' : coupon.code}
                  </button>
                  <Link
                    href={`/checkout?coupon=${encodeURIComponent(coupon.code)}`}
                    className="px-4 py-2 rounded-[12px] bg-[#4A661B] hover:bg-[#3B5215] text-white text-xs font-semibold"
                  >
                    Apply at Checkout →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
