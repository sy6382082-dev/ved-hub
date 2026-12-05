import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { applyShiprocketWebhookEvent } from '@/lib/shiprocket-sync';

/**
 * Constant-time comparison of incoming `x-api-key` header against `SHIPROCKET_WEBHOOK_SECRET`.
 * Hashing both inputs to fixed-length SHA-256 digests prevents timing side-channels on secret length.
 */
export function verifyShiprocketWebhookSecret(providedToken: string | null): {
  valid: boolean;
  configured: boolean;
} {
  const configuredSecret = process.env.SHIPROCKET_WEBHOOK_SECRET?.trim();
  if (!configuredSecret) {
    return { valid: false, configured: false };
  }
  if (!providedToken || !providedToken.trim()) {
    return { valid: false, configured: true };
  }

  const providedHash = crypto.createHash('sha256').update(providedToken.trim(), 'utf8').digest();
  const expectedHash = crypto.createHash('sha256').update(configuredSecret, 'utf8').digest();

  return {
    valid: crypto.timingSafeEqual(providedHash, expectedHash),
    configured: true,
  };
}

export async function handleShiprocketWebhookGet(endpointPath: string) {
  return NextResponse.json(
    {
      status: 'ok',
      service: 'ved-hub-shiprocket-webhook',
      endpoint: endpointPath,
    },
    { status: 200 }
  );
}

export async function handleShiprocketWebhookPost(req: NextRequest, endpointPath: string) {
  try {
    const apiKey = req.headers.get('x-api-key');
    const auth = verifyShiprocketWebhookSecret(apiKey);

    if (!auth.configured) {
      console.error(`[Webhook ${endpointPath}] SHIPROCKET_WEBHOOK_SECRET is not configured`);
      return NextResponse.json(
        { error: 'Webhook authentication secret is not configured on server' },
        { status: 503 }
      );
    }

    if (!auth.valid) {
      console.warn(`[Webhook ${endpointPath}] Rejected request with invalid x-api-key`);
      return NextResponse.json({ error: 'Unauthorized webhook request' }, { status: 401 });
    }

    const rawText = await req.text();
    if (!rawText || !rawText.trim()) {
      return NextResponse.json({ received: true, ping: true }, { status: 200 });
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return NextResponse.json({ error: 'Webhook payload must be a JSON object' }, { status: 400 });
    }

    const payload = parsed as Record<string, unknown>;

    // Acknowledge Shiprocket test ping payloads without mutating orders
    if (
      !payload.awb &&
      !payload.shipment_id &&
      !payload.sr_order_id &&
      !payload.order_id &&
      !payload.channel_order_id
    ) {
      return NextResponse.json({ received: true, ping: true }, { status: 200 });
    }

    const result = await applyShiprocketWebhookEvent(payload, endpointPath);
    return NextResponse.json({ received: true, ...result }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error(`[POST ${endpointPath}] Processing error:`, message);
    return NextResponse.json({ error: 'Webhook processing error' }, { status: 500 });
  }
}
