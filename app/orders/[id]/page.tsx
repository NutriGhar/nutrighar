'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { Order } from '@/lib/db';

const STEPS = ['Pending', 'Confirmed', 'Preparing', 'Shipped', 'Delivered'] as const;

export default function OrderTrackingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/orders/${encodeURIComponent(id)}?t=${Date.now()}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.data) {
          setOrder(data.data);
        } else {
          setError(data.error || 'Order not found');
        }
      })
      .catch(() => setError('Failed to load order tracking'))
      .finally(() => setIsLoading(false));
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-white">
        <div className="w-8 h-8 border-4 border-[#4A661B] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-[60vh] bg-white flex items-center justify-center px-4">
        <div className="max-w-md w-full p-8 rounded-[20px] bg-[#F2F6EC] border border-[#D4D8CE] text-center space-y-4">
          <h1 className="text-xl font-semibold text-[#111111]">Unable to Load Order</h1>
          <p className="text-sm text-[#525252]">{error || 'Please sign in to view this order.'}</p>
          <Link href="/orders" className="inline-block px-6 py-2.5 rounded-[12px] bg-[#4A661B] text-white text-sm font-semibold">
            Back to My Orders
          </Link>
        </div>
      </div>
    );
  }

  const currentIdx = STEPS.indexOf(order.orderStatus as any);
  const isCancelled = order.orderStatus === 'Cancelled';

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#111111] pb-16">
      <div className="bg-white border-b border-[#D4D8CE]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/orders" className="text-xs font-semibold text-[#4A661B] hover:underline">
              ← Back to My Orders
            </Link>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#111111] mt-1">
              Order Details &amp; Tracking
            </h1>
            <p className="text-xs text-[#525252] mt-0.5">
              Order ID: <span className="font-mono font-semibold text-[#111111]">{order.orderNumber}</span>
            </p>
          </div>
          {order.paymentStatus === 'Failed' && (
            <Link
              href={`/payment-failed?orderId=${encodeURIComponent(order.id)}`}
              className="px-5 py-2.5 rounded-[12px] bg-[#BA1A1A] text-white text-xs font-semibold"
            >
              Retry Payment
            </Link>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Live Progress */}
        <div className="p-6 rounded-[20px] bg-white border border-[#D4D8CE] space-y-5">
          <h2 className="text-base font-semibold text-[#111111]">Live Kitchen &amp; Delivery Progress</h2>
          {isCancelled ? (
            <div className="p-4 rounded-[12px] bg-[#FFDAD6] text-[#93000A] text-sm font-semibold">
              This order has been cancelled.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {STEPS.map((step, idx) => {
                const done = currentIdx >= idx;
                return (
                  <div
                    key={step}
                    className={`p-3 rounded-[12px] border text-center ${
                      done
                        ? 'bg-[#F2F6EC] border-[#4A661B] text-[#1B3B2B]'
                        : 'bg-[#F7F8F5] border-[#D4D8CE] text-[#737373]'
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full mx-auto mb-1.5 flex items-center justify-center text-xs font-semibold ${
                        done ? 'bg-[#4A661B] text-white' : 'bg-white border border-[#D4D8CE]'
                      }`}
                    >
                      {done ? '✓' : idx + 1}
                    </div>
                    <p className="text-xs font-semibold">{step}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Items */}
          <div className="md:col-span-7 p-6 rounded-[20px] bg-white border border-[#D4D8CE] space-y-4">
            <h2 className="text-base font-semibold text-[#111111]">Order Items</h2>
            <div className="space-y-3">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 py-2 border-b border-[#EBEBEB] last:border-0 text-sm">
                  <div>
                    <p className="font-semibold text-[#111111]">{item.productName}</p>
                    <p className="text-xs text-[#525252]">Qty: {item.quantity} × ₹{item.productPrice}</p>
                  </div>
                  <span className="font-semibold tabular-nums">₹{item.total}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Address & Payment */}
          <div className="md:col-span-5 space-y-6">
            <div className="p-6 rounded-[20px] bg-white border border-[#D4D8CE] space-y-2 text-sm">
              <h2 className="text-base font-semibold text-[#111111]">Delivery Address</h2>
              <p className="font-medium text-[#111111]">{order.customerName}</p>
              <p className="text-[#525252]">{order.addressLine1}</p>
              <p className="text-[#525252]">
                {order.city}, {order.state} - {order.postalCode}
              </p>
              <p className="text-[#525252]">Phone: {order.customerPhone}</p>
            </div>

            <div className="p-6 rounded-[20px] bg-white border border-[#D4D8CE] space-y-2 text-sm">
              <h2 className="text-base font-semibold text-[#111111]">Payment Summary</h2>
              <div className="flex justify-between text-[#525252]">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#111111]">₹{order.subtotal}</span>
              </div>
              {order.discountAmount ? (
                <div className="flex justify-between text-[#4A661B]">
                  <span>Discount</span>
                  <span className="tabular-nums">−₹{order.discountAmount}</span>
                </div>
              ) : null}
              <div className="flex justify-between text-[#525252]">
                <span>Delivery</span>
                <span className="tabular-nums text-[#111111]">
                  {order.deliveryCharge === 0 ? 'FREE' : `₹${order.deliveryCharge}`}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#EBEBEB] font-semibold text-base">
                <span>Total ({order.paymentStatus})</span>
                <span className="tabular-nums">₹{order.totalAmount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
