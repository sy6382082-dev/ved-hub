import fs from 'fs';
import path from 'path';

const REPLACEMENTS = [
  {
    target: "'https://placehold.co/600x600/1e3a5f/white?text=Canon+GI-71+Black'",
    replacement: "'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80'",
  },
  {
    target: "'https://placehold.co/600x600/1e3a5f/white?text=Thread+Rakhi+Bracelet'",
    replacement: "'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=800&auto=format&fit=crop&q=80'",
  },
  {
    target: "'https://placehold.co/600x600/1e3a5f/white?text=Kada+Brass+Oxidised+Bangle'",
    replacement: "'https://images.unsplash.com/photo-1611591475806-38ef3e414c71?w=800&auto=format&fit=crop&q=80'",
  },
  {
    target: "'https://placehold.co/600x600/1e3a5f/white?text=Rose+Gold+CZ+Bracelet'",
    replacement: "'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&auto=format&fit=crop&q=80'",
  },
  {
    target: "'https://placehold.co/600x600/0f172a/white?text=CZ+Diamond+Sparkle'",
    replacement: "'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&auto=format&fit=crop&q=80'",
  },
  {
    target: "'https://placehold.co/600x600/1e3a5f/white?text=Beaded+Boho+Bracelet'",
    replacement: "'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=800&auto=format&fit=crop&q=80'",
  },
  {
    target: "'https://placehold.co/600x600/1e3a5f/white?text=Rajasthani+Lac+Bangles'",
    replacement: "'https://images.unsplash.com/photo-1611591475806-38ef3e414c71?w=800&auto=format&fit=crop&q=80'",
  },
  {
    target: "'https://placehold.co/600x600/1e3a5f/white?text=Minimalist+Gold+Bar+Bracelet'",
    replacement: "'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&auto=format&fit=crop&q=80'",
  },
  {
    target: "'https://placehold.co/600x600/1e3a5f/white?text=Mehndi+Cone+Set+12pcs'",
    replacement: "'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800&auto=format&fit=crop&q=80'",
  },
  {
    target: "'https://placehold.co/600x600/0f172a/white?text=Dark+Stain+Henna+Art'",
    replacement: "'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800&auto=format&fit=crop&q=80'",
  },
  {
    target: "'https://placehold.co/600x600/1e3a5f/white?text=Nail+Art+Sticker+Sheet'",
    replacement: "'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800&auto=format&fit=crop&q=80'",
  },
  {
    target: "'https://placehold.co/600x600/1e3a5f/white?text=Womens+Leather+Driving+Gloves'",
    replacement: "'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80'",
  },
  {
    target: "'https://placehold.co/600x600/1e3a5f/white?text=Manicure+Pedicure+Kit+8pc'",
    replacement: "'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&auto=format&fit=crop&q=80'",
  },
  {
    target: "'https://placehold.co/600x600/0f172a/white?text=Steel+Grooming+Tools+Case'",
    replacement: "'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&auto=format&fit=crop&q=80'",
  },
  {
    target: "'https://placehold.co/600x600/1e3a5f/white?text=Ring+Sizer+Tool+Set'",
    replacement: "'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&auto=format&fit=crop&q=80'",
  },
  {
    target: "'https://placehold.co/600x600/1e3a5f/white?text=Knuckle+Ring+Set+5pcs'",
    replacement: "'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop&q=80'",
  },
  {
    target: "'https://placehold.co/600x600/0f172a/white?text=Midi+Rings+On+Hand'",
    replacement: "'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop&q=80'",
  },
  {
    target: "'https://placehold.co/600x600/1e3a5f/white?text=Wool+Hand+Warmer+Mittens'",
    replacement: "'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80'",
  },
];

const filePath = path.resolve('src/data/products.ts');
let content = fs.readFileSync(filePath, 'utf8');

for (const { target, replacement } of REPLACEMENTS) {
  content = content.replaceAll(target, replacement);
}

fs.writeFileSync(filePath, content, 'utf8');
console.log('✅ Replaced all remaining placehold.co images in products.ts');

