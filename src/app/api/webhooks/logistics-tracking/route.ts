import { NextRequest } from 'next/server';
import {
  handleShiprocketWebhookGet,
  handleShiprocketWebhookPost,
} from '@/lib/shiprocket-webhook';

export const dynamic = 'force-dynamic';

const ENDPOINT_PATH = '/api/webhooks/logistics-tracking';

export async function GET() {
  return handleShiprocketWebhookGet(ENDPOINT_PATH);
}

export async function POST(req: NextRequest) {
  return handleShiprocketWebhookPost(req, ENDPOINT_PATH);
}
