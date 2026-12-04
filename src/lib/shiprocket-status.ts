export type CanonicalShipmentStatus =
  | 'ORDER_CONFIRMED'
  | 'SHIPMENT_CREATED'
  | 'AWB_ASSIGNED'
  | 'PICKUP_SCHEDULED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'RTO_INITIATED'
  | 'RTO_DELIVERED'
  | 'CANCELLED';

export interface TrackingMilestone {
  key: CanonicalShipmentStatus;
  label: string;
  description: string;
}

export const FORWARD_TRACKING_MILESTONES: TrackingMilestone[] = [
  {
    key: 'ORDER_CONFIRMED',
    label: 'Order Confirmed',
    description: 'Order recorded and payment verified/confirmed.',
  },
  {
    key: 'SHIPMENT_CREATED',
    label: 'Shipment Created',
    description: 'Order synced with Shiprocket logistics.',
  },
  {
    key: 'AWB_ASSIGNED',
    label: 'AWB Assigned',
    description: 'Courier partner and Air Waybill assigned.',
  },
  {
    key: 'PICKUP_SCHEDULED',
    label: 'Pickup Scheduled',
    description: 'Courier pickup scheduled from warehouse.',
  },
  {
    key: 'PICKED_UP',
    label: 'Picked Up',
    description: 'Package handed over to courier partner.',
  },
  {
    key: 'IN_TRANSIT',
    label: 'In Transit',
    description: 'Shipment is moving through courier hubs.',
  },
  {
    key: 'OUT_FOR_DELIVERY',
    label: 'Out for Delivery',
    description: 'Courier executive is out for final delivery.',
  },
  {
    key: 'DELIVERED',
    label: 'Delivered',
    description: 'Package delivered to the customer.',
  },
];

export const SHIPMENT_STATUS_LABELS: Record<CanonicalShipmentStatus, string> = {
  ORDER_CONFIRMED: 'Order Confirmed',
  SHIPMENT_CREATED: 'Shipment Created',
  AWB_ASSIGNED: 'AWB Assigned',
  PICKUP_SCHEDULED: 'Pickup Scheduled',
  PICKED_UP: 'Picked Up',
  IN_TRANSIT: 'In Transit',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  RTO_INITIATED: 'RTO Initiated',
  RTO_DELIVERED: 'RTO Delivered',
  CANCELLED: 'Cancelled',
};

/**
 * Shiprocket status code mapping reference:
 * 1: AWB Assigned, 2: Label Generated, 3: Pickup Scheduled/Generated, 4: Pickup Queued,
 * 5: Manifest Generated, 6: Shipped, 7: Delivered, 8: Cancelled, 9: RTO Initiated,
 * 10: RTO Delivered, 11: Pending, 12: Lost, 13: Pickup Error, 14: RTO Acknowledged,
 * 15: Pickup Rescheduled, 16: Cancellation Requested, 17: Out For Delivery,
 * 18: In Transit, 19: Out For Pickup, 20: Pickup Exception, 21: Undelivered,
 * 22: Delayed, 23: Partial_Delivered, 24: Destroyed, 25: Damaged, 26: Fulfilled,
 * 38: Reached at Destination Hub, 42: Picked Up
 */
export function normalizeShiprocketStatus(
  rawStatus?: string | null,
  statusCode?: number | string | null,
  context?: { awbCode?: string | null; pickupStatus?: string | null }
): CanonicalShipmentStatus {
  const text = (rawStatus || '').trim().toUpperCase();
  const numericCode =
    statusCode !== undefined && statusCode !== null && statusCode !== ''
      ? Number(statusCode)
      : NaN;

  // 1. Check explicit text patterns first (most descriptive)
  if (text.includes('RTO DELIVERED') || text.includes('RTO_DELIVERED')) {
    return 'RTO_DELIVERED';
  }
  if (
    text.includes('RTO') ||
    text.includes('RETURN TO ORIGIN') ||
    text.includes('RETURN INITIATED')
  ) {
    return 'RTO_INITIATED';
  }
  if (text.includes('CANCEL')) {
    return 'CANCELLED';
  }
  if (text === 'DELIVERED' || text.includes('DLVD') || text.includes('DELIVERED')) {
    return 'DELIVERED';
  }
  if (text.includes('OUT FOR DELIVERY') || text === 'OFD') {
    return 'OUT_FOR_DELIVERY';
  }
  if (
    text.includes('IN TRANSIT') ||
    text.includes('IN_TRANSIT') ||
    text.includes('REACHED AT DESTINATION') ||
    text.includes('DISPATCHED') ||
    text === 'SHIPPED'
  ) {
    return 'IN_TRANSIT';
  }
  if (text.includes('PICKED UP') || text.includes('PICKED_UP')) {
    return 'PICKED_UP';
  }
  if (
    text.includes('PICKUP SCHEDULED') ||
    text.includes('PICKUP GENERATED') ||
    text.includes('OUT FOR PICKUP') ||
    text.includes('PICKUP QUEUED') ||
    text.includes('MANIFEST')
  ) {
    return 'PICKUP_SCHEDULED';
  }
  if (text.includes('AWB') || text.includes('LABEL GENERATED')) {
    return 'AWB_ASSIGNED';
  }

  // 2. Fallback to Shiprocket numeric status codes
  if (!Number.isNaN(numericCode)) {
    switch (numericCode) {
      case 7:
      case 23:
      case 26:
        return 'DELIVERED';
      case 17:
        return 'OUT_FOR_DELIVERY';
      case 6:
      case 18:
      case 38:
        return 'IN_TRANSIT';
      case 42:
        return 'PICKED_UP';
      case 3:
      case 4:
      case 5:
      case 15:
      case 19:
        return 'PICKUP_SCHEDULED';
      case 1:
      case 2:
        return 'AWB_ASSIGNED';
      case 8:
      case 16:
        return 'CANCELLED';
      case 9:
      case 14:
        return 'RTO_INITIATED';
      case 10:
        return 'RTO_DELIVERED';
      default:
        break;
    }
  }

  // 3. Context-based fallback
  if (context?.pickupStatus === 'PICKED_UP') return 'PICKED_UP';
  if (context?.pickupStatus === 'SCHEDULED') return 'PICKUP_SCHEDULED';
  if (context?.awbCode) return 'AWB_ASSIGNED';

  return 'SHIPMENT_CREATED';
}

/**
 * Maps canonical Shiprocket status to VED-HUB Order.status without prematurely marking
 * orders as 'shipped' before physical pickup/dispatch is confirmed by Shiprocket.
 */
export function mapShipmentToOrderStatus(
  canonical: CanonicalShipmentStatus,
  currentOrderStatus: string
): string {
  switch (canonical) {
    case 'DELIVERED':
      return 'delivered';
    case 'PICKED_UP':
    case 'IN_TRANSIT':
    case 'OUT_FOR_DELIVERY':
      return 'shipped';
    case 'AWB_ASSIGNED':
    case 'PICKUP_SCHEDULED':
      return currentOrderStatus === 'pending' || currentOrderStatus === 'confirmed'
        ? 'packed'
        : currentOrderStatus;
    case 'CANCELLED':
      return 'cancelled';
    case 'RTO_INITIATED':
    case 'RTO_DELIVERED':
      // Keep order at 'shipped' or current status so RTO badge is displayed cleanly
      return currentOrderStatus === 'pending' ? 'shipped' : currentOrderStatus;
    case 'SHIPMENT_CREATED':
    case 'ORDER_CONFIRMED':
    default:
      return currentOrderStatus === 'pending' ? 'confirmed' : currentOrderStatus;
  }
}

export function getMilestoneStepIndex(status: CanonicalShipmentStatus): number {
  const idx = FORWARD_TRACKING_MILESTONES.findIndex((m) => m.key === status);
  return idx;
}
