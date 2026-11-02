import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const SLUG_IMAGE_MAP = {
  'leather-cuff-bracelet-men': [
    'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&auto=format&fit=crop&q=80',
  ],
  'rose-gold-tennis-bracelet': [
    'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&auto=format&fit=crop&q=80',
  ],
  'beaded-healing-crystal-bracelet': [
    'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=800&auto=format&fit=crop&q=80',
  ],
  'gold-plated-kada-bangle': [
    'https://images.unsplash.com/photo-1611591475806-38ef3e414c71?w=800&auto=format&fit=crop&q=80',
  ],
  'macrame-wristband-boho': [
    'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=800&auto=format&fit=crop&q=80',
  ],
  'henna-cone-bridal-pack': [
    'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800&auto=format&fit=crop&q=80',
  ],
  'nail-art-kit-professional': [
    'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800&auto=format&fit=crop&q=80',
  ],
  'disposable-latex-gloves-100pack': [
    'https://images.unsplash.com/photo-1584744982491-665216d95f8b?w=800&auto=format&fit=crop&q=80',
  ],
  'grooming-manicure-set-stainless': [
    'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&auto=format&fit=crop&q=80',
  ],
  'hand-cream-24k-gold': [
    'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&auto=format&fit=crop&q=80',
  ],
  'bohemian-knuckle-ring-set': [
    'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop&q=80',
  ],
};

async function main() {
  for (const [slug, images] of Object.entries(SLUG_IMAGE_MAP)) {
    await prisma.product.updateMany({
      where: { slug },
      data: {
        images: JSON.stringify(images),
        isDemo: false,
      },
    });
    console.log(`✅ Fixed images for ${slug}`);
  }

  const remaining = await prisma.product.findMany();
  const stillHas = remaining.filter((p) => p.images.includes('placehold.co'));
  console.log('DB products with placehold.co remaining:', stillHas.length);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

