import { PrismaClient } from '@prisma/client';
import { products } from '../src/data/products.js';

const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Syncing updated products to SQLite database...');
  for (const p of products) {
    const existing = await prisma.product.findFirst({
      where: {
        OR: [
          { slug: p.slug || p.id },
          { id: p.id },
        ],
      },
    });

    if (existing) {
      await prisma.product.update({
        where: { id: existing.id },
        data: {
          images: JSON.stringify(p.images),
          rating: p.rating,
          reviewCount: p.reviewCount,
          isDemo: false,
        },
      });
      console.log(`✅ Synced DB product: ${p.name}`);
    }
  }

  const remaining = await prisma.product.findMany();
  const stillHas = remaining.filter((p) => p.images.includes('placehold.co'));
  console.log('DB products with placehold.co remaining:', stillHas.length);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

