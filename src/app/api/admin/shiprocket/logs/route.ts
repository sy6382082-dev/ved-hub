import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/admin';

export async function GET(req: NextRequest) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { searchParams } = new URL(req.url);
    const failedOnly = searchParams.get('failedOnly') !== 'false';
    const orderId = searchParams.get('orderId') || undefined;
    const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || '50')));

    const logs = await prisma.shiprocketApiLog.findMany({
      where: {
        ...(failedOnly ? { success: false } : {}),
        ...(orderId ? { orderId } : {}),
      },
      include: {
        order: { select: { orderNumber: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return NextResponse.json({
      logs: logs.map((l) => ({
        id: l.id,
        orderId: l.orderId,
        orderNumber: l.order?.orderNumber ?? null,
        action: l.action,
        endpoint: l.endpoint,
        method: l.method,
        statusCode: l.statusCode,
        success: l.success,
        attempt: l.attempt,
        errorMessage: l.errorMessage,
        requestPayload: l.requestPayload,
        responsePayload: l.responsePayload,
        createdAt: l.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error('[GET /api/admin/shiprocket/logs]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
