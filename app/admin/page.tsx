'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface DashboardStats {
  totalProducts: number;
  activeProducts: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
  lowStockProducts: Array<{
    id: string;
    name: string;
    image: string;
    stockQuantity: number;
    lowStockThreshold: number;
    price: number;
    categorySlug: string;
  }>;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    customerPhone: string;
    orderStatus: string;
    paymentStatus: string;
    totalAmount: number;
    createdAt: string;
    items: Array<{ productName: string; quantity: number }>;
  }>;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchStats = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/admin/stats?t=' + Date.now(), { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        setStats(data.data);
      }
    } catch (err) {
      console.error('Error fetching admin dashboard stats:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleQuickStatus = async (orderId: string, nextStatus: string) => {
    try {
      await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderStatus: nextStatus }),
      });
      fetchStats();
    } catch (err) {
      console.error('Quick status update error:', err);
    }
  };

  // Build 7-day sales bars from real recentOrders
  const weeklyBars = (() => {
    const days: { label: string; total: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-IN', { weekday: 'short' });
      const total = (stats?.recentOrders || [])
        .filter((o) => o.createdAt?.slice(0, 10) === key && o.orderStatus !== 'Cancelled')
        .reduce((sum, o) => sum + (o.totalAmount || 0), 0);
      days.push({ label, total });
    }
    return days;
  })();
  const maxBar = Math.max(1, ...weeklyBars.map((b) => b.total));

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-100 text-amber-900';
      case 'Confirmed':
        return 'bg-blue-100 text-blue-900';
      case 'Preparing':
        return 'bg-purple-100 text-purple-900';
      case 'Shipped':
        return 'bg-indigo-100 text-indigo-900';
      case 'Delivered':
        return 'bg-[#E9F2DA] text-[#1B3B2B]';
      case 'Cancelled':
        return 'bg-[#FFDAD6] text-[#93000A]';
      default:
        return 'bg-stone-100 text-stone-800';
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] text-[#4A661B] font-semibold block mb-1">
            Store Overview
          </span>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#111111] tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-sm text-[#525252] mt-0.5">
            Real-time sales, order fulfillment, and kitchen inventory updates.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={fetchStats}
            className="px-3.5 py-2.5 bg-white hover:bg-[#F2F6EC] text-[#1B3B2B] rounded-[12px] border border-[#D4D8CE] text-xs font-semibold cursor-pointer"
          >
            {isLoading ? 'Refreshing...' : 'Refresh'}
          </button>
          <Link
            href="/admin/products/new"
            className="px-4 py-2.5 rounded-[12px] bg-[#4A661B] hover:bg-[#3B5215] text-white text-xs font-semibold"
          >
            + Add Product
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="bg-white p-5 rounded-[16px] border border-[#D4D8CE]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#525252]">Total Revenue</p>
          <p className="text-2xl sm:text-3xl font-semibold text-[#1B3B2B] tabular-nums mt-2">
            ₹{stats?.totalRevenue?.toLocaleString('en-IN') || '0'}
          </p>
          <p className="text-xs text-[#525252] mt-1">From {stats?.totalOrders || 0} orders</p>
        </div>

        <div className="bg-white p-5 rounded-[16px] border border-[#D4D8CE]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#525252]">Total Orders</p>
          <p className="text-2xl sm:text-3xl font-semibold text-[#111111] tabular-nums mt-2">
            {stats?.totalOrders || 0}
          </p>
          <p className="text-xs text-[#4A661B] mt-1">{stats?.deliveredOrders || 0} delivered</p>
        </div>

        <div className="bg-white p-5 rounded-[16px] border border-[#D4D8CE]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#525252]">Orders to Pack</p>
          <p className="text-2xl sm:text-3xl font-semibold text-[#B45309] tabular-nums mt-2">
            {stats?.pendingOrders || 0}
          </p>
          <p className="text-xs text-[#525252] mt-1">Pending fulfillment</p>
        </div>

        <div className="bg-white p-5 rounded-[16px] border border-[#D4D8CE]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#525252]">Active Products</p>
          <p className="text-2xl sm:text-3xl font-semibold text-[#111111] tabular-nums mt-2">
            {stats?.activeProducts || 0}
          </p>
          <p className="text-xs text-[#525252] mt-1">Of {stats?.totalProducts || 0} SKUs</p>
        </div>
      </div>

      {/* Weekly Sales Analytics */}
      <div className="bg-white p-6 rounded-[20px] border border-[#D4D8CE] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#111111]">Weekly Sales Analytics</h2>
            <p className="text-xs text-[#525252]">Last 7 days revenue from recent orders</p>
          </div>
          <Link href="/admin/orders" className="text-xs font-semibold text-[#4A661B] hover:underline">
            View Full Report →
          </Link>
        </div>
        <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-36 pt-4">
          {weeklyBars.map((bar) => {
            const pct = bar.total > 0 ? Math.max(12, Math.round((bar.total / maxBar) * 100)) : 4;
            return (
              <div key={bar.label} className="flex flex-col items-center gap-1.5 h-full justify-end">
                <span className="text-[10px] text-[#525252] tabular-nums">
                  {bar.total > 0 ? `₹${bar.total}` : '—'}
                </span>
                <div
                  className={`w-full max-w-[40px] rounded-t-[8px] transition-all ${
                    bar.total > 0 ? 'bg-[#4A661B]' : 'bg-[#EBEBEB]'
                  }`}
                  style={{ height: `${pct}%` }}
                />
                <span className="text-[11px] font-medium text-[#525252]">{bar.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Recent Orders & Low Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-[20px] p-6 border border-[#D4D8CE] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#111111]">Recent Orders</h2>
            <Link href="/admin/orders" className="text-xs font-semibold text-[#4A661B] hover:underline">
              Manage All →
            </Link>
          </div>

          <div className="space-y-3">
            {(stats?.recentOrders || []).length === 0 ? (
              <p className="text-sm text-[#525252] py-6 text-center">No recent orders yet.</p>
            ) : (
              stats!.recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="p-4 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#111111]">{order.orderNumber}</span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${getStatusBadge(order.orderStatus)}`}>
                        {order.orderStatus}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#111111]">{order.customerName}</p>
                    <p className="text-xs text-[#525252]">
                      {order.items.map((i) => `${i.productName} ×${i.quantity}`).join(', ')}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3">
                    <span className="font-semibold text-sm tabular-nums">₹{order.totalAmount}</span>
                    {order.orderStatus === 'Pending' && (
                      <button
                        type="button"
                        onClick={() => handleQuickStatus(order.id, 'Confirmed')}
                        className="px-3 py-1.5 rounded-[8px] bg-[#4A661B] text-white text-xs font-semibold cursor-pointer"
                      >
                        Confirm
                      </button>
                    )}
                    {order.orderStatus === 'Confirmed' && (
                      <button
                        type="button"
                        onClick={() => handleQuickStatus(order.id, 'Shipped')}
                        className="px-3 py-1.5 rounded-[8px] bg-[#1B3B2B] text-white text-xs font-semibold cursor-pointer"
                      >
                        Mark Shipped
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="lg:col-span-4 bg-white rounded-[20px] p-6 border border-[#D4D8CE] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#111111]">Low-Stock Alerts</h2>
            <Link href="/admin/products" className="text-xs font-semibold text-[#4A661B] hover:underline">
              Inventory →
            </Link>
          </div>

          <div className="space-y-3">
            {(stats?.lowStockProducts || []).length === 0 ? (
              <div className="p-4 rounded-[12px] bg-[#F2F6EC] text-xs text-[#1B3B2B] font-medium">
                All products are well-stocked.
              </div>
            ) : (
              stats!.lowStockProducts.map((p) => (
                <div
                  key={p.id}
                  className="p-3 rounded-[12px] bg-[#FFEDE5] border border-[#B45309]/20 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#111111] truncate">{p.name}</p>
                    <p className="text-[11px] text-[#9B4500] font-semibold">
                      Only {p.stockQuantity} left (threshold {p.lowStockThreshold})
                    </p>
                  </div>
                  <Link
                    href={`/admin/products/${p.id}/edit`}
                    className="px-3 py-1.5 rounded-[8px] bg-white border border-[#D4D8CE] text-xs font-semibold text-[#111111] shrink-0"
                  >
                    Update
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
