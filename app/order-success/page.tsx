'use client';

import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderNumberParam = searchParams.get('orderNumber');
  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (orderNumberParam) {
        try {
          const res = await fetch(`/api/orders/${orderNumberParam}?t=${Date.now()}`, { cache: 'no-store' });
          const json = await res.json();
          if (json.success && json.data) {
            const o = json.data;
            setOrder({
              id: o.id,
              orderNumber: o.orderNumber,
              customerName: o.customerName,
              email: o.customerEmail,
              phone: o.customerPhone,
              address: o.addressLine1,
              city: o.city,
              state: o.state,
              pincode: o.postalCode,
              paymentStatus: o.paymentStatus,
              date: new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
              subtotal: o.subtotal,
              deliveryCharge: o.deliveryCharge,
              discountAmount: o.discountAmount || 0,
              total: o.totalAmount,
              items: o.items.map((it: any) => ({
                id: it.id,
                name: it.productName,
                price: it.productPrice,
                quantity: it.quantity,
              })),
            });
            setIsLoading(false);
            return;
          }
        } catch {
          // fallback
        }
      }

      const saved = localStorage.getItem('lastOrder');
      if (saved) {
        try {
          setOrder(JSON.parse(saved));
        } catch {}
      }
      setIsLoading(false);
    }
    load();
  }, [orderNumberParam]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-white">
        <div className="w-8 h-8 border-4 border-[#4A661B] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-[75vh] bg-[#F7F8F5] py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="p-8 rounded-[20px] bg-white border border-[#D4D8CE] text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#E9F2DA] text-[#4A661B] mx-auto flex items-center justify-center text-3xl font-bold">
            ✓
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#111111]">
            Thank you{order?.customerName ? `, ${order.customerName}` : ''}! Your homemade order is placed.
          </h1>
          {order?.orderNumber && (
            <p className="text-sm text-[#525252]">
              Order ID:{' '}
              <span className="font-mono font-semibold text-[#111111] bg-[#F2F6EC] px-2.5 py-1 rounded-[8px]">
                {order.orderNumber}
              </span>
            </p>
          )}
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            {order?.orderNumber && (
              <Link
                href={`/orders/${encodeURIComponent(order.id || order.orderNumber)}`}
                className="px-6 py-3 rounded-[12px] bg-[#4A661B] hover:bg-[#3B5215] text-white text-sm font-semibold"
              >
                Track Order Live
              </Link>
            )}
            <Link
              href="/products"
              className="px-6 py-3 rounded-[12px] bg-[#F2F6EC] border border-[#D4D8CE] text-[#1B3B2B] text-sm font-semibold"
            >
              Continue Shopping
            </Link>
          </div>
        </div>

        {order && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-[20px] bg-white border border-[#D4D8CE] space-y-3">
              <h2 className="text-base font-semibold text-[#111111]">Items in Your Order</h2>
              <div className="space-y-2.5 text-sm">
                {(order.items || []).map((item: any) => (
                  <div key={item.id} className="flex justify-between">
                    <span className="text-[#525252]">
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-semibold tabular-nums">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
              <div className="pt-3 border-t border-[#EBEBEB] flex justify-between font-semibold text-base">
                <span>Total Paid</span>
                <span className="tabular-nums">₹{order.total}</span>
              </div>
            </div>

            <div className="p-6 rounded-[20px] bg-white border border-[#D4D8CE] space-y-2 text-sm">
              <h2 className="text-base font-semibold text-[#111111]">Delivery Address</h2>
              <p className="font-medium text-[#111111]">{order.customerName}</p>
              <p className="text-[#525252]">{order.address}</p>
              <p className="text-[#525252]">
                {order.city}, {order.state} - {order.pincode}
              </p>
              <p className="text-[#525252]">Phone: {order.phone}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-[#F7F8F5]" />}>
      <OrderSuccessContent />
    </Suspense>
  );
}
