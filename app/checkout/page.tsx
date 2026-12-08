'use client';

import { useState, useEffect, Suspense } from 'react';
import { useCart } from '@/context/CartContext';
import { useCustomerAuth } from '@/context/CustomerAuthContext';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

interface SavedAddress {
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

function CheckoutContent() {
  const { items, getTotal, clearCart } = useCart();
  const { customer, sendOtp, verifyOtp } = useCustomerAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCoupon = searchParams.get('coupon') || '';

  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('new');
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400001',
  });

  const [couponCode, setCouponCode] = useState(initialCoupon);
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<'online' | 'cod'>('online');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);

  const subtotal = getTotal();
  const couponDiscount = appliedCoupon?.discount || 0;
  const onlineDiscount = paymentMethod === 'online' ? Math.round(subtotal * 0.05) : 0;
  const deliveryCharge = subtotal > 499 ? 0 : 60;
  const grandTotal = Math.max(0, subtotal - couponDiscount - onlineDiscount + deliveryCharge);

  // Load saved addresses when logged in
  useEffect(() => {
    if (customer) {
      setPhone(customer.phone || '');
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || customer.name || '',
        phone: prev.phone || customer.phone || '',
        email: prev.email || (customer.email?.includes('@phone.nutrighar.com') ? '' : customer.email || ''),
        address: prev.address || customer.address || '',
        city: prev.city || customer.city || 'Mumbai',
        state: prev.state || customer.state || 'Maharashtra',
        pincode: prev.pincode || customer.postalCode || '400001',
      }));

      fetch('/api/addresses')
        .then((r) => r.json())
        .then((data) => {
          if (data.success && Array.isArray(data.data) && data.data.length > 0) {
            setSavedAddresses(data.data);
            const def = data.data.find((a: SavedAddress) => a.isDefault) || data.data[0];
            setSelectedAddressId(def.id);
            setFormData((prev) => ({
              ...prev,
              fullName: def.fullName,
              phone: def.phone,
              address: def.line1 + (def.line2 ? `, ${def.line2}` : ''),
              city: def.city,
              state: def.state,
              pincode: def.postalCode,
            }));
          }
        })
        .catch(() => {});
    }
  }, [customer]);

  const validateCoupon = async (code: string) => {
    if (!code.trim()) return;
    setCouponMsg(null);
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim(), subtotal }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setAppliedCoupon({ code: data.data.code, discount: data.data.discount });
        setCouponCode('');
      } else {
        setCouponMsg(data.error || 'Invalid coupon');
      }
    } catch {
      setCouponMsg('Failed to validate coupon');
    }
  };

  // Auto-validate initial coupon from cart
  useEffect(() => {
    if (initialCoupon && subtotal > 0 && !appliedCoupon) {
      validateCoupon(initialCoupon);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCoupon, subtotal]);

  const handleSelectAddress = (addr: SavedAddress) => {
    setSelectedAddressId(addr.id);
    setFormData((prev) => ({
      ...prev,
      fullName: addr.fullName,
      phone: addr.phone,
      address: addr.line1 + (addr.line2 ? `, ${addr.line2}` : ''),
      city: addr.city,
      state: addr.state,
      pincode: addr.postalCode,
    }));
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const cleanPhone = phone.trim().replace(/[^0-9]/g, '');
    if (cleanPhone.length !== 10) {
      setAuthError('Enter a valid 10-digit mobile number');
      return;
    }
    try {
      setAuthLoading(true);
      const res = await sendOtp(cleanPhone, formData.fullName, 'sms');
      if (res.success) {
        setOtpSent(true);
        setDemoCode(res.otp || res.demoOtp || null);
      } else {
        setAuthError(res.error || 'Failed to send OTP');
      }
    } catch {
      setAuthError('Connection error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (otpCode.trim().length < 6) {
      setAuthError('Enter the 6-digit OTP');
      return;
    }
    try {
      setAuthLoading(true);
      const res = await verifyOtp(phone, otpCode.trim());
      if (!res.success) {
        setAuthError(res.error || 'Invalid OTP');
      }
    } catch {
      setAuthError('Verification error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError(null);

    if (!formData.fullName || !formData.phone || !formData.address || !formData.city || !formData.pincode) {
      setOrderError('Please complete all required delivery address fields.');
      return;
    }

    const emailToUse =
      formData.email.trim() ||
      (customer?.email && !customer.email.includes('@phone.nutrighar.com')
        ? customer.email
        : `${formData.phone.replace(/[^0-9]/g, '')}@phone.nutrighar.com`);

    try {
      setIsSubmitting(true);
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: formData.fullName,
          customerEmail: emailToUse,
          customerPhone: formData.phone,
          addressLine1: formData.address,
          city: formData.city,
          state: formData.state,
          postalCode: formData.pincode,
          paymentMethod,
          paymentStatus: paymentMethod === 'cod' ? 'COD' : 'Paid',
          couponCode: appliedCoupon?.code || null,
          items: items.map((i) => ({
            productId: i.id,
            productName: i.name,
            productPrice: i.price,
            productCategory: i.categorySlug || i.category,
            productImage: i.image,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (data.success && data.data) {
        localStorage.setItem(
          'lastOrder',
          JSON.stringify({
            orderNumber: data.data.orderNumber,
            customerName: data.data.customerName,
            email: data.data.customerEmail,
            phone: data.data.customerPhone,
            address: data.data.addressLine1,
            city: data.data.city,
            state: data.data.state,
            pincode: data.data.postalCode,
            subtotal: data.data.subtotal,
            deliveryCharge: data.data.deliveryCharge,
            discountAmount: data.data.discountAmount,
            total: data.data.totalAmount,
            items: data.data.items.map((it: any) => ({
              id: it.id,
              name: it.productName,
              price: it.productPrice,
              quantity: it.quantity,
            })),
          })
        );
        clearCart();
        router.push(`/order-success?orderNumber=${encodeURIComponent(data.data.orderNumber)}`);
      } else {
        setOrderError(data.error || 'Could not place order. Please try again.');
      }
    } catch {
      setOrderError('Network error while placing order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] bg-white flex items-center justify-center px-4">
        <div className="max-w-md w-full p-8 rounded-[20px] bg-[#F2F6EC] border border-[#D4D8CE] text-center space-y-4">
          <h1 className="text-xl font-semibold text-[#111111]">Your Cart is Empty</h1>
          <Link
            href="/products"
            className="inline-block px-6 py-3 rounded-[12px] bg-[#4A661B] text-white text-sm font-semibold"
          >
            Browse Pantry
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#111111] pb-24 lg:pb-12">
      <div className="bg-white border-b border-[#D4D8CE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#111111]">Delivery &amp; Payment</h1>
          <p className="text-xs sm:text-sm text-[#525252] mt-0.5">
            Fast, secure checkout for your homemade Nutri Ghar order
          </p>
        </div>
      </div>

      <form
        onSubmit={handlePlaceOrder}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8"
      >
        <div className="lg:col-span-7 space-y-6">
          {/* Quick OTP Verification if Guest */}
          {!customer && (
            <div className="p-6 rounded-[20px] bg-white border border-[#D4D8CE] space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-[#111111]">Quick Mobile Verification (Optional)</h2>
                <Link href="/login?redirect=/checkout" className="text-xs font-semibold text-[#4A661B] hover:underline">
                  Full Login →
                </Link>
              </div>
              {!otpSent ? (
                <div className="flex gap-2">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="flex-1 px-4 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm focus:outline-none focus:border-[#4A661B]"
                  />
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={authLoading}
                    className="px-4 py-2.5 rounded-[12px] bg-[#1B3B2B] text-white text-xs font-semibold cursor-pointer"
                  >
                    {authLoading ? 'Sending...' : 'Send OTP'}
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="Enter 6-digit OTP"
                      className="flex-1 px-4 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm font-mono focus:outline-none focus:border-[#4A661B]"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyOtp}
                      disabled={authLoading}
                      className="px-4 py-2.5 rounded-[12px] bg-[#4A661B] text-white text-xs font-semibold cursor-pointer"
                    >
                      Verify OTP
                    </button>
                  </div>
                  {demoCode && (
                    <p className="text-xs text-[#4A661B] font-mono">Dev OTP: {demoCode}</p>
                  )}
                </div>
              )}
              {authError && <p className="text-xs text-[#BA1A1A]">{authError}</p>}
            </div>
          )}

          {/* 1. Delivery Address */}
          <div className="p-6 rounded-[20px] bg-white border border-[#D4D8CE] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#111111]">1. Delivery Address</h2>
              {customer && (
                <Link href="/addresses" className="text-xs font-semibold text-[#4A661B] hover:underline">
                  Manage Addresses
                </Link>
              )}
            </div>

            {savedAddresses.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => handleSelectAddress(addr)}
                    className={`p-3.5 rounded-[12px] border text-left transition-colors cursor-pointer ${
                      selectedAddressId === addr.id
                        ? 'bg-[#F2F6EC] border-[#4A661B]'
                        : 'bg-[#F7F8F5] border-[#D4D8CE] hover:border-[#4A661B]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold uppercase text-[#4A661B]">{addr.label}</span>
                      {addr.isDefault && (
                        <span className="text-[10px] bg-white px-2 py-0.5 rounded-full border border-[#D4D8CE]">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-[#111111]">{addr.fullName}</p>
                    <p className="text-xs text-[#525252] line-clamp-1">{addr.line1}</p>
                    <p className="text-xs text-[#525252]">
                      {addr.city}, {addr.state} - {addr.postalCode}
                    </p>
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#525252] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm focus:outline-none focus:border-[#4A661B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#525252] mb-1">Mobile Number *</label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm focus:outline-none focus:border-[#4A661B]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#525252] mb-1">Email (for receipt)</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm focus:outline-none focus:border-[#4A661B]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#525252] mb-1">House / Street / Landmark *</label>
                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm focus:outline-none focus:border-[#4A661B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#525252] mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm focus:outline-none focus:border-[#4A661B]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#525252] mb-1">State *</label>
                  <input
                    type="text"
                    required
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm focus:outline-none focus:border-[#4A661B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#525252] mb-1">PIN Code *</label>
                  <input
                    type="text"
                    required
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm font-mono focus:outline-none focus:border-[#4A661B]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 2. Payment Method */}
          <div className="p-6 rounded-[20px] bg-white border border-[#D4D8CE] space-y-4">
            <h2 className="text-lg font-semibold text-[#111111]">2. Payment Method</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('online')}
                className={`p-4 rounded-[12px] border text-left cursor-pointer ${
                  paymentMethod === 'online'
                    ? 'bg-[#F2F6EC] border-[#4A661B]'
                    : 'bg-[#F7F8F5] border-[#D4D8CE]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-[#111111]">Pay Online (UPI / Card)</span>
                  <span className="text-[10px] font-semibold bg-[#4A661B] text-white px-2 py-0.5 rounded-full">
                    Save 5%
                  </span>
                </div>
                <p className="text-xs text-[#525252]">Instant 5% prepaid discount applied</p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('cod')}
                className={`p-4 rounded-[12px] border text-left cursor-pointer ${
                  paymentMethod === 'cod'
                    ? 'bg-[#F2F6EC] border-[#4A661B]'
                    : 'bg-[#F7F8F5] border-[#D4D8CE]'
                }`}
              >
                <p className="text-sm font-semibold text-[#111111] mb-1">Cash on Delivery (COD)</p>
                <p className="text-xs text-[#525252]">Pay via cash or UPI at your doorstep</p>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="p-6 rounded-[20px] bg-white border border-[#D4D8CE] space-y-5 sticky top-24">
            <h2 className="text-lg font-semibold text-[#111111]">
              Order Summary ({items.reduce((a, b) => a + b.quantity, 0)})
            </h2>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 rounded-[8px] object-cover border border-[#D4D8CE] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-medium text-[#111111] truncate">{item.name}</p>
                      <p className="text-xs text-[#525252]">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-semibold tabular-nums shrink-0">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            {/* Coupon */}
            <div className="pt-3 border-t border-[#EBEBEB] space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Promo code"
                  className="flex-1 px-3.5 py-2 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-xs font-mono uppercase"
                />
                <button
                  type="button"
                  onClick={() => validateCoupon(couponCode)}
                  className="px-4 py-2 rounded-[12px] bg-[#1B3B2B] text-white text-xs font-semibold cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {couponMsg && <p className="text-xs text-[#BA1A1A]">{couponMsg}</p>}
              {appliedCoupon && (
                <p className="text-xs text-[#4A661B] font-semibold">
                  ✓ {appliedCoupon.code} applied (−₹{appliedCoupon.discount})
                </p>
              )}
            </div>

            <div className="space-y-2 pt-3 border-t border-[#D4D8CE] text-sm">
              <div className="flex justify-between text-[#525252]">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#111111]">₹{subtotal}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-[#4A661B]">
                  <span>Coupon Discount</span>
                  <span className="tabular-nums">−₹{couponDiscount}</span>
                </div>
              )}
              {onlineDiscount > 0 && (
                <div className="flex justify-between text-[#4A661B]">
                  <span>5% Online Payment Savings</span>
                  <span className="tabular-nums">−₹{onlineDiscount}</span>
                </div>
              )}
              <div className="flex justify-between text-[#525252]">
                <span>Delivery</span>
                <span className="tabular-nums text-[#111111]">
                  {deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#D4D8CE] text-lg font-semibold text-[#111111]">
                <span>Total</span>
                <span className="tabular-nums">₹{grandTotal}</span>
              </div>
            </div>

            {orderError && (
              <div className="p-3 rounded-[12px] bg-[#FFDAD6] text-[#93000A] text-xs font-medium">
                {orderError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-6 rounded-[12px] bg-[#4A661B] hover:bg-[#3B5215] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? 'Placing Order...' : `Pay ₹${grandTotal} & Place Order`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center bg-white">
          <div className="w-8 h-8 border-4 border-[#4A661B] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
