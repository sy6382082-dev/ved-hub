import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/admin';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
    });
    return NextResponse.json({ categories });
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const { name, slug: rawSlug, description, icon } = body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json({ error: 'Category name is required' }, { status: 400 });
    }

    const cleanName = name.trim();
    const slug = (rawSlug && typeof rawSlug === 'string' && rawSlug.trim())
      ? rawSlug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-')
      : cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    // Check if slug exists
    const existing = await prisma.category.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json(
        { error: `Category with slug "${slug}" already exists.` },
        { status: 409 }
      );
    }

    const count = await prisma.category.count();

    const category = await prisma.category.create({
      data: {
        name: cleanName,
        slug,
        description: description?.trim() || `Collection of ${cleanName}`,
        icon: icon?.trim() || '📦',
        sortOrder: count + 1,
        isActive: true,
      },
    });

    revalidatePath('/');
    revalidatePath('/products');
    revalidatePath('/search');

    return NextResponse.json(
      { category, message: `Category "${category.name}" created successfully!` },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 });
  }
}
