import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/admin';
import { checkServiceability, isShiprocketConfigured, ShiprocketApiError } from '@/lib/shiprocket';

export async function POST(req: NextRequest) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    if (!isShiprocketConfigured()) {
      return NextResponse.json(
        { error: 'Shiprocket credentials are not configured in environment variables.' },
        { status: 503 }
      );
    }

    const body = (await req.json()) as {
      orderId?: string;
      deliveryPostcode?: string;
      pickupPostcode?: string;
      weight?: number;
      cod?: boolean;
    };

    let deliveryPostcode = body.deliveryPostcode?.trim() || '';
    let weight = body.weight ?? 0.5;
    let isCod = Boolean(body.cod);
    let declaredValue: number | undefined;

    if (body.orderId) {
      const order = await prisma.order.findUnique({
        where: { id: body.orderId },
        include: { shippingAddress: true, items: true, shipment: true },
      });
      if (!order) {
        return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
      }
      if (!order.shippingAddress?.pincode) {
        return NextResponse.json({ error: 'Order is missing a delivery PIN code.' }, { status: 400 });
      }
      deliveryPostcode = deliveryPostcode || order.shippingAddress.pincode;
      weight =
        body.weight ??
        order.shipment?.weight ??
        Math.max(0.5, order.items.reduce((acc, i) => acc + i.quantity * 0.25, 0));
      declaredValue = order.grandTotal / 100;

      let notesObj: Record<string, unknown> = {};
      try {
        if (order.notes) notesObj = JSON.parse(order.notes);
      } catch {
        notesObj = {};
      }
      const pm = String(notesObj.paymentMethod || '');
      isCod = body.cod !== undefined ? body.cod : !pm.startsWith('RAZORPAY') && order.paymentStatus !== 'paid';
    }

    if (!/^\d{6}$/.test(deliveryPostcode)) {
      return NextResponse.json(
        { error: 'A valid 6-digit delivery PIN code is required.' },
        { status: 400 }
      );
    }

    const result = await checkServiceability({
      pickupPostcode: body.pickupPostcode,
      deliveryPostcode,
      weight,
      cod: isCod,
      declaredValue,
      orderId: body.orderId,
    });

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (err) {
    const status = err instanceof ShiprocketApiError ? err.statusCode : 500;
    const message = err instanceof Error ? err.message : 'Serviceability check failed';
    return NextResponse.json({ error: message }, { status: status >= 400 && status < 600 ? status : 500 });
  }
}
