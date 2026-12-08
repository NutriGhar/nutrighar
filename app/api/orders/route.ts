import { NextResponse } from 'next/server';
import { getOrders, getCustomerOrders, createOrder } from '@/lib/db';
import { sendOrderConfirmationEmail } from '@/lib/email';
import { getAdminSession } from '@/lib/auth';
import { getCustomerSession } from '@/lib/customerAuth';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

// GET: Fetch orders (admin gets all; customer gets own orders)
export async function GET(request: Request) {
  try {
    const admin = await getAdminSession();
    if (admin) {
      const { searchParams } = new URL(request.url);
      const status = searchParams.get('status') || undefined;
      const orders = await getOrders(status);
      return NextResponse.json({ success: true, data: orders }, { headers: NO_CACHE_HEADERS });
    }

    const customer = await getCustomerSession();
    if (customer) {
      const orders = await getCustomerOrders(customer);
      return NextResponse.json({ success: true, data: orders }, { headers: NO_CACHE_HEADERS });
    }

    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401, headers: NO_CACHE_HEADERS });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch orders' },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

async function computeCouponDiscount(couponCode: string | undefined, subtotal: number): Promise<{ code: string | null; discount: number }> {
  if (!couponCode) return { code: null, discount: 0 };
  const cleanCode = couponCode.trim().toUpperCase();
  try {
    const coupon = await prisma.coupon.findUnique({ where: { code: cleanCode } });
    if (coupon && coupon.isActive && (!coupon.expiresAt || coupon.expiresAt > new Date()) && subtotal >= coupon.minOrderAmount) {
      let discount =
        coupon.discountType === 'flat'
          ? coupon.discountValue
          : Math.round((subtotal * coupon.discountValue) / 100);
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
      return { code: cleanCode, discount: Math.min(subtotal, Math.max(0, discount)) };
    }
  } catch {
    // Fallback if coupons table is empty/unreachable
  }
  if (cleanCode === 'NUTRI15' || cleanCode === 'PAYDAY15') {
    return { code: cleanCode, discount: Math.round(subtotal * 0.15) };
  }
  return { code: null, discount: 0 };
}

// POST: Create a new order (from customer checkout)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const customer = await getCustomerSession();

    if (!body.customerName || !body.customerEmail || !body.customerPhone || !body.addressLine1 || !body.items?.length) {
      return NextResponse.json(
        { success: false, error: 'Customer information, delivery address, and ordered items are required.' },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    const subtotal = body.items.reduce(
      (sum: number, item: any) => sum + Number(item.productPrice || item.price) * (Number(item.quantity) || 1),
      0
    );
    const { code: validCoupon, discount: couponDiscount } = await computeCouponDiscount(body.couponCode, subtotal);
    const paymentMethod: 'online' | 'cod' = body.paymentMethod === 'cod' ? 'cod' : 'online';
    const onlineDiscount = paymentMethod === 'online' ? Math.round(subtotal * 0.05) : 0;
    const totalDiscount = Math.min(subtotal, couponDiscount + onlineDiscount);

    const order = await createOrder({
      customerName: body.customerName.trim(),
      customerEmail: body.customerEmail.trim(),
      customerPhone: body.customerPhone.trim(),
      addressLine1: body.addressLine1.trim(),
      addressLine2: body.addressLine2?.trim(),
      city: body.city?.trim() || 'Mumbai',
      state: body.state?.trim() || 'Maharashtra',
      postalCode: body.postalCode?.trim() || '400001',
      customerId: customer?.id ?? null,
      paymentMethod,
      couponCode: validCoupon,
      discountAmount: totalDiscount,
      paymentStatus: body.paymentStatus || (paymentMethod === 'cod' ? 'COD' : 'Paid'),
      items: body.items.map((item: any) => ({
        productId: item.productId || item.id,
        productName: item.productName || item.name,
        productPrice: Number(item.productPrice || item.price),
        productCategory: item.productCategory || item.category,
        productImage: item.productImage || item.image,
        quantity: Number(item.quantity) || 1,
      })),
    });

    if (order.paymentStatus !== 'Failed') {
      sendOrderConfirmationEmail({
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        customerPhone: order.customerPhone,
        addressLine1: order.addressLine1,
        addressLine2: order.addressLine2,
        city: order.city,
        state: order.state,
        postalCode: order.postalCode,
        totalAmount: order.totalAmount,
        deliveryCharge: order.deliveryCharge,
        paymentStatus: order.paymentStatus,
        items: order.items || [],
      }).catch((err) => console.error('Error sending order confirmation email:', err));
    }

    const response = NextResponse.json({ success: true, data: order }, { status: 201, headers: NO_CACHE_HEADERS });
    response.cookies.set({
      name: 'nutri_ghar_recent_order',
      value: order.id,
      httpOnly: true,
      path: '/',
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60,
    });
    return response;
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create order' },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
