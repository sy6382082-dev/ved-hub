import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin';
import { ShiprocketApiError } from '@/lib/shiprocket';
import {
  assignCourierAndAwbForOrder,
  cancelShipmentForOrder,
  generateLabelForOrder,
  generateManifestForOrder,
  refreshTrackingForOrder,
  schedulePickupForOrder,
  syncOrderToShiprocket,
} from '@/lib/shiprocket-sync';

type ShiprocketAction =
  | 'sync'
  | 'assign_awb'
  | 'schedule_pickup'
  | 'generate_label'
  | 'generate_manifest'
  | 'track'
  | 'cancel';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { orderId } = await params;
    const body = (await req.json()) as {
      action: ShiprocketAction;
      courierId?: number;
      pickupDate?: string;
      pickupLocation?: string;
      weight?: number;
      length?: number;
      breadth?: number;
      height?: number;
      forceRetry?: boolean;
    };

    switch (body.action) {
      case 'sync': {
        const result = await syncOrderToShiprocket(orderId, {
          pickupLocation: body.pickupLocation,
          forceRetry: body.forceRetry,
          dimensions: {
            weight: body.weight,
            length: body.length,
            breadth: body.breadth,
            height: body.height,
          },
        });
        if (!result.success) {
          return NextResponse.json(
            { error: result.reason || 'Failed to sync order to Shiprocket.', shipment: result.shipment },
            { status: 400 }
          );
        }
        return NextResponse.json(result);
      }

      case 'assign_awb': {
        const result = await assignCourierAndAwbForOrder(orderId, body.courierId);
        return NextResponse.json({ success: true, ...result });
      }

      case 'schedule_pickup': {
        const shipment = await schedulePickupForOrder(orderId, body.pickupDate);
        return NextResponse.json({ success: true, shipment });
      }

      case 'generate_label': {
        const shipment = await generateLabelForOrder(orderId);
        return NextResponse.json({ success: true, shipment });
      }

      case 'generate_manifest': {
        const shipment = await generateManifestForOrder(orderId);
        return NextResponse.json({ success: true, shipment });
      }

      case 'track': {
        const shipment = await refreshTrackingForOrder(orderId);
        return NextResponse.json({ success: true, shipment });
      }

      case 'cancel': {
        const result = await cancelShipmentForOrder(orderId);
        return NextResponse.json({ success: true, ...result });
      }

      default:
        return NextResponse.json({ error: 'Unsupported Shiprocket action.' }, { status: 400 });
    }
  } catch (err) {
    const status = err instanceof ShiprocketApiError ? err.statusCode : 500;
    const message = err instanceof Error ? err.message : 'Shiprocket operation failed.';
    return NextResponse.json(
      { error: message },
      { status: status >= 400 && status < 600 ? status : 500 }
    );
  }
}
