'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCustomerAuth } from '@/context/CustomerAuthContext';
import { Order } from '@/lib/db';

const STATUS_BADGE: Record<string, string> = {
  Pending: 'bg-amber-100 text-amber-900',
  Confirmed: 'bg-blue-100 text-blue-900',
  Preparing: 'bg-purple-100 text-purple-900',
  Shipped: 'bg-indigo-100 text-indigo-900',
  Delivered: 'bg-[#E9F2DA] text-[#1B3B2B]',
  Cancelled: 'bg-[#FFDAD6] text-[#93000A]',
};

export default function MyOrdersPage() {
  const { isAuthenticated, isLoading: authLoading } = useCustomerAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }

    fetch('/api/orders?t=' + Date.now(), { cache: 'no-store' })
      .then((r) => r.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          setOrders(data.data);
        }
      })
      .catch((err) => console.error('Failed to load orders:', err))
      .finally(() => setIsLoading(false));
  }, [isAuthenticated, authLoading]);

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
          <h1 className="text-2xl font-semibold text-[#111111]">Sign in to View Your Orders</h1>
          <p className="text-sm text-[#525252]">
            Track your active kitchen batches, view order history, and download receipts.
          </p>
          <Link
            href="/login?redirect=/orders"
            className="inline-block px-6 py-3 rounded-[12px] bg-[#4A661B] text-white text-sm font-semibold"
          >
            Login with Mobile OTP
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#111111] pb-16">
      <div className="bg-white border-b border-[#D4D8CE]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#111111]">My Orders</h1>
            <p className="text-xs sm:text-sm text-[#525252] mt-0.5">
              Track your homemade orders from kitchen preparation to doorstep delivery
            </p>
          </div>
          <Link
            href="/products"
            className="px-4 py-2 rounded-[12px] bg-[#F2F6EC] border border-[#D4D8CE] text-xs font-semibold text-[#1B3B2B]"
          >
            Shop More
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-4">
        {orders.length === 0 ? (
          <div className="p-10 rounded-[20px] bg-white border border-[#D4D8CE] text-center space-y-4">
            <p className="text-lg font-semibold text-[#111111]">No orders yet</p>
            <p className="text-sm text-[#525252]">Place your first homemade order and track it here.</p>
            <Link
              href="/products"
              className="inline-block px-6 py-3 rounded-[12px] bg-[#4A661B] text-white text-sm font-semibold"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          orders.map((order) => (
            <div
              key={order.id}
              className="p-5 rounded-[20px] bg-white border border-[#D4D8CE] space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EBEBEB]">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-[#111111]">{order.orderNumber}</span>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                        STATUS_BADGE[order.orderStatus] || 'bg-stone-100 text-stone-800'
                      }`}
                    >
                      {order.orderStatus}
                    </span>
                  </div>
                  <p className="text-xs text-[#525252]">
                    Placed on{' '}
                    {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-base font-semibold text-[#111111] tabular-nums">₹{order.totalAmount}</p>
                  <p className="text-[11px] text-[#525252]">Payment: {order.paymentStatus}</p>
                </div>
              </div>

              <div className="space-y-1.5 text-sm">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-[#525252]">
                    <span>
                      {item.productName} × {item.quantity}
                    </span>
                    <span className="tabular-nums text-[#111111]">₹{item.total}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#EBEBEB] flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#525252] truncate max-w-md">
                  Delivering to: {order.addressLine1}, {order.city}
                </p>
                <div className="flex items-center gap-2">
                  {order.paymentStatus === 'Failed' && (
                    <Link
                      href={`/payment-failed?orderId=${encodeURIComponent(order.id)}`}
                      className="px-4 py-2 rounded-[12px] bg-[#BA1A1A] text-white text-xs font-semibold"
                    >
                      Retry Payment
                    </Link>
                  )}
                  <Link
                    href={`/orders/${encodeURIComponent(order.id)}`}
                    className="px-4 py-2 rounded-[12px] bg-[#4A661B] hover:bg-[#3B5215] text-white text-xs font-semibold"
                  >
                    Track Order →
                  </Link>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
