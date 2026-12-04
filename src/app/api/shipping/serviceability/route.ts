import { NextRequest, NextResponse } from 'next/server';
import { checkServiceability, isShiprocketConfigured, ShiprocketApiError } from '@/lib/shiprocket';

async function handleServiceability(params: {
  pincode: string;
  weight?: number;
  cod?: boolean;
  declaredValue?: number;
}) {
  const pincode = params.pincode.trim();
  if (!/^\d{6}$/.test(pincode)) {
    return NextResponse.json(
      { error: 'Please enter a valid 6-digit Indian PIN code.' },
      { status: 400 }
    );
  }

  if (!isShiprocketConfigured()) {
    return NextResponse.json({
      configured: false,
      serviceable: true,
      fallback: true,
      deliveryPostcode: pincode,
      estimatedDeliveryDays: 4,
      couriers: [],
      message: 'Standard pan-India delivery available (live courier lookup inactive).',
    });
  }

  try {
    const result = await checkServiceability({
      deliveryPostcode: pincode,
      weight: params.weight && params.weight > 0 ? params.weight : 0.5,
      cod: Boolean(params.cod),
      declaredValue: params.declaredValue,
    });

    const sanitizedCouriers = result.couriers.slice(0, 8).map((c) => ({
      courierId: c.courier_company_id,
      courierName: c.courier_name,
      rate: c.rate,
      etd: c.etd,
      estimatedDeliveryDays: c.estimated_delivery_days,
      codSupported: c.cod === 1,
      rating: c.rating ?? null,
      isSurface: Boolean(c.is_surface),
    }));

    return NextResponse.json({
      configured: true,
      serviceable: result.serviceable,
      pickupPostcode: result.pickupPostcode,
      deliveryPostcode: result.deliveryPostcode,
      recommendedCourierId: result.recommendedCourierId,
      fastestCourier: result.fastestCourier
        ? {
            courierId: result.fastestCourier.courier_company_id,
            courierName: result.fastestCourier.courier_name,
            rate: result.fastestCourier.rate,
            etd: result.fastestCourier.etd,
            estimatedDeliveryDays: result.fastestCourier.estimated_delivery_days,
          }
        : null,
      cheapestCourier: result.cheapestCourier
        ? {
            courierId: result.cheapestCourier.courier_company_id,
            courierName: result.cheapestCourier.courier_name,
            rate: result.cheapestCourier.rate,
            etd: result.cheapestCourier.etd,
            estimatedDeliveryDays: result.cheapestCourier.estimated_delivery_days,
          }
        : null,
      couriers: sanitizedCouriers,
    });
  } catch (err) {
    const msg =
      err instanceof ShiprocketApiError
        ? err.message
        : 'Unable to verify courier serviceability at the moment.';
    console.warn('[Serviceability API]', msg);

    return NextResponse.json(
      {
        configured: true,
        serviceable: false,
        deliveryPostcode: pincode,
        couriers: [],
        error: msg,
      },
      { status: err instanceof ShiprocketApiError && err.statusCode >= 400 && err.statusCode < 500 ? 400 : 502 }
    );
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const pincode = searchParams.get('pincode') || '';
  const weight = Number(searchParams.get('weight') || '0.5');
  const cod = searchParams.get('cod') === '1' || searchParams.get('cod') === 'true';
  const declaredValue = searchParams.get('declaredValue')
    ? Number(searchParams.get('declaredValue'))
    : undefined;

  return handleServiceability({ pincode, weight, cod, declaredValue });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      pincode?: string;
      weight?: number;
      cod?: boolean;
      declaredValue?: number;
    };
    return handleServiceability({
      pincode: body.pincode || '',
      weight: body.weight,
      cod: body.cod,
      declaredValue: body.declaredValue,
    });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
