import { prisma } from '@/lib/db';
import {
  assignAwb,
  cancelShiprocketShipment,
  createAdhocOrder,
  generateLabel,
  generateManifest,
  generatePickup,
  isShiprocketConfigured,
  resolvePickupConfig,
  ShiprocketApiError,
  trackShipment,
} from '@/lib/shiprocket';
import {
  CanonicalShipmentStatus,
  mapShipmentToOrderStatus,
  normalizeShiprocketStatus,
} from '@/lib/shiprocket-status';
import { sendOrderDeliveredEmail, sendOrderShippedEmail } from '@/lib/email';

const inflightOrderSyncs = new Map<string, Promise<SyncOrderResult>>();

export interface SyncOrderResult {
  success: boolean;
  alreadySynced?: boolean;
  skipped?: boolean;
  reason?: string;
  shipment?: {
    id: string;
    orderId: string;
    shiprocketOrderId: string | null;
    shipmentId: string | null;
    awbCode: string | null;
    courierName: string | null;
    shipmentStatus: string;
    syncStatus: string;
    lastError: string | null;
  };
}

function toOptionalInt(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : null;
}

function toOptionalString(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function formatIstOrderDate(date: Date): string {
  const istMs = date.getTime() + 5.5 * 60 * 60 * 1000;
  const ist = new Date(istMs);
  const yyyy = ist.getUTCFullYear();
  const mm = String(ist.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(ist.getUTCDate()).padStart(2, '0');
  const hh = String(ist.getUTCHours()).padStart(2, '0');
  const min = String(ist.getUTCMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

function splitName(fullName: string): { firstName: string; lastName: string } {
  const cleaned = fullName.trim().replace(/\s+/g, ' ');
  if (!cleaned) return { firstName: 'Customer', lastName: 'User' };
  const parts = cleaned.split(' ');
  if (parts.length === 1) {
    return { firstName: parts[0], lastName: '.' };
  }
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
  };
}

function sanitizePhone10(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length >= 10) {
    return digits.slice(-10);
  }
  return digits;
}

function parseOrderNotes(notes: string | null): Record<string, unknown> {
  if (!notes) return {};
  try {
    return JSON.parse(notes) as Record<string, unknown>;
  } catch {
    return {};
  }
}

async function updateOrderNotesShipping(
  orderId: string,
  patch: Record<string, unknown>
): Promise<void> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { notes: true },
  });
  const existing = parseOrderNotes(order?.notes ?? null);
  await prisma.order.update({
    where: { id: orderId },
    data: {
      notes: JSON.stringify({
        ...existing,
        ...patch,
      }),
    },
  });
}

/**
 * Idempotently syncs a VED-HUB order to Shiprocket.
 * Prevents duplicate shipments via an in-flight lock + DB `shiprocketOrderId` check.
 */
export async function syncOrderToShiprocket(
  orderId: string,
  options?: {
    pickupLocation?: string;
    dimensions?: { weight?: number; length?: number; breadth?: number; height?: number };
    forceRetry?: boolean;
  }
): Promise<SyncOrderResult> {
  const existingPromise = inflightOrderSyncs.get(orderId);
  if (existingPromise) {
    return existingPromise;
  }

  const work = (async (): Promise<SyncOrderResult> => {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        user: { select: { email: true, phone: true } },
        shippingAddress: true,
        items: {
          include: {
            product: { select: { sku: true, slug: true } },
          },
        },
        shipment: true,
      },
    });

    if (!order) {
      return { success: false, reason: 'Order not found.' };
    }

    if (order.status === 'cancelled') {
      return { success: false, skipped: true, reason: 'Cancelled orders cannot be synced.' };
    }

    // Duplicate shipment prevention
    if (
      order.shipment?.shiprocketOrderId &&
      order.shipment.syncStatus !== 'CANCELLED' &&
      !options?.forceRetry
    ) {
      return {
        success: true,
        alreadySynced: true,
        shipment: order.shipment,
      };
    }

    const notesObj = parseOrderNotes(order.notes);
    const paymentMethodRaw = String(notesObj.paymentMethod || '');
    const isOnlineOrder =
      paymentMethodRaw.startsWith('RAZORPAY') ||
      notesObj.gateway === 'razorpay' ||
      Boolean(notesObj.razorpayOrderId);

    // Do not sync unpaid Razorpay orders until payment is verified
    if (isOnlineOrder && order.paymentStatus !== 'paid') {
      return {
        success: false,
        skipped: true,
        reason: 'Online payment is not yet verified.',
      };
    }

    // Validate delivery address
    const addr = order.shippingAddress;
    if (!addr || !addr.addressLine1 || !addr.city || !addr.state || !/^\d{6}$/.test(addr.pincode)) {
      const errMsg = 'Incomplete or invalid shipping address / 6-digit PIN code.';
      const failed = await prisma.shipment.upsert({
        where: { orderId: order.id },
        create: {
          orderId: order.id,
          channelOrderId: order.orderNumber,
          syncStatus: 'FAILED',
          shipmentStatus: 'ORDER_CONFIRMED',
          lastError: errMsg,
        },
        update: {
          syncStatus: 'FAILED',
          lastError: errMsg,
        },
      });
      return { success: false, reason: errMsg, shipment: failed };
    }

    const phone10 = sanitizePhone10(addr.phone || order.user?.phone || '');
    if (phone10.length !== 10) {
      const errMsg = 'Valid 10-digit customer phone number is required for Shiprocket.';
      const failed = await prisma.shipment.upsert({
        where: { orderId: order.id },
        create: {
          orderId: order.id,
          channelOrderId: order.orderNumber,
          syncStatus: 'FAILED',
          shipmentStatus: 'ORDER_CONFIRMED',
          lastError: errMsg,
        },
        update: {
          syncStatus: 'FAILED',
          lastError: errMsg,
        },
      });
      return { success: false, reason: errMsg, shipment: failed };
    }

    if (!isShiprocketConfigured()) {
      const pendingShipment = await prisma.shipment.upsert({
        where: { orderId: order.id },
        create: {
          orderId: order.id,
          channelOrderId: order.orderNumber,
          syncStatus: 'PENDING',
          shipmentStatus: 'ORDER_CONFIRMED',
          lastError: 'Shiprocket credentials not configured in environment.',
        },
        update: {
          syncStatus: 'PENDING',
          lastError: 'Shiprocket credentials not configured in environment.',
        },
      });
      return {
        success: false,
        skipped: true,
        reason: 'Shiprocket credentials are not configured.',
        shipment: pendingShipment,
      };
    }

    const weight = options?.dimensions?.weight ?? Math.max(0.5, order.items.reduce((acc, i) => acc + i.quantity * 0.25, 0));
    const length = options?.dimensions?.length ?? 15;
    const breadth = options?.dimensions?.breadth ?? 12;
    const height = options?.dimensions?.height ?? 8;

    // Atomic DB-level lock to prevent duplicate Shiprocket orders across concurrent Vercel serverless instances
    await prisma.shipment.upsert({
      where: { orderId: order.id },
      create: {
        orderId: order.id,
        channelOrderId: order.orderNumber,
        syncStatus: 'PENDING',
        shipmentStatus: 'ORDER_CONFIRMED',
      },
      update: {},
    });

    const staleLockCutoff = new Date(Date.now() - 60_000);
    const claim = await prisma.shipment.updateMany({
      where: {
        orderId: order.id,
        OR: [
          { shiprocketOrderId: null, syncStatus: { in: ['PENDING', 'FAILED'] } },
          { shiprocketOrderId: null, syncStatus: 'SYNCING', updatedAt: { lt: staleLockCutoff } },
          ...(options?.forceRetry ? [{ syncStatus: 'CANCELLED' }] : []),
        ],
      },
      data: {
        syncStatus: 'SYNCING',
        lastError: null,
      },
    });

    if (claim.count === 0) {
      const latest = await prisma.shipment.findUnique({ where: { orderId: order.id } });
      return {
        success: Boolean(latest?.shiprocketOrderId),
        alreadySynced: Boolean(latest?.shiprocketOrderId),
        skipped: !latest?.shiprocketOrderId,
        reason: latest?.shiprocketOrderId
          ? undefined
          : 'Shipment sync is already in progress on another worker.',
        shipment: latest ?? undefined,
      };
    }

    try {
      const pickupCfg = await resolvePickupConfig(order.id);
      const pickupLocation = options?.pickupLocation?.trim() || pickupCfg.pickupLocation;
      const { firstName, lastName } = splitName(addr.fullName);
      const isCod = !isOnlineOrder && order.paymentStatus !== 'paid';

      const payload = {
        order_id: order.orderNumber,
        order_date: formatIstOrderDate(order.createdAt),
        pickup_location: pickupLocation,
        ...(process.env.SHIPROCKET_CHANNEL_ID
          ? { channel_id: process.env.SHIPROCKET_CHANNEL_ID }
          : {}),
        comment: `VED-HUB Order #${order.orderNumber}`,
        billing_customer_name: firstName,
        billing_last_name: lastName,
        billing_address: addr.addressLine1,
        billing_address_2: addr.addressLine2 || '',
        billing_city: addr.city,
        billing_pincode: addr.pincode,
        billing_state: addr.state,
        billing_country: addr.country || 'India',
        billing_email: order.user.email,
        billing_phone: phone10,
        shipping_is_billing: true,
        order_items: order.items.map((item) => ({
          name: item.productName.slice(0, 120),
          sku: item.product?.sku || item.product?.slug || item.productId || item.id,
          units: item.quantity,
          selling_price: Number((item.price / 100).toFixed(2)),
        })),
        payment_method: (isCod ? 'COD' : 'Prepaid') as 'COD' | 'Prepaid',
        shipping_charges: Number((order.shipping / 100).toFixed(2)),
        sub_total: Number((order.subtotal / 100).toFixed(2)),
        length,
        breadth,
        height,
        weight: Number(weight.toFixed(2)),
      };

      const srRes = await createAdhocOrder(payload, order.id);

      const cleanAwb = toOptionalString(srRes.awb_code);
      const cleanCourierId = toOptionalInt(srRes.courier_company_id);
      const cleanCourierName = toOptionalString(srRes.courier_name);
      const cleanStatusCode = toOptionalInt(srRes.status_code) ?? 1;
      const cleanRawStatus = toOptionalString(srRes.status) || 'NEW';

      const canonicalStatus: CanonicalShipmentStatus = cleanAwb
        ? 'AWB_ASSIGNED'
        : 'SHIPMENT_CREATED';

      const savedShipment = await prisma.shipment.upsert({
        where: { orderId: order.id },
        create: {
          orderId: order.id,
          shiprocketOrderId: String(srRes.order_id),
          shipmentId: String(srRes.shipment_id),
          channelOrderId: order.orderNumber,
          awbCode: cleanAwb,
          courierId: cleanCourierId,
          courierName: cleanCourierName,
          trackingUrl: cleanAwb ? `https://shiprocket.co/tracking/${cleanAwb}` : null,
          shipmentStatus: canonicalStatus,
          shiprocketStatusCode: cleanStatusCode,
          rawStatus: cleanRawStatus,
          syncStatus: 'SYNCED',
          pickupLocation,
          weight,
          length,
          breadth,
          height,
          lastError: null,
          rawResponse: JSON.stringify(srRes),
          syncedAt: new Date(),
        },
        update: {
          shiprocketOrderId: String(srRes.order_id),
          shipmentId: String(srRes.shipment_id),
          channelOrderId: order.orderNumber,
          awbCode: cleanAwb || order.shipment?.awbCode || null,
          courierId: cleanCourierId ?? order.shipment?.courierId ?? null,
          courierName: cleanCourierName || order.shipment?.courierName || null,
          shipmentStatus: canonicalStatus,
          shiprocketStatusCode: cleanStatusCode,
          rawStatus: cleanRawStatus,
          syncStatus: 'SYNCED',
          pickupLocation,
          weight,
          length,
          breadth,
          height,
          lastError: null,
          rawResponse: JSON.stringify(srRes),
          syncedAt: new Date(),
        },
      });

      if (order.status === 'pending') {
        await prisma.order.update({
          where: { id: order.id },
          data: { status: 'confirmed' },
        });
      }

      return {
        success: true,
        alreadySynced: false,
        shipment: savedShipment,
      };
    } catch (err) {
      const errMsg =
        err instanceof ShiprocketApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Shiprocket sync failed';

      console.error(`[Shiprocket Sync] Failed for order ${order.orderNumber}:`, errMsg);

      const failedShipment = await prisma.shipment.upsert({
        where: { orderId: order.id },
        create: {
          orderId: order.id,
          channelOrderId: order.orderNumber,
          syncStatus: 'FAILED',
          shipmentStatus: 'ORDER_CONFIRMED',
          weight,
          length,
          breadth,
          height,
          lastError: errMsg,
        },
        update: {
          syncStatus: 'FAILED',
          lastError: errMsg,
        },
      });

      return {
        success: false,
        reason: errMsg,
        shipment: failedShipment,
      };
    }
  })();

  inflightOrderSyncs.set(orderId, work);
  try {
    return await work;
  } finally {
    inflightOrderSyncs.delete(orderId);
  }
}

/**
 * Assigns a courier (or Shiprocket recommended courier) and generates an AWB.
 */
export async function assignCourierAndAwbForOrder(orderId: string, courierId?: number) {
  let shipment = await prisma.shipment.findUnique({
    where: { orderId },
    include: { order: true },
  });

  if (!shipment || !shipment.shipmentId) {
    const syncRes = await syncOrderToShiprocket(orderId);
    if (!syncRes.success || !syncRes.shipment?.shipmentId) {
      throw new ShiprocketApiError(
        syncRes.reason || 'Order must be synced to Shiprocket before assigning AWB.',
        400
      );
    }
    shipment = await prisma.shipment.findUnique({
      where: { orderId },
      include: { order: true },
    });
  }

  if (!shipment || !shipment.shipmentId) {
    throw new ShiprocketApiError('Shipment ID not found for order.', 404);
  }

  if (shipment.awbCode) {
    return { shipment, alreadyAssigned: true };
  }

  const awbRes = await assignAwb(shipment.shipmentId, courierId, orderId);
  const awbData = awbRes.response?.data;
  const awbCode = toOptionalString(awbData?.awb_code) || '';
  const assignedCourierId = toOptionalInt(awbData?.courier_company_id) ?? toOptionalInt(courierId);
  const assignedCourierName = toOptionalString(awbData?.courier_name);
  const trackingUrl = awbCode ? `https://shiprocket.co/tracking/${awbCode}` : null;

  const updatedShipment = await prisma.shipment.update({
    where: { id: shipment.id },
    data: {
      awbCode,
      courierId: assignedCourierId,
      courierName: assignedCourierName,
      trackingUrl,
      shipmentStatus: 'AWB_ASSIGNED',
      rawStatus: 'AWB Assigned',
      lastError: null,
      rawResponse: JSON.stringify(awbRes),
    },
  });

  const nextOrderStatus = mapShipmentToOrderStatus('AWB_ASSIGNED', shipment.order.status);
  if (nextOrderStatus !== shipment.order.status) {
    await prisma.order.update({
      where: { id: orderId },
      data: { status: nextOrderStatus },
    });
  }

  await updateOrderNotesShipping(orderId, {
    courierPartner: assignedCourierName,
    trackingNumber: awbCode,
  });

  return { shipment: updatedShipment, alreadyAssigned: false };
}

/**
 * Schedules courier pickup via Shiprocket.
 */
export async function schedulePickupForOrder(orderId: string, pickupDate?: string) {
  const shipment = await prisma.shipment.findUnique({
    where: { orderId },
    include: { order: true },
  });

  if (!shipment || !shipment.shipmentId) {
    throw new ShiprocketApiError('Shipment not found. Sync order to Shiprocket first.', 400);
  }

  if (!shipment.awbCode) {
    throw new ShiprocketApiError('Assign an AWB / courier before scheduling pickup.', 400);
  }

  const pickupRes = await generatePickup([shipment.shipmentId], pickupDate, orderId);
  const scheduledDate =
    pickupRes.response?.pickup_scheduled_date || pickupDate || new Date().toISOString().slice(0, 10);
  const tokenNumber = pickupRes.response?.pickup_token_number || null;

  const updated = await prisma.shipment.update({
    where: { id: shipment.id },
    data: {
      pickupStatus: 'SCHEDULED',
      pickupScheduledDate: scheduledDate,
      pickupTokenNumber: tokenNumber,
      shipmentStatus:
        shipment.shipmentStatus === 'AWB_ASSIGNED' || shipment.shipmentStatus === 'SHIPMENT_CREATED'
          ? 'PICKUP_SCHEDULED'
          : shipment.shipmentStatus,
      rawStatus: 'Pickup Scheduled',
      lastError: null,
      rawResponse: JSON.stringify(pickupRes),
    },
  });

  return updated;
}

/**
 * Generates and stores a downloadable Shiprocket shipping label PDF URL.
 */
export async function generateLabelForOrder(orderId: string) {
  const shipment = await prisma.shipment.findUnique({ where: { orderId } });
  if (!shipment || !shipment.shipmentId) {
    throw new ShiprocketApiError('Shipment not found. Sync order to Shiprocket first.', 400);
  }

  const labelRes = await generateLabel([shipment.shipmentId], orderId);
  return prisma.shipment.update({
    where: { id: shipment.id },
    data: {
      labelUrl: labelRes.label_url || null,
      lastError: null,
    },
  });
}

/**
 * Generates and stores a downloadable Shiprocket manifest PDF URL.
 */
export async function generateManifestForOrder(orderId: string) {
  const shipment = await prisma.shipment.findUnique({ where: { orderId } });
  if (!shipment || !shipment.shipmentId) {
    throw new ShiprocketApiError('Shipment not found. Sync order to Shiprocket first.', 400);
  }

  const manifestRes = await generateManifest(
    [shipment.shipmentId],
    shipment.shiprocketOrderId ? [shipment.shiprocketOrderId] : undefined,
    orderId
  );

  return prisma.shipment.update({
    where: { id: shipment.id },
    data: {
      manifestUrl: manifestRes.manifest_url || null,
      lastError: null,
    },
  });
}

/**
 * Refreshes live tracking milestones from Shiprocket for a shipment.
 */
export async function refreshTrackingForOrder(orderId: string) {
  const shipment = await prisma.shipment.findUnique({
    where: { orderId },
    include: {
      order: {
        include: {
          user: { select: { email: true } },
        },
      },
    },
  });

  if (!shipment || (!shipment.awbCode && !shipment.shipmentId)) {
    throw new ShiprocketApiError('No AWB or Shiprocket shipment ID available to track.', 400);
  }

  const trackRes = await trackShipment({
    awbCode: shipment.awbCode,
    shipmentId: shipment.shipmentId,
    orderId,
  });

  const td = trackRes.tracking_data;
  if (!td) {
    return shipment;
  }

  const trackSummary = td.shipment_track?.[0];
  const activities = td.shipment_track_activities ?? [];
  const rawStatus =
    trackSummary?.current_status ||
    (typeof td.shipment_status === 'string' ? td.shipment_status : null) ||
    activities[0]?.['sr-status-label'] ||
    activities[0]?.activity ||
    shipment.rawStatus;

  const statusCode =
    typeof td.shipment_status === 'number'
      ? td.shipment_status
      : activities[0]?.['sr-status']
        ? Number(activities[0]['sr-status'])
        : shipment.shiprocketStatusCode;

  const canonicalStatus = normalizeShiprocketStatus(rawStatus, statusCode, {
    awbCode: trackSummary?.awb_code || shipment.awbCode,
    pickupStatus: trackSummary?.pickup_date ? 'PICKED_UP' : shipment.pickupStatus,
  });

  const nextPickupStatus =
    canonicalStatus === 'PICKED_UP' ||
    canonicalStatus === 'IN_TRANSIT' ||
    canonicalStatus === 'OUT_FOR_DELIVERY' ||
    canonicalStatus === 'DELIVERED'
      ? 'PICKED_UP'
      : shipment.pickupStatus;

  const updatedShipment = await prisma.shipment.update({
    where: { id: shipment.id },
    data: {
      awbCode: trackSummary?.awb_code || shipment.awbCode,
      courierName: trackSummary?.courier_name || shipment.courierName,
      trackingUrl: td.track_url || shipment.trackingUrl,
      estimatedDeliveryDate: td.etd || trackSummary?.edd || shipment.estimatedDeliveryDate,
      shipmentStatus: canonicalStatus,
      shiprocketStatusCode: Number.isNaN(Number(statusCode)) ? shipment.shiprocketStatusCode : Number(statusCode),
      rawStatus: rawStatus || shipment.rawStatus,
      pickupStatus: nextPickupStatus,
      trackingEvents: JSON.stringify(activities),
      rawResponse: JSON.stringify(trackRes),
      lastTrackedAt: new Date(),
      lastError: null,
    },
  });

  const prevOrderStatus = shipment.order.status;
  const nextOrderStatus = mapShipmentToOrderStatus(canonicalStatus, prevOrderStatus);

  if (nextOrderStatus !== prevOrderStatus) {
    await prisma.order.update({
      where: { id: orderId },
      data: { status: nextOrderStatus },
    });

    if (shipment.order.user?.email) {
      if (nextOrderStatus === 'shipped' && prevOrderStatus !== 'shipped') {
        sendOrderShippedEmail({
          customerEmail: shipment.order.user.email,
          orderNumber: shipment.order.orderNumber,
          courierName: updatedShipment.courierName || undefined,
          trackingNumber: updatedShipment.awbCode || undefined,
        }).catch((err) => console.error('[Shipped Email Error]', err));
      } else if (nextOrderStatus === 'delivered' && prevOrderStatus !== 'delivered') {
        sendOrderDeliveredEmail({
          customerEmail: shipment.order.user.email,
          orderNumber: shipment.order.orderNumber,
        }).catch((err) => console.error('[Delivered Email Error]', err));
      }
    }
  }

  return updatedShipment;
}

/**
 * Cancels an eligible Shiprocket shipment/order without breaking local order integrity.
 */
export async function cancelShipmentForOrder(orderId: string) {
  const shipment = await prisma.shipment.findUnique({
    where: { orderId },
  });

  if (!shipment) {
    return { cancelled: false, reason: 'No shipment record found for this order.' };
  }

  if (shipment.shipmentStatus === 'CANCELLED' || shipment.syncStatus === 'CANCELLED') {
    return { cancelled: true, alreadyCancelled: true, shipment };
  }

  const nonCancellable: CanonicalShipmentStatus[] = [
    'DELIVERED',
    'RTO_DELIVERED',
    'OUT_FOR_DELIVERY',
  ];
  if (nonCancellable.includes(shipment.shipmentStatus as CanonicalShipmentStatus)) {
    throw new ShiprocketApiError(
      `Shipment in "${shipment.shipmentStatus}" state cannot be cancelled via Shiprocket API.`,
      400
    );
  }

  if (isShiprocketConfigured() && (shipment.awbCode || shipment.shiprocketOrderId)) {
    await cancelShiprocketShipment({
      awbCode: shipment.awbCode,
      shiprocketOrderId: shipment.shiprocketOrderId,
      internalOrderId: orderId,
    });
  }

  const updated = await prisma.shipment.update({
    where: { id: shipment.id },
    data: {
      shipmentStatus: 'CANCELLED',
      syncStatus: 'CANCELLED',
      rawStatus: 'Cancelled',
      lastError: null,
    },
  });

  return { cancelled: true, shipment: updated };
}

const TERMINAL_STATUS_RANK: Record<CanonicalShipmentStatus, number> = {
  ORDER_CONFIRMED: 1,
  SHIPMENT_CREATED: 2,
  AWB_ASSIGNED: 3,
  PICKUP_SCHEDULED: 4,
  PICKED_UP: 5,
  IN_TRANSIT: 6,
  OUT_FOR_DELIVERY: 7,
  DELIVERED: 8,
  RTO_INITIATED: 9,
  RTO_DELIVERED: 10,
  CANCELLED: 10,
};

/**
 * Processes an incoming Shiprocket tracking webhook event and updates Shipment + Order status.
 * Supports real Shiprocket fields: awb, courier_name, courier_company_id, current_status,
 * current_status_id, shipment_status, shipment_status_id, order_id, sr_order_id,
 * channel_order_id, shipment_id, pickup_scheduled_date, etd, is_return, scans.
 */
export async function applyShiprocketWebhookEvent(
  payload: Record<string, unknown>,
  endpointPath = '/api/shiprocket/webhook'
) {
  const awb = typeof payload.awb === 'string' && payload.awb.trim() ? payload.awb.trim() : null;
  const shipmentIdRaw =
    payload.shipment_id !== undefined && payload.shipment_id !== null && String(payload.shipment_id).trim()
      ? String(payload.shipment_id).trim()
      : null;
  const srOrderIdRaw =
    payload.sr_order_id !== undefined && payload.sr_order_id !== null && String(payload.sr_order_id).trim()
      ? String(payload.sr_order_id).trim()
      : null;
  const storeOrLegacyOrderIdRaw =
    payload.order_id !== undefined && payload.order_id !== null && String(payload.order_id).trim()
      ? String(payload.order_id).trim()
      : null;
  const channelOrderIdRaw =
    typeof payload.channel_order_id === 'string' && payload.channel_order_id.trim()
      ? payload.channel_order_id.trim()
      : null;

  const lookupConditions = [
    ...(awb ? [{ awbCode: awb }] : []),
    ...(shipmentIdRaw ? [{ shipmentId: shipmentIdRaw }] : []),
    ...(srOrderIdRaw ? [{ shiprocketOrderId: srOrderIdRaw }] : []),
    ...(channelOrderIdRaw ? [{ channelOrderId: channelOrderIdRaw }] : []),
    ...(storeOrLegacyOrderIdRaw
      ? [{ shiprocketOrderId: storeOrLegacyOrderIdRaw }, { channelOrderId: storeOrLegacyOrderIdRaw }]
      : []),
  ];

  let shipment =
    lookupConditions.length > 0
      ? await prisma.shipment.findFirst({
          where: { OR: lookupConditions },
          include: {
            order: {
              include: {
                user: { select: { email: true } },
              },
            },
          },
        })
      : null;

  // Fallback: match Order directly by orderNumber if Shipment record wasn't created yet
  if (!shipment && (channelOrderIdRaw || storeOrLegacyOrderIdRaw)) {
    const candidateNumbers = [channelOrderIdRaw, storeOrLegacyOrderIdRaw].filter(
      (v): v is string => Boolean(v)
    );
    const matchedOrder = await prisma.order.findFirst({
      where: { orderNumber: { in: candidateNumbers } },
      include: { user: { select: { email: true } } },
    });

    if (matchedOrder) {
      const created = await prisma.shipment.upsert({
        where: { orderId: matchedOrder.id },
        create: {
          orderId: matchedOrder.id,
          shiprocketOrderId: srOrderIdRaw,
          shipmentId: shipmentIdRaw,
          channelOrderId: matchedOrder.orderNumber,
          awbCode: awb,
          syncStatus: 'SYNCED',
          shipmentStatus: awb ? 'AWB_ASSIGNED' : 'SHIPMENT_CREATED',
          syncedAt: new Date(),
        },
        update: {
          ...(srOrderIdRaw ? { shiprocketOrderId: srOrderIdRaw } : {}),
          ...(shipmentIdRaw ? { shipmentId: shipmentIdRaw } : {}),
          ...(awb ? { awbCode: awb } : {}),
        },
        include: {
          order: {
            include: {
              user: { select: { email: true } },
            },
          },
        },
      });
      shipment = created;
    }
  }

  // Log webhook receipt (sanitized summary) even if no local order matches
  await prisma.shiprocketApiLog
    .create({
      data: {
        orderId: shipment?.orderId ?? null,
        action: 'WEBHOOK',
        endpoint: endpointPath,
        method: 'POST',
        statusCode: 200,
        success: true,
        attempt: 1,
        requestPayload: JSON.stringify({
          awb,
          shipment_id: shipmentIdRaw,
          sr_order_id: srOrderIdRaw,
          order_id: storeOrLegacyOrderIdRaw,
          current_status: payload.current_status ?? payload.shipment_status ?? null,
          current_status_id: payload.current_status_id ?? payload.shipment_status_id ?? null,
        }).slice(0, 4000),
        responsePayload: shipment
          ? JSON.stringify({ matchedOrderId: shipment.orderId, orderNumber: shipment.order.orderNumber })
          : '{"matched":false}',
      },
    })
    .catch(() => {});

  if (!shipment) {
    return { matched: false };
  }

  const rawStatus =
    (typeof payload.current_status === 'string' && payload.current_status) ||
    (typeof payload.shipment_status === 'string' && payload.shipment_status) ||
    shipment.rawStatus;

  const statusCode =
    payload.current_status_id ?? payload.shipment_status_id ?? shipment.shiprocketStatusCode;

  const isReturnFlag = payload.is_return === 1 || payload.is_return === true || payload.is_return === '1';

  let canonicalStatus = normalizeShiprocketStatus(
    rawStatus,
    statusCode as string | number | null,
    {
      awbCode: awb || shipment.awbCode,
      pickupStatus: shipment.pickupStatus,
    }
  );

  if (isReturnFlag && canonicalStatus !== 'RTO_DELIVERED' && canonicalStatus !== 'CANCELLED') {
    canonicalStatus = 'RTO_INITIATED';
  }

  // Protect against out-of-order stale webhook regression (e.g. delayed IN_TRANSIT arriving after DELIVERED)
  const existingCanonical = shipment.shipmentStatus as CanonicalShipmentStatus;
  const existingRank = TERMINAL_STATUS_RANK[existingCanonical] ?? 0;
  const incomingRank = TERMINAL_STATUS_RANK[canonicalStatus] ?? 0;
  if (
    existingCanonical &&
    existingRank >= TERMINAL_STATUS_RANK.DELIVERED &&
    incomingRank < existingRank
  ) {
    canonicalStatus = existingCanonical;
  }

  const scans = Array.isArray(payload.scans) ? payload.scans : null;
  const scansJson = scans ? JSON.stringify(scans) : shipment.trackingEvents;

  // Duplicate event detection (same status, same AWB, same raw status, and unchanged scans)
  const isDuplicateEvent =
    shipment.shipmentStatus === canonicalStatus &&
    (awb || shipment.awbCode) === shipment.awbCode &&
    (rawStatus || shipment.rawStatus) === shipment.rawStatus &&
    scansJson === shipment.trackingEvents;

  if (isDuplicateEvent) {
    return {
      matched: true,
      duplicate: true,
      orderId: shipment.orderId,
      orderNumber: shipment.order.orderNumber,
      shipmentStatus: canonicalStatus,
      orderStatus: shipment.order.status,
    };
  }

  const nextPickupStatus =
    canonicalStatus === 'PICKED_UP' ||
    canonicalStatus === 'IN_TRANSIT' ||
    canonicalStatus === 'OUT_FOR_DELIVERY' ||
    canonicalStatus === 'DELIVERED'
      ? 'PICKED_UP'
      : canonicalStatus === 'PICKUP_SCHEDULED'
        ? 'SCHEDULED'
        : shipment.pickupStatus;

  const courierName = toOptionalString(payload.courier_name) || shipment.courierName;
  const courierId = toOptionalInt(payload.courier_company_id) ?? shipment.courierId;
  const edd = toOptionalString(payload.etd) || shipment.estimatedDeliveryDate;
  const pickupScheduledDate =
    toOptionalString(payload.pickup_scheduled_date) || shipment.pickupScheduledDate;

  const updatedShipment = await prisma.shipment.update({
    where: { id: shipment.id },
    data: {
      shiprocketOrderId: srOrderIdRaw || shipment.shiprocketOrderId,
      shipmentId: shipmentIdRaw || shipment.shipmentId,
      awbCode: awb || shipment.awbCode,
      courierName,
      courierId,
      trackingUrl:
        (awb || shipment.awbCode) && !shipment.trackingUrl
          ? `https://shiprocket.co/tracking/${awb || shipment.awbCode}`
          : shipment.trackingUrl,
      shipmentStatus: canonicalStatus,
      shiprocketStatusCode:
        statusCode !== undefined && statusCode !== null && !Number.isNaN(Number(statusCode))
          ? Number(statusCode)
          : shipment.shiprocketStatusCode,
      rawStatus: rawStatus || shipment.rawStatus,
      pickupStatus: nextPickupStatus,
      pickupScheduledDate,
      estimatedDeliveryDate: edd,
      ...(scans ? { trackingEvents: scansJson } : {}),
      rawResponse: JSON.stringify(payload),
      lastTrackedAt: new Date(),
    },
  });

  if (awb || courierName) {
    await updateOrderNotesShipping(shipment.orderId, {
      ...(courierName ? { courierPartner: courierName } : {}),
      ...(awb ? { trackingNumber: awb } : {}),
    }).catch(() => {});
  }

  const prevOrderStatus = shipment.order.status;
  const nextOrderStatus = mapShipmentToOrderStatus(canonicalStatus, prevOrderStatus);

  if (nextOrderStatus !== prevOrderStatus) {
    await prisma.order.update({
      where: { id: shipment.orderId },
      data: { status: nextOrderStatus },
    });

    if (shipment.order.user?.email) {
      if (nextOrderStatus === 'shipped' && prevOrderStatus !== 'shipped') {
        sendOrderShippedEmail({
          customerEmail: shipment.order.user.email,
          orderNumber: shipment.order.orderNumber,
          courierName: updatedShipment.courierName || undefined,
          trackingNumber: updatedShipment.awbCode || undefined,
        }).catch((err) => console.error('[Webhook Shipped Email Error]', err));
      } else if (nextOrderStatus === 'delivered' && prevOrderStatus !== 'delivered') {
        sendOrderDeliveredEmail({
          customerEmail: shipment.order.user.email,
          orderNumber: shipment.order.orderNumber,
        }).catch((err) => console.error('[Webhook Delivered Email Error]', err));
      }
    }
  }

  return {
    matched: true,
    duplicate: false,
    orderId: shipment.orderId,
    orderNumber: shipment.order.orderNumber,
    shipmentStatus: canonicalStatus,
    orderStatus: nextOrderStatus,
  };
}
