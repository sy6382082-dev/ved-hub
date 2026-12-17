import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { DEFAULT_PRODUCT_IMAGE, parseImageList } from '@/lib/product-images';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ productId: string; index: string }> }
) {
  try {
    const { productId, index } = await params;
    const imgIndex = Number.parseInt(index, 10);

    if (!productId || !Number.isFinite(imgIndex) || imgIndex < 0) {
      return NextResponse.json({ error: 'Invalid image request' }, { status: 400 });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { images: true },
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const images = parseImageList(product.images);
    const target = images[imgIndex] ?? images[0] ?? DEFAULT_PRODUCT_IMAGE;

    const dataMatch = /^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]+)$/.exec(target);
    if (dataMatch) {
      const mimeType = dataMatch[1];
      const base64Payload = dataMatch[2];
      const buffer = Buffer.from(base64Payload, 'base64');

      return new NextResponse(buffer, {
        status: 200,
        headers: {
          'Content-Type': mimeType,
          'Content-Length': String(buffer.length),
          'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400',
        },
      });
    }

    if (target.startsWith('http://') || target.startsWith('https://')) {
      return NextResponse.redirect(target, 307);
    }

    const safePath = target.startsWith('/') ? target : `/${target}`;
    return NextResponse.redirect(new URL(safePath, req.url), 307);
  } catch (error) {
    console.error('[GET /api/images/[productId]/[index]]', error);
    return NextResponse.json({ error: 'Failed to load image' }, { status: 500 });
  }
}
