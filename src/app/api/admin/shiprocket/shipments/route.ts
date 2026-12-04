import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/admin';
import { getPickupLocations, isShiprocketConfigured } from '@/lib/shiprocket';

export async function GET(req: NextRequest) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { searchParams } = new URL(req.url);
    const filter = searchParams.get('filter') || 'all';
    const search = searchParams.get('search')?.trim() || '';

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { orderNumber: { contains: search } },
        { user: { email: { contains: search } } },
        { shippingAddress: { fullName: { contains: search } } },
        { shippingAddress: { pincode: { contains: search } } },
        { shipment: { awbCode: { contains: search } } },
        { shipment: { shiprocketOrderId: { contains: search } } },
      ];
    }

    if (filter === 'unsynced') {
      where.status = { not: 'cancelled' };
      where.OR = [{ shipment: null }, { shipment: { syncStatus: { in: ['PENDING', 'FAILED'] } } }];
    } else if (filter === 'failed') {
      where.shipment = { syncStatus: 'FAILED' };
    } else if (filter === 'ready_for_awb') {
      where.shipment = { syncStatus: 'SYNCED', awbCode: null };
    } else if (filter === 'in_transit') {
      where.shipment = {
        shipmentStatus: { in: ['PICKUP_SCHEDULED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'] },
      };
    } else if (filter === 'delivered') {
      where.shipment = { shipmentStatus: 'DELIVERED' };
    } else if (filter === 'rto_cancelled') {
      where.shipment = {
        shipmentStatus: { in: ['RTO_INITIATED', 'RTO_DELIVERED', 'CANCELLED'] },
      };
    }

    const [orders, allOrdersForMetrics, failedLogs] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          user: { select: { email: true } },
          shippingAddress: true,
          shipment: true,
          items: {
            select: {
              id: true,
              productName: true,
              quantity: true,
              price: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
      prisma.order.findMany({
        select: {
          id: true,
          status: true,
          shipment: {
            select: {
              syncStatus: true,
              shipmentStatus: true,
              awbCode: true,
            },
          },
        },
      }),
      prisma.shiprocketApiLog.findMany({
        where: { success: false },
        orderBy: { createdAt: 'desc' },
        take: 30,
        include: {
          order: { select: { orderNumber: true } },
        },
      }),
    ]);

    const configured = isShiprocketConfigured();
    let pickupLocations: Array<{ pickup_location: string; pin_code: string; city: string; state: string }> = [];
    if (configured && searchParams.get('includePickups') === '1') {
      try {
        const locs = await getPickupLocations();
        pickupLocations = locs.map((l) => ({
          pickup_location: l.pickup_location,
          pin_code: String(l.pin_code),
          city: l.city,
          state: l.state,
        }));
      } catch {
        pickupLocations = [];
      }
    }

    const stats = {
      totalOrders: allOrdersForMetrics.length,
      syncedCount: allOrdersForMetrics.filter((o) => o.shipment?.syncStatus === 'SYNCED').length,
      failedCount: allOrdersForMetrics.filter((o) => o.shipment?.syncStatus === 'FAILED').length,
      awbAssignedCount: allOrdersForMetrics.filter((o) => Boolean(o.shipment?.awbCode)).length,
      inTransitCount: allOrdersForMetrics.filter((o) =>
        ['PICKUP_SCHEDULED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'].includes(
          o.shipment?.shipmentStatus || ''
        )
      ).length,
      deliveredCount: allOrdersForMetrics.filter(
        (o) => o.shipment?.shipmentStatus === 'DELIVERED'
      ).length,
      failedApiLogCount: failedLogs.length,
    };

    const formattedOrders = orders.map((o) => {
      let notesObj: Record<string, unknown> = {};
      try {
        if (o.notes) notesObj = JSON.parse(o.notes);
      } catch {
        notesObj = {};
      }
      return {
        id: o.id,
        orderNumber: o.orderNumber,
        status: o.status,
        paymentStatus: o.paymentStatus,
        paymentMethod: String(notesObj.paymentMethod || 'COD'),
        grandTotal: o.grandTotal / 100,
        customerEmail: o.user.email,
        shippingAddress: o.shippingAddress,
        itemsCount: o.items.reduce((acc, i) => acc + i.quantity, 0),
        items: o.items.map((i) => ({
          id: i.id,
          productName: i.productName,
          quantity: i.quantity,
          price: i.price / 100,
        })),
        createdAt: o.createdAt.toISOString(),
        shipment: o.shipment
          ? {
              ...o.shipment,
              syncedAt: o.shipment.syncedAt?.toISOString() ?? null,
              lastTrackedAt: o.shipment.lastTrackedAt?.toISOString() ?? null,
              createdAt: o.shipment.createdAt.toISOString(),
              updatedAt: o.shipment.updatedAt.toISOString(),
            }
          : null,
      };
    });

    return NextResponse.json({
      configured,
      pickupLocations,
      stats,
      orders: formattedOrders,
      failedLogs: failedLogs.map((l) => ({
        id: l.id,
        orderId: l.orderId,
        orderNumber: l.order?.orderNumber ?? null,
        action: l.action,
        endpoint: l.endpoint,
        method: l.method,
        statusCode: l.statusCode,
        attempt: l.attempt,
        errorMessage: l.errorMessage,
        createdAt: l.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error('[GET /api/admin/shiprocket/shipments]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
