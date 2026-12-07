import React from 'react';
import { prisma } from '@/lib/db';
import { products as fallbackProducts } from '@/data/products';
import { FlipkartHomePageClient } from '@/components/home/FlipkartHomePageClient';
import type { Product, Category } from '@/types';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let productsList: Product[] = [];
  let storeCategories: Array<{ slug: string; name: string }> = [];

  try {
    const [rawProducts, rawCategories] = await Promise.all([
      prisma.product.findMany({
        where: {
          isActive: true,
          status: 'published',
        },
        include: {
          category: true,
          inventory: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 200,
      }),
      prisma.category.findMany({
        where: { isActive: true },
        select: { slug: true, name: true },
        orderBy: { sortOrder: 'asc' },
      }),
    ]);

    storeCategories = rawCategories;
    productsList = rawProducts.map((p) => {
      let images: string[] = [];
      let features: string[] = [];
      let specifications: Record<string, string> = {};

      try {
        const parsed = JSON.parse(p.images);
        images = Array.isArray(parsed) ? parsed : [];
      } catch {
        images = [];
      }

      try {
        const parsed = JSON.parse(p.features);
        features = Array.isArray(parsed) ? parsed : [];
      } catch {
        features = [];
      }

      try {
        const parsed = JSON.parse(p.specifications);
        specifications =
          parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
      } catch {
        specifications = {};
      }

      const stock = (p.inventory?.stockCount ?? 0) - (p.inventory?.reserved ?? 0);

      return {
        id: p.id,
        slug: p.slug,
        sku: p.sku || undefined,
        name: p.name,
        category: (p.category?.slug as Category) || 'printer-ink',
        subCategory: p.subCategory || undefined,
        price: p.price / 100,
        originalPrice: p.originalPrice / 100,
        discount: p.discount,
        rating: p.rating && p.rating > 0 ? p.rating : 4.8,
        reviewCount: p.reviewCount && p.reviewCount > 0 ? p.reviewCount : 240,
        inStock: stock > 0,
        stockCount: Math.max(0, stock),
        images: images.length > 0 ? images : ['/images/brother-ink-products.jpg'],
        description: p.description || '',
        features,
        specifications,
        badge: p.badge || (p.featured ? 'Best Seller' : undefined),
        featured: p.featured,
        isBundle: p.isBundle,
        isDemo: p.isDemo,
      };
    });
  } catch (error) {
    console.error('Failed to fetch products from DB on HomePage:', error);
    productsList = fallbackProducts;
  }

  return <FlipkartHomePageClient initialProducts={productsList} categories={storeCategories} />;
}
