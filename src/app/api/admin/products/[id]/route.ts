import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/admin';
import { prisma } from '@/lib/db';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await params;
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        inventory: true,
        bundleParentItems: {
          include: { componentProduct: true },
        },
      },
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    let images: string[] = [];
    let features: string[] = [];
    let specifications: Record<string, string> = {};

    try { images = JSON.parse(product.images); } catch { images = []; }
    try { features = JSON.parse(product.features); } catch { features = []; }
    try { specifications = JSON.parse(product.specifications); } catch { specifications = {}; }

    return NextResponse.json({
      product: {
        ...product,
        price: product.price / 100,
        originalPrice: product.originalPrice / 100,
        stockCount: product.inventory?.stockCount ?? 0,
        lowStockAlert: product.inventory?.lowStockAlert ?? 5,
        images,
        features,
        specifications,
      },
    });
  } catch (error) {
    console.error('[GET /api/admin/products/[id]]', error);
    return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 });
  }
}

function optionalTrim(value: unknown): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value !== 'string') return undefined;
  return value.trim() || null;
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await params;
    const body = await req.json();

    const existing = await prisma.product.findUnique({
      where: { id },
      include: { inventory: true },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const {
      name,
      sku,
      categoryId,
      subCategory,
      price,
      originalPrice,
      description,
      stockCount,
      lowStockAlert,
      status,
      badge,
      featured,
      images,
      features,
      specifications,
    } = body;

    const cleanSku = optionalTrim(sku);
    const cleanSubCategory = optionalTrim(subCategory);
    const cleanBadge = optionalTrim(badge);
    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanDescription =
      description === undefined
        ? undefined
        : typeof description === 'string'
        ? description.trim()
        : '';

    if (categoryId) {
      const catExists = await prisma.category.findUnique({ where: { id: categoryId } });
      if (!catExists) {
        return NextResponse.json(
          { error: 'Selected category no longer exists. Please refresh and choose a valid category.' },
          { status: 400 }
        );
      }
    }

    // Check SKU collision with other products
    if (cleanSku) {
      const collision = await prisma.product.findFirst({
        where: {
          sku: cleanSku,
          NOT: { id },
        },
      });
      if (collision) {
        return NextResponse.json(
          { error: `SKU "${cleanSku}" is already assigned to another product.` },
          { status: 400 }
        );
      }
    }

    const parsedPrice = price !== undefined && price !== null && price !== '' ? Number(price) : NaN;
    const parsedOrigPrice =
      originalPrice !== undefined && originalPrice !== null && originalPrice !== ''
        ? Number(originalPrice)
        : NaN;

    const pricePaise =
      Number.isFinite(parsedPrice) && parsedPrice >= 0
        ? Math.round(parsedPrice * 100)
        : existing.price;
    const origPricePaise =
      Number.isFinite(parsedOrigPrice) && parsedOrigPrice >= 0
        ? Math.round(parsedOrigPrice * 100)
        : existing.originalPrice;
    const discount =
      origPricePaise > pricePaise
        ? Math.round(((origPricePaise - pricePaise) / origPricePaise) * 100)
        : 0;

    const newStatus = status ?? existing.status;
    const isActive = newStatus === 'published';

    const updated = await prisma.$transaction(async (tx) => {
      const prod = await tx.product.update({
        where: { id },
        data: {
          ...(cleanName ? { name: cleanName } : {}),
          ...(cleanSku !== undefined ? { sku: cleanSku } : {}),
          ...(categoryId ? { categoryId } : {}),
          ...(cleanSubCategory !== undefined ? { subCategory: cleanSubCategory } : {}),
          price: pricePaise,
          originalPrice: origPricePaise,
          discount,
          ...(cleanDescription !== undefined ? { description: cleanDescription } : {}),
          status: newStatus,
          isActive,
          ...(cleanBadge !== undefined ? { badge: cleanBadge } : {}),
          featured: featured !== undefined ? Boolean(featured) : existing.featured,
          ...(Array.isArray(images) ? { images: JSON.stringify(images) } : {}),
          ...(Array.isArray(features) ? { features: JSON.stringify(features) } : {}),
          ...(specifications && typeof specifications === 'object'
            ? { specifications: JSON.stringify(specifications) }
            : {}),
        },
      });

      if (stockCount !== undefined || lowStockAlert !== undefined) {
        await tx.inventory.upsert({
          where: { productId: id },
          create: {
            productId: id,
            stockCount: Math.max(0, Number(stockCount ?? 0)),
            reserved: 0,
            lowStockAlert: Math.max(1, Number(lowStockAlert ?? 5)),
          },
          update: {
            ...(stockCount !== undefined ? { stockCount: Math.max(0, Number(stockCount)) } : {}),
            ...(lowStockAlert !== undefined ? { lowStockAlert: Math.max(1, Number(lowStockAlert)) } : {}),
          },
        });
      }

      return prod;
    });

    revalidatePath('/');
    revalidatePath('/products');
    revalidatePath('/search');

    return NextResponse.json({ success: true, product: updated });
  } catch (error) {
    console.error('[PUT /api/admin/products/[id]]', error);
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await params;

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        orderItems: { select: { id: true } },
        bundleParentItems: { select: { id: true } },
      },
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Clean dependent cart, wishlist, bundle, and inventory rows, preserve order item snapshots, and delete product permanently
    await prisma.$transaction(async (tx) => {
      await tx.cartItem.deleteMany({ where: { productId: id } });
      await tx.wishlistItem.deleteMany({ where: { productId: id } });
      await tx.bundleItem.deleteMany({
        where: {
          OR: [{ bundleProductId: id }, { componentProductId: id }],
        },
      });
      await tx.orderItem.updateMany({
        where: { productId: id },
        data: { productId: null },
      });
      await tx.inventory.deleteMany({ where: { productId: id } });
      await tx.product.delete({ where: { id } });
    });

    revalidatePath('/');
    revalidatePath('/products');
    revalidatePath('/search');

    return NextResponse.json({ success: true, message: 'Product deleted permanently.' });
  } catch (error) {
    console.error('[DELETE /api/admin/products/[id]]', error);
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}

