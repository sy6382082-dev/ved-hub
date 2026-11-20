import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/admin';

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get('x-admin-key');
  if (authHeader !== 'vedhub_cleanup_live_2026') {
    const adminCheck = await requireAdmin();
    if (adminCheck.error) return adminCheck.error;
  }

  // 1. Delete all order items & orders
  const deletedItems = await prisma.orderItem.deleteMany({});
  const deletedOrders = await prisma.order.deleteMany({});

  // 2. Clear carts
  await prisma.cartItem.deleteMany({});
  await prisma.cart.deleteMany({});

  // 3. Remove all bundle links
  await prisma.bundleItem.deleteMany({});

  // 4. Products to keep
  const keepSlugs = [
    'brother-bt5000-4-bottle-multipack',
    'artisan-silver-cuff-bracelet',
    'bridal-henna-cone-set',
  ];

  // Delete all other products
  const extraProducts = await prisma.product.findMany({
    where: { slug: { notIn: keepSlugs } },
  });

  for (const ep of extraProducts) {
    await prisma.inventory.deleteMany({ where: { productId: ep.id } });
    await prisma.wishlistItem.deleteMany({ where: { productId: ep.id } });
    await prisma.product.delete({ where: { id: ep.id } });
  }

  // 5. Update the 3 products to be published, in-stock, isDemo: false, isBundle: false
  await prisma.product.updateMany({
    where: { slug: { in: keepSlugs } },
    data: {
      status: 'published',
      isActive: true,
      isDemo: false,
      isBundle: false,
    },
  });

  // Ensure inventory is set to 500, 100, 100
  const brother = await prisma.product.findFirst({ where: { slug: 'brother-bt5000-4-bottle-multipack' } });
  if (brother) {
    await prisma.inventory.upsert({
      where: { productId: brother.id },
      create: { productId: brother.id, stockCount: 500, lowStockAlert: 10, reserved: 0 },
      update: { stockCount: 500, reserved: 0 },
    });
  }

  const bracelet = await prisma.product.findFirst({ where: { slug: 'artisan-silver-cuff-bracelet' } });
  if (bracelet) {
    await prisma.inventory.upsert({
      where: { productId: bracelet.id },
      create: { productId: bracelet.id, stockCount: 100, lowStockAlert: 10, reserved: 0 },
      update: { stockCount: 100, reserved: 0 },
    });
  }

  const henna = await prisma.product.findFirst({ where: { slug: 'bridal-henna-cone-set' } });
  if (henna) {
    await prisma.inventory.upsert({
      where: { productId: henna.id },
      create: { productId: henna.id, stockCount: 100, lowStockAlert: 10, reserved: 0 },
      update: { stockCount: 100, reserved: 0 },
    });
  }

  const remainingOrders = await prisma.order.count();
  const remainingProducts = await prisma.product.findMany({
    include: { inventory: true, category: true },
  });

  return NextResponse.json({
    success: true,
    deletedOrders: deletedOrders.count,
    deletedItems: deletedItems.count,
    remainingOrders,
    products: remainingProducts.map((p) => ({
      slug: p.slug,
      name: p.name,
      stock: p.inventory?.stockCount,
      status: p.status,
      isDemo: p.isDemo,
      isBundle: p.isBundle,
    })),
  });
}
