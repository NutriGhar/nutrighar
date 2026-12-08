import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const code = String(body.code || '').trim().toUpperCase();
    const subtotal = Number(body.subtotal) || 0;

    if (!code) {
      return NextResponse.json({ success: false, error: 'Please enter a coupon code' }, { status: 400 });
    }

    const coupon = await prisma.coupon.findUnique({ where: { code } });
    if (!coupon || !coupon.isActive) {
      if (code === 'NUTRI15' || code === 'PAYDAY15') {
        const discount = Math.round(subtotal * 0.15);
        return NextResponse.json({
          success: true,
          data: { code, discount, title: 'Flat 15% Off' },
        });
      }
      return NextResponse.json({ success: false, error: 'Invalid or expired coupon code' }, { status: 404 });
    }

    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      return NextResponse.json({ success: false, error: 'This coupon has expired' }, { status: 400 });
    }

    if (subtotal < coupon.minOrderAmount) {
      return NextResponse.json(
        { success: false, error: `Minimum order of ₹${coupon.minOrderAmount} required for ${coupon.code}` },
        { status: 400 }
      );
    }

    let discount =
      coupon.discountType === 'flat'
        ? coupon.discountValue
        : Math.round((subtotal * coupon.discountValue) / 100);

    if (coupon.maxDiscount && discount > coupon.maxDiscount) {
      discount = coupon.maxDiscount;
    }

    return NextResponse.json({
      success: true,
      data: {
        code: coupon.code,
        discount: Math.min(subtotal, Math.max(0, discount)),
        title: coupon.title,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message || 'Failed to validate coupon' }, { status: 500 });
  }
}
