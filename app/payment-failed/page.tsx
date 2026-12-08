'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Order } from '@/lib/db';

function PaymentFailedContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId') || '';

  const [order, setOrder] = useState<Order | null>(null);
  const [method, setMethod] = useState<'online' | 'cod'>('online');
  const [retrying, setRetrying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) return;
    fetch(`/api/orders/${encodeURIComponent(orderId)}?t=${Date.now()}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.data) setOrder(data.data);
      })
      .catch(() => {});
  }, [orderId]);

  const handleRetry = async () => {
    if (!order) return;
    try {
      setRetrying(true);
      setError(null);
      const res = await fetch(`/api/orders/${encodeURIComponent(order.id)}/retry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentMethod: method }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        router.push(`/order-success?orderNumber=${encodeURIComponent(data.data.orderNumber)}`);
      } else {
        setError(data.error || 'Payment retry failed. Try Cash on Delivery.');
      }
    } catch {
      setError('Connection error during retry.');
    } finally {
      setRetrying(false);
    }
  };

  return (
    <div className="min-h-[75vh] bg-[#F7F8F5] py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="p-8 rounded-[20px] bg-white border border-[#D4D8CE] text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#FFDAD6] text-[#BA1A1A] mx-auto flex items-center justify-center text-2xl font-bold">
            !
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#111111]">
            Your payment did not go through
          </h1>
          <p className="text-sm text-[#525252]">
            No amount was charged. Your items are safely reserved — choose a payment method below to complete your order.
          </p>
        </div>

        <div className="p-6 rounded-[20px] bg-white border border-[#D4D8CE] space-y-4">
          <h2 className="text-base font-semibold text-[#111111]">Choose a Payment Method to Retry</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMethod('online')}
              className={`p-4 rounded-[12px] border text-left cursor-pointer ${
                method === 'online' ? 'bg-[#F2F6EC] border-[#4A661B]' : 'bg-[#F7F8F5] border-[#D4D8CE]'
              }`}
            >
              <p className="text-sm font-semibold text-[#111111]">Retry Online (UPI / Card)</p>
              <p className="text-xs text-[#525252]">Instant confirmation</p>
            </button>
            <button
              type="button"
              onClick={() => setMethod('cod')}
              className={`p-4 rounded-[12px] border text-left cursor-pointer ${
                method === 'cod' ? 'bg-[#F2F6EC] border-[#4A661B]' : 'bg-[#F7F8F5] border-[#D4D8CE]'
              }`}
            >
              <p className="text-sm font-semibold text-[#111111]">Switch to Cash on Delivery</p>
              <p className="text-xs text-[#525252]">Pay at your doorstep</p>
            </button>
          </div>

          {error && <p className="text-xs text-[#BA1A1A] font-medium">{error}</p>}

          {order ? (
            <button
              type="button"
              onClick={handleRetry}
              disabled={retrying}
              className="w-full py-3.5 rounded-[12px] bg-[#4A661B] hover:bg-[#3B5215] text-white text-sm font-semibold cursor-pointer"
            >
              {retrying ? 'Processing...' : `Complete Order (₹${order.totalAmount})`}
            </button>
          ) : (
            <Link
              href="/checkout"
              className="block w-full text-center py-3.5 rounded-[12px] bg-[#4A661B] text-white text-sm font-semibold"
            >
              Return to Checkout
            </Link>
          )}
        </div>

        {order && order.items?.length > 0 && (
          <div className="p-6 rounded-[20px] bg-white border border-[#D4D8CE] space-y-3">
            <h2 className="text-base font-semibold text-[#111111]">Your Reserved Items</h2>
            <div className="space-y-2 text-sm">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span className="text-[#525252]">
                    {item.productName} × {item.quantity}
                  </span>
                  <span className="font-semibold tabular-nums">₹{item.total}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PaymentFailedPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-[#F7F8F5]" />}>
      <PaymentFailedContent />
    </Suspense>
  );
}
