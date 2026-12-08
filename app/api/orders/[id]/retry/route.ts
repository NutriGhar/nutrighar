import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getOrderById, updateOrderStatus } from '@/lib/db';
import { getCustomerSession } from '@/lib/customerAuth';
import { sendOrderConfirmationEmail } from '@/lib/email';
import prisma from '@/lib/prisma';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();
    const paymentMethod: 'online' | 'cod' = body.paymentMethod === 'cod' ? 'cod' : 'online';
    const simulateFail = Boolean(body.simulateFail);

    const order = await getOrderById(id);
    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }

    const customer = await getCustomerSession();
    const cookieStore = await cookies();
    const recentOrderId = cookieStore.get('nutri_ghar_recent_order')?.value;

    const customerMatches =
      customer &&
      ((order.customerId && order.customerId === customer.id) ||
        (customer.email && order.customerEmail.toLowerCase() === customer.email.toLowerCase()) ||
        (customer.phone && order.customerPhone.includes(customer.phone.replace(/[^0-9]/g, '').slice(-10))));

    const isRecentGuestOrder = recentOrderId && (recentOrderId === order.id || recentOrderId === order.orderNumber);

    if (!customerMatches && !isRecentGuestOrder) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    if (order.paymentStatus === 'Paid') {
      return NextResponse.json({ success: true, data: order });
    }

    const nextPaymentStatus = simulateFail ? 'Failed' : paymentMethod === 'cod' ? 'COD' : 'Paid';
    const nextOrderStatus = simulateFail ? 'Pending' : 'Confirmed';

    await prisma.order.update({
      where: { id: order.id },
      data: { paymentMethod },
    });

    const updated = await updateOrderStatus(order.id, nextOrderStatus, nextPaymentStatus);

    if (updated && !simulateFail) {
      sendOrderConfirmationEmail({
        orderNumber: updated.orderNumber,
        customerName: updated.customerName,
        customerEmail: updated.customerEmail,
        customerPhone: updated.customerPhone,
        addressLine1: updated.addressLine1,
        addressLine2: updated.addressLine2,
        city: updated.city,
        state: updated.state,
        postalCode: updated.postalCode,
        totalAmount: updated.totalAmount,
        deliveryCharge: updated.deliveryCharge,
        paymentStatus: updated.paymentStatus,
        items: updated.items || [],
      }).catch((err) => console.error('Retry email error:', err));
    }

    return NextResponse.json({ success: !simulateFail, data: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to retry payment' },
      { status: 500 }
    );
  }
}
