import { CategoryInfo } from '@/types';

export const categories: CategoryInfo[] = [
  {
    slug: 'bracelets',
    name: 'Bracelets',
    description: 'Handcrafted & premium bracelets',
    image: 'https://images.unsplash.com/photo-1611591475806-38ef3e414c71?w=800&auto=format&fit=crop&q=80',
    productCount: 1,
    icon: '💎',
    featured: true,
  },
  {
    slug: 'hand-accessories',
    name: 'Hand Accessories',
    description: 'Rings, gloves, nail art & more',
    image: 'https://images.unsplash.com/photo-1598560917505-59a3ad559071?w=800&auto=format&fit=crop&q=80',
    productCount: 1,
    icon: '💅',
    featured: true,
  },
  {
    slug: 'printer-ink',
    name: 'Printer Ink & Cartridges',
    description: 'OEM & compatible ink bottles',
    image: '/images/products/brother-bt5000/brother-bt5000-4bottles-white.jpg',
    productCount: 1,
    icon: '🖨️',
    featured: true,
  },
];
