import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { isShiprocketConfigured } from '@/lib/shiprocket';
import { refreshTrackingForOrder } from '@/lib/shiprocket-sync';
import {
  CanonicalShipmentStatus,
  FORWARD_TRACKING_MILESTONES,
  getMilestoneStepIndex,
  SHIPMENT_STATUS_LABELS,
} from '@/lib/shiprocket-status';

function parseTrackingEvents(raw: string | null | undefined) {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const forceRefresh = new URL(req.url).searchParams.get('refresh') === '1';

    const order = await prisma.order.findFirst({
      where: { id, userId: session.userId },
      include: {
        shipment: true,
        shippingAddress: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    let shipment = order.shipment;

    // Live refresh if requested and cooldown (2 minutes) has passed
    if (
      forceRefresh &&
      shipment &&
      isShiprocketConfigured() &&
      (shipment.awbCode || shipment.shipmentId)
    ) {
      const lastTracked = shipment.lastTrackedAt?.getTime() ?? 0;
      if (Date.now() - lastTracked > 2 * 60 * 1000) {
        try {
          shipment = await refreshTrackingForOrder(order.id);
        } catch (err) {
          console.warn('[Customer Tracking Refresh]', err);
        }
      }
    }

    let canonicalStatus: CanonicalShipmentStatus = 'ORDER_CONFIRMED';
    if (order.status === 'cancelled' || shipment?.shipmentStatus === 'CANCELLED') {
      canonicalStatus = 'CANCELLED';
    } else if (shipment?.shipmentStatus) {
      canonicalStatus = shipment.shipmentStatus as CanonicalShipmentStatus;
    } else if (order.status === 'delivered') {
      canonicalStatus = 'DELIVERED';
    } else if (order.status === 'shipped') {
      canonicalStatus = 'IN_TRANSIT';
    } else if (order.status === 'packed') {
      canonicalStatus = 'AWB_ASSIGNED';
    }

    const isRto = canonicalStatus === 'RTO_INITIATED' || canonicalStatus === 'RTO_DELIVERED';
    const isCancelled = canonicalStatus === 'CANCELLED';
    const currentStepIdx = getMilestoneStepIndex(canonicalStatus);

    const milestones = FORWARD_TRACKING_MILESTONES.map((m, idx) => ({
      key: m.key,
      label: m.label,
      description: m.description,
      completed: !isCancelled && !isRto && currentStepIdx >= idx,
      current: !isCancelled && !isRto && currentStepIdx === idx,
    }));

    return NextResponse.json({
      orderId: order.id,
      orderNumber: order.orderNumber,
      orderStatus: order.status,
      paymentStatus: order.paymentStatus,
      canonicalStatus,
      statusLabel: SHIPMENT_STATUS_LABELS[canonicalStatus] || canonicalStatus,
      isRto,
      isCancelled,
      milestones,
      shipment: shipment
        ? {
            awbCode: shipment.awbCode,
            courierName: shipment.courierName,
            trackingUrl: shipment.trackingUrl,
            pickupStatus: shipment.pickupStatus,
            pickupScheduledDate: shipment.pickupScheduledDate,
            estimatedDeliveryDate: shipment.estimatedDeliveryDate,
            rawStatus: shipment.rawStatus,
            lastTrackedAt: shipment.lastTrackedAt?.toISOString() ?? null,
            scans: parseTrackingEvents(shipment.trackingEvents),
          }
        : null,
    });
  } catch (err) {
    console.error('[GET /api/account/orders/[id]/tracking]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
