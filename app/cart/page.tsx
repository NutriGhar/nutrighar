'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';

export default function CartPage() {
  const { items, updateQuantity, removeItem, getTotal, clearCart } = useCart();
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number; title?: string } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const subtotal = getTotal();
  const freeDeliveryThreshold = 499;
  const deliveryCharge = subtotal >= freeDeliveryThreshold || subtotal === 0 ? 0 : 60;
  const amountToFreeDelivery = Math.max(0, freeDeliveryThreshold - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / freeDeliveryThreshold) * 100));
  const discount = appliedCoupon?.discount || 0;
  const grandTotal = Math.max(0, subtotal - discount + deliveryCharge);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    try {
      setValidatingCoupon(true);
      setCouponError(null);
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponInput.trim(), subtotal }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setAppliedCoupon(data.data);
        setCouponInput('');
      } else {
        setCouponError(data.error || 'Invalid coupon code');
      }
    } catch {
      setCouponError('Could not validate coupon');
    } finally {
      setValidatingCoupon(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[65vh] bg-white flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full p-8 rounded-[20px] bg-[#F2F6EC] border border-[#D4D8CE] text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-white border border-[#D4D8CE] mx-auto flex items-center justify-center text-2xl">
            🛒
          </div>
          <h1 className="text-2xl font-semibold text-[#111111]">Your Cart is Empty</h1>
          <p className="text-sm text-[#525252]">
            Explore our freshly prepared dry fruit laddus, stone-ground peanut butters, and protein blends.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/products"
              className="px-6 py-3 rounded-[12px] bg-[#4A661B] hover:bg-[#3B5215] text-white text-sm font-semibold"
            >
              Shop Pantry
            </Link>
            <Link
              href="/offers"
              className="px-6 py-3 rounded-[12px] bg-white border border-[#D4D8CE] text-[#111111] text-sm font-semibold"
            >
              View Offers
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#111111] pb-24 lg:pb-12">
      {/* Header */}
      <div className="bg-[#F2F6EC] border-b border-[#D4D8CE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#111111]">
              Shopping Cart ({items.reduce((acc, i) => acc + i.quantity, 0)})
            </h1>
            <p className="text-xs sm:text-sm text-[#525252] mt-0.5">
              Freshly packed in small batches for your home
            </p>
          </div>
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-semibold text-[#BA1A1A] hover:underline cursor-pointer"
          >
            Clear Cart
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Items */}
        <div className="lg:col-span-8 space-y-4">
          {/* Free Delivery Progress */}
          <div className="p-4 rounded-[16px] bg-[#F2F6EC] border border-[#D4D8CE] space-y-2">
            <div className="flex items-center justify-between text-xs sm:text-sm font-medium">
              <span>
                {amountToFreeDelivery === 0
                  ? '🎉 You unlocked FREE pan-India delivery!'
                  : `Add ₹${amountToFreeDelivery} more for FREE delivery`}
              </span>
              <span className="font-semibold text-[#4A661B] tabular-nums">{progressPct}%</span>
            </div>
            <div className="h-2 rounded-full bg-white border border-[#D4D8CE] overflow-hidden">
              <div
                className="h-full bg-[#4A661B] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Cart Items */}
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-[16px] bg-white border border-[#D4D8CE] flex gap-4 items-center"
              >
                <Link
                  href={`/products/${item.id}`}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-[12px] bg-[#F2F6EC] border border-[#D4D8CE] overflow-hidden shrink-0"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </Link>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/products/${item.id}`}
                      className="text-sm sm:text-base font-semibold text-[#111111] hover:text-[#4A661B] line-clamp-1"
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="text-xs text-[#737373] hover:text-[#BA1A1A] cursor-pointer shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                  <p className="text-xs text-[#525252]">{item.weight || '500g'}</p>

                  <div className="pt-2 flex items-center justify-between gap-3">
                    <div className="inline-flex items-center rounded-full border border-[#D4D8CE] bg-[#F7F8F5]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center text-sm font-semibold cursor-pointer"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-xs font-semibold tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center text-sm font-semibold cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                    <p className="text-base font-semibold text-[#111111] tabular-nums">
                      ₹{item.price * item.quantity}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Price Summary */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-6 rounded-[20px] bg-[#F7F8F5] border border-[#D4D8CE] space-y-5 sticky top-24">
            <h2 className="text-lg font-semibold text-[#111111]">Price Summary</h2>

            {/* Coupon Form */}
            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon code (e.g. NUTRI15)"
                  className="flex-1 px-3.5 py-2.5 rounded-[12px] bg-white border border-[#D4D8CE] text-xs font-mono uppercase focus:outline-none focus:border-[#4A661B]"
                />
                <button
                  type="submit"
                  disabled={validatingCoupon}
                  className="px-4 py-2.5 rounded-[12px] bg-[#1B3B2B] text-white text-xs font-semibold cursor-pointer"
                >
                  {validatingCoupon ? '...' : 'Apply'}
                </button>
              </div>
              {couponError && <p className="text-xs text-[#BA1A1A]">{couponError}</p>}
              {appliedCoupon && (
                <div className="flex items-center justify-between text-xs bg-[#E9F2DA] text-[#1B3B2B] px-3 py-2 rounded-[8px]">
                  <span>
                    <strong className="font-mono">{appliedCoupon.code}</strong> applied (−₹{appliedCoupon.discount})
                  </span>
                  <button
                    type="button"
                    onClick={() => setAppliedCoupon(null)}
                    className="font-semibold underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}
              <Link href="/offers" className="inline-block text-xs font-semibold text-[#4A661B] hover:underline">
                View Available Coupons →
              </Link>
            </form>

            <div className="space-y-2.5 pt-3 border-t border-[#D4D8CE] text-sm">
              <div className="flex justify-between text-[#525252]">
                <span>Item Subtotal</span>
                <span className="tabular-nums font-medium text-[#111111]">₹{subtotal}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#4A661B]">
                  <span>Coupon Discount</span>
                  <span className="tabular-nums font-semibold">−₹{discount}</span>
                </div>
              )}
              <div className="flex justify-between text-[#525252]">
                <span>Delivery</span>
                <span className="tabular-nums font-medium text-[#111111]">
                  {deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#D4D8CE] text-base font-semibold text-[#111111]">
                <span>Total Payable</span>
                <span className="tabular-nums">₹{grandTotal}</span>
              </div>
            </div>

            <Link
              href={appliedCoupon ? `/checkout?coupon=${encodeURIComponent(appliedCoupon.code)}` : '/checkout'}
              className="block w-full text-center py-3.5 px-6 rounded-[12px] bg-[#4A661B] hover:bg-[#3B5215] text-white text-sm font-semibold"
            >
              Proceed to Checkout →
            </Link>

            <p className="text-[11px] text-center text-[#737373]">
              Extra 5% instant discount on online payments at checkout
            </p>
          </div>
        </div>
      </div>

      {/* Sticky Mobile Checkout Bar */}
      <div className="lg:hidden fixed bottom-16 left-0 right-0 z-30 bg-white border-t border-[#D4D8CE] px-4 py-2.5 flex items-center justify-between gap-3">
        <div>
          <p className="text-base font-semibold text-[#111111] tabular-nums">₹{grandTotal}</p>
          <p className="text-[11px] text-[#525252]">Total Payable</p>
        </div>
        <Link
          href={appliedCoupon ? `/checkout?coupon=${encodeURIComponent(appliedCoupon.code)}` : '/checkout'}
          className="flex-1 max-w-[220px] text-center py-2.5 px-4 rounded-[12px] bg-[#4A661B] text-white text-sm font-semibold"
        >
          Proceed to Checkout
        </Link>
      </div>
    </div>
  );
}
