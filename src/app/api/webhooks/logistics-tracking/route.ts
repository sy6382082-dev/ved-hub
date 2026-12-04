import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { applyShiprocketWebhookEvent } from '@/lib/shiprocket-sync';

function verifyWebhookToken(providedToken: string | null): boolean {
  const configuredSecret = process.env.SHIPROCKET_WEBHOOK_SECRET?.trim();
  if (!configuredSecret) {
    return true;
  }
  if (!providedToken) {
    return false;
  }
  const a = Buffer.from(providedToken.trim(), 'utf8');
  const b = Buffer.from(configuredSecret, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Shiprocket validates webhook URLs with a ping when saving in Settings > API > Webhooks.
 */
export async function GET() {
  return NextResponse.json({ status: 'ok', service: 'ved-hub-logistics-webhook' }, { status: 200 });
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = req.headers.get('x-api-key');
    if (!verifyWebhookToken(apiKey)) {
      console.warn('[Logistics Webhook] Unauthorized x-api-key header');
      return NextResponse.json({ error: 'Unauthorized webhook request' }, { status: 401 });
    }

    const rawText = await req.text();
    if (!rawText || !rawText.trim()) {
      return NextResponse.json({ received: true, ping: true }, { status: 200 });
    }

    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
    }

    // Handle Shiprocket test ping payloads gracefully
    if (!payload.awb && !payload.shipment_id && !payload.order_id) {
      return NextResponse.json({ received: true, note: 'Test ping acknowledged' }, { status: 200 });
    }

    const result = await applyShiprocketWebhookEvent(payload);
    return NextResponse.json({ received: true, ...result }, { status: 200 });
  } catch (err) {
    console.error('[POST /api/webhooks/logistics-tracking]', err);
    return NextResponse.json({ error: 'Webhook processing error' }, { status: 500 });
  }
}
