import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/admin';
import { prisma } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search')?.toLowerCase().trim() || '';
    const status = searchParams.get('status') || 'all';
    const category = searchParams.get('category') || 'all';

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: Record<string, any> = {};

    if (status !== 'all') {
      where.status = status;
    } else {
      where.status = { not: 'archived' };
    }

    if (category !== 'all') {
      where.category = { slug: category };
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { sku: { contains: search } },
        { slug: { contains: search } },
      ];
    }

    const [products, categories] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          inventory: true,
          bundleParentItems: {
            include: {
              componentProduct: {
                select: {
                  id: true,
                  name: true,
                  sku: true,
                  inventory: true,
                },
              },
            },
          },
        },
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.category.findMany({
        select: { id: true, name: true, slug: true },
        orderBy: { sortOrder: 'asc' },
      }),
    ]);

    const formatted = products.map((p) => {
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

      let availableStock = (p.inventory?.stockCount ?? 0) - (p.inventory?.reserved ?? 0);
      if (p.isBundle && p.bundleParentItems?.length > 0) {
        const compStocks = p.bundleParentItems.map((bi) => {
          const inv = bi.componentProduct.inventory;
          const avail = (inv?.stockCount ?? 0) - (inv?.reserved ?? 0);
          return Math.floor(Math.max(0, avail) / (bi.quantity || 1));
        });
        availableStock = Math.min(...compStocks);
      }

      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        status: p.status,
        isActive: p.isActive,
        isBundle: p.isBundle,
        price: p.price / 100, // Rupee
        originalPrice: p.originalPrice / 100,
        discount: p.discount,
        category: p.category,
        subCategory: p.subCategory,
        stockCount: p.inventory?.stockCount ?? 0,
        availableStock,
        reserved: p.inventory?.reserved ?? 0,
        lowStockAlert: p.inventory?.lowStockAlert ?? 5,
        badge: p.badge,
        featured: p.featured,
        description: p.description || '',
        images,
        features,
        specifications,
        updatedAt: p.updatedAt instanceof Date ? p.updatedAt.toISOString() : String(p.updatedAt),
      };
    });

    return NextResponse.json({ products: formatted, categories });
  } catch (error) {
    console.error('[GET /api/admin/products]', error);
    return NextResponse.json({ error: 'Failed to load products' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const body = await req.json();
    const {
      name,
      sku,
      categoryId,
      subCategory,
      price,
      originalPrice,
      description,
      stockCount = 10,
      lowStockAlert = 5,
      status = 'published',
      badge,
      featured = false,
      images = [],
      features = [],
      specifications = {},
    } = body;

    const parsedPrice = Number(price);
    const parsedOrigPrice = originalPrice ? Number(originalPrice) : NaN;

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanSku = typeof sku === 'string' ? sku.trim() || null : null;
    const cleanSubCategory = typeof subCategory === 'string' ? subCategory.trim() || null : null;
    const cleanDescription = typeof description === 'string' ? description.trim() : '';
    const cleanBadge = typeof badge === 'string' ? badge.trim() || null : null;

    if (!cleanName) {
      return NextResponse.json({ error: 'Product name is required' }, { status: 400 });
    }
    if (!categoryId) {
      return NextResponse.json({ error: 'Category is required' }, { status: 400 });
    }
    const existingCategory = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!existingCategory) {
      return NextResponse.json({ error: 'Selected category no longer exists. Please refresh and choose a valid category.' }, { status: 400 });
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      return NextResponse.json({ error: 'Valid selling price in INR is required' }, { status: 400 });
    }

    const pricePaise = Math.round(parsedPrice * 100);
    const origPricePaise =
      Number.isFinite(parsedOrigPrice) && parsedOrigPrice > 0
        ? Math.round(parsedOrigPrice * 100)
        : Math.round(parsedPrice * 100 * 1.25);
    const discount =
      origPricePaise > pricePaise
        ? Math.round(((origPricePaise - pricePaise) / origPricePaise) * 100)
        : 0;

    // Generate unique slug
    let baseSlug = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    if (!baseSlug) baseSlug = `product-${Date.now()}`;

    let slug = baseSlug;
    let counter = 1;
    while (await prisma.product.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`;
    }

    // Check SKU uniqueness if provided
    if (cleanSku) {
      const existingSku = await prisma.product.findUnique({ where: { sku: cleanSku } });
      if (existingSku) {
        return NextResponse.json({ error: `SKU "${cleanSku}" is already in use.` }, { status: 400 });
      }
    }

    const newProduct = await prisma.$transaction(async (tx) => {
      const prod = await tx.product.create({
        data: {
          name: cleanName,
          slug,
          sku: cleanSku,
          categoryId,
          subCategory: cleanSubCategory,
          price: pricePaise,
          originalPrice: origPricePaise,
          discount,
          description: cleanDescription || cleanName,
          status,
          isActive: status === 'published',
          badge: cleanBadge,
          featured: Boolean(featured),
          isDemo: false,
          images: JSON.stringify(Array.isArray(images) && images.length > 0 ? images : ['/images/brother-ink-products.jpg']),
          features: JSON.stringify(Array.isArray(features) ? features : []),
          specifications: JSON.stringify(specifications && typeof specifications === 'object' ? specifications : {}),
        },
      });

      await tx.inventory.create({
        data: {
          productId: prod.id,
          stockCount: Math.max(0, Number(stockCount)),
          reserved: 0,
          lowStockAlert: Math.max(1, Number(lowStockAlert)),
        },
      });

      return prod;
    });

    revalidatePath('/');
    revalidatePath('/products');
    revalidatePath('/search');

    return NextResponse.json({ success: true, product: newProduct });
  } catch (error) {
    console.error('[POST /api/admin/products]', error);
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}

