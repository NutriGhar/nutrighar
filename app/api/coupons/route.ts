import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const DEFAULT_COUPONS = [
  {
    code: 'NUTRI15',
    title: 'Flat 15% Off Homemade Pantry',
    description: 'Valid on all dry fruit laddus, peanut butters, and protein blends.',
    discountType: 'percent',
    discountValue: 15,
    minOrderAmount: 499,
    maxDiscount: 300,
    isActive: true,
  },
  {
    code: 'WELCOME10',
    title: 'Flat 10% Off First Order',
    description: 'Welcome offer for new Nutri Ghar kitchen members.',
    discountType: 'percent',
    discountValue: 10,
    minOrderAmount: 299,
    maxDiscount: 200,
    isActive: true,
  },
  {
    code: 'FESTIVE150',
    title: '₹150 Off Above ₹1,499',
    description: 'Instant ₹150 savings on family-size pantry & gifting orders.',
    discountType: 'flat',
    discountValue: 150,
    minOrderAmount: 1499,
    maxDiscount: 150,
    isActive: true,
  },
];

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const includeAll = searchParams.get('all') === 'true';
    const admin = includeAll ? await getAdminSession() : null;

    let coupons = await prisma.coupon.findMany({
      where: admin ? {} : { isActive: true },
      orderBy: { createdAt: 'desc' },
    });

    if (coupons.length === 0) {
      for (const c of DEFAULT_COUPONS) {
        await prisma.coupon.upsert({
          where: { code: c.code },
          update: {},
          create: c,
        });
      }
      coupons = await prisma.coupon.findMany({
        where: admin ? {} : { isActive: true },
        orderBy: { createdAt: 'desc' },
      });
    }

    return NextResponse.json({ success: true, data: coupons });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message || 'Failed to fetch coupons' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    if (!body.code || !body.title || body.discountValue === undefined) {
      return NextResponse.json({ success: false, error: 'Code, title, and discountValue are required' }, { status: 400 });
    }

    const created = await prisma.coupon.create({
      data: {
        code: String(body.code).trim().toUpperCase(),
        title: String(body.title).trim(),
        description: body.description?.trim() || null,
        discountType: body.discountType === 'flat' ? 'flat' : 'percent',
        discountValue: Number(body.discountValue),
        minOrderAmount: Number(body.minOrderAmount) || 0,
        maxDiscount: body.maxDiscount ? Number(body.maxDiscount) : null,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
      },
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message || 'Failed to create coupon' }, { status: 500 });
  }
}
