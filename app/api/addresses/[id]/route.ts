import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCustomerSession } from '@/lib/customerAuth';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const customer = await getCustomerSession();
    if (!customer) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const existing = await prisma.address.findFirst({
      where: { id, customerId: customer.id },
    });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Address not found' }, { status: 404 });
    }

    const body = await request.json();
    if (body.isDefault) {
      await prisma.address.updateMany({
        where: { customerId: customer.id },
        data: { isDefault: false },
      });
    }

    const updated = await prisma.address.update({
      where: { id },
      data: {
        ...(body.label !== undefined && { label: body.label.trim() }),
        ...(body.fullName !== undefined && { fullName: body.fullName.trim() }),
        ...(body.phone !== undefined && { phone: body.phone.trim() }),
        ...(body.line1 !== undefined && { line1: body.line1.trim() }),
        ...(body.line2 !== undefined && { line2: body.line2?.trim() || null }),
        ...(body.city !== undefined && { city: body.city.trim() }),
        ...(body.state !== undefined && { state: body.state.trim() }),
        ...(body.postalCode !== undefined && { postalCode: body.postalCode.trim() }),
        ...(body.isDefault !== undefined && { isDefault: Boolean(body.isDefault) }),
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message || 'Failed to update address' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  try {
    const customer = await getCustomerSession();
    if (!customer) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const existing = await prisma.address.findFirst({
      where: { id, customerId: customer.id },
    });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Address not found' }, { status: 404 });
    }

    await prisma.address.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message || 'Failed to delete address' }, { status: 500 });
  }
}
