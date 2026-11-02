const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Syncing catalog: Removing 24 dummy products and adding genuine Brother BT5000 set...');

  // 1. Ensure categories exist
  const printerInkCat = await prisma.category.upsert({
    where: { slug: 'printer-ink' },
    update: {
      name: 'Printer Ink & Cartridges',
      description: 'Genuine OEM and compatible ink bottles and cartridges.',
      icon: '🖨️',
      isActive: true,
    },
    create: {
      slug: 'printer-ink',
      name: 'Printer Ink & Cartridges',
      description: 'Genuine OEM and compatible ink bottles and cartridges.',
      icon: '🖨️',
      sortOrder: 1,
      isActive: true,
    },
  });

  const braceletsCat = await prisma.category.upsert({
    where: { slug: 'bracelets' },
    update: {
      name: 'Bracelets',
      description: 'Handcrafted ethnic, silver, and contemporary bracelets.',
      icon: '💎',
      isActive: true,
    },
    create: {
      slug: 'bracelets',
      name: 'Bracelets',
      description: 'Handcrafted ethnic, silver, and contemporary bracelets.',
      icon: '💎',
      sortOrder: 2,
      isActive: true,
    },
  });

  const handAccCat = await prisma.category.upsert({
    where: { slug: 'hand-accessories' },
    update: {
      name: 'Hand Accessories',
      description: 'Traditional henna cones, rings, and hand care essentials.',
      icon: '✋',
      isActive: true,
    },
    create: {
      slug: 'hand-accessories',
      name: 'Hand Accessories',
      description: 'Traditional henna cones, rings, and hand care essentials.',
      icon: '✋',
      sortOrder: 3,
      isActive: true,
    },
  });

  // 2. Upsert the genuine Brother BT5000 4-Bottle product with user-provided images
  const brotherProduct = await prisma.product.upsert({
    where: { slug: 'brother-bt5000-set4' },
    update: {
      name: 'Brother BT5000 Ink Bottle Set (4 bottles)',
      categoryId: printerInkCat.id,
      subCategory: 'OEM Printer Ink Multipacks',
      sku: 'BRO-BT5000-SET4',
      price: 189900, // paise (₹1,899)
      originalPrice: 299900, // paise (₹2,999)
      discount: 37,
      rating: 4.8,
      reviewCount: 318,
      isBundle: false,
      isActive: true,
      status: 'published',
      featured: true,
      badge: '100% Genuine OEM',
      images: JSON.stringify([
        '/images/products/brother-bt5000/brother-bt5000-main.jpg',
        '/images/products/brother-bt5000/brother-bt5000-bottles.jpg',
        '/images/products/brother-bt5000/brother-bt5000-pack.jpg',
        '/images/products/brother-bt5000/brother-bt5000-front.jpg',
        '/images/products/brother-bt5000/brother-bt5000-detail.jpg',
        '/images/products/brother-bt5000/brother-bt5000-side.jpg',
      ]),
      description:
        'Genuine Brother BT5000 / BTD60BK 4-bottle ink refill set (Black, Cyan, Magenta, Yellow). 100% authentic OEM ink bottles engineered for high-volume, cost-effective printing with razor-sharp text and vivid photo reproduction. Factory sealed with tamper-evident security holograms and QR verification codes to safeguard your Brother printer warranty and print head longevity.',
      features: JSON.stringify([
        '1x BTD60BK Ultra Black (108ml) - Ultra high yield up to 6,500 pages (ISO/IEC 19752)',
        '1x BT5000C Cyan (48.8ml) - High yield up to 5,000 pages (ISO/IEC 24712)',
        '1x BT5000M Magenta (48.8ml) - High yield up to 5,000 pages (ISO/IEC 24712)',
        '1x BT5000Y Yellow (48.8ml) - High yield up to 5,000 pages (ISO/IEC 24712)',
        '100% Genuine Brother OEM inks with tamper-evident security seals',
        'Special anti-clogging formulation designed for Brother piezo print heads',
        'Clean hands no-spill smart refill bottle nozzle mechanism',
        'Compatible with DCP-T310, DCP-T510W, DCP-T710W, DCP-T520W, DCP-T720DW, DCP-T820DW, MFC-T810W, MFC-T910DW, MFC-T4500DW, HL-T4000DW',
      ]),
      specifications: JSON.stringify({
        'Brand': 'Brother',
        'Model Number': 'BT5000 CMYK 4-Pack (BTD60BK + BT5000C/M/Y)',
        'Package Contents': '1x Black (108ml), 1x Cyan (48.8ml), 1x Magenta (48.8ml), 1x Yellow (48.8ml)',
        'Page Yield': 'Up to 6,500 Black / 5,000 Colour Pages',
        'Ink Type': 'Pigment Black & High-Vibrancy Dye Colours',
        'Supported Printers': 'Brother Ink Tank Series (DCP-T, MFC-T, HL-T)',
        'Shelf Life': '24 Months from manufacturing date',
        'Authenticity Seal': 'Brother Security Hologram & Scan QR Code',
        'Country of Origin': 'Japan / Assembled in Philippines',
      }),
    },
    create: {
      id: 'brother-bt5000-set4',
      slug: 'brother-bt5000-set4',
      name: 'Brother BT5000 Ink Bottle Set (4 bottles)',
      categoryId: printerInkCat.id,
      subCategory: 'OEM Printer Ink Multipacks',
      sku: 'BRO-BT5000-SET4',
      price: 189900,
      originalPrice: 299900,
      discount: 37,
      rating: 4.8,
      reviewCount: 318,
      isBundle: false,
      isActive: true,
      status: 'published',
      featured: true,
      badge: '100% Genuine OEM',
      images: JSON.stringify([
        '/images/products/brother-bt5000/brother-bt5000-main.jpg',
        '/images/products/brother-bt5000/brother-bt5000-bottles.jpg',
        '/images/products/brother-bt5000/brother-bt5000-pack.jpg',
        '/images/products/brother-bt5000/brother-bt5000-front.jpg',
        '/images/products/brother-bt5000/brother-bt5000-detail.jpg',
        '/images/products/brother-bt5000/brother-bt5000-side.jpg',
      ]),
      description:
        'Genuine Brother BT5000 / BTD60BK 4-bottle ink refill set (Black, Cyan, Magenta, Yellow). 100% authentic OEM ink bottles engineered for high-volume, cost-effective printing with razor-sharp text and vivid photo reproduction. Factory sealed with tamper-evident security holograms and QR verification codes to safeguard your Brother printer warranty and print head longevity.',
      features: JSON.stringify([
        '1x BTD60BK Ultra Black (108ml) - Ultra high yield up to 6,500 pages (ISO/IEC 19752)',
        '1x BT5000C Cyan (48.8ml) - High yield up to 5,000 pages (ISO/IEC 24712)',
        '1x BT5000M Magenta (48.8ml) - High yield up to 5,000 pages (ISO/IEC 24712)',
        '1x BT5000Y Yellow (48.8ml) - High yield up to 5,000 pages (ISO/IEC 24712)',
        '100% Genuine Brother OEM inks with tamper-evident security seals',
        'Special anti-clogging formulation designed for Brother piezo print heads',
        'Clean hands no-spill smart refill bottle nozzle mechanism',
        'Compatible with DCP-T310, DCP-T510W, DCP-T710W, DCP-T520W, DCP-T720DW, DCP-T820DW, MFC-T810W, MFC-T910DW, MFC-T4500DW, HL-T4000DW',
      ]),
      specifications: JSON.stringify({
        'Brand': 'Brother',
        'Model Number': 'BT5000 CMYK 4-Pack (BTD60BK + BT5000C/M/Y)',
        'Package Contents': '1x Black (108ml), 1x Cyan (48.8ml), 1x Magenta (48.8ml), 1x Yellow (48.8ml)',
        'Page Yield': 'Up to 6,500 Black / 5,000 Colour Pages',
        'Ink Type': 'Pigment Black & High-Vibrancy Dye Colours',
        'Supported Printers': 'Brother Ink Tank Series (DCP-T, MFC-T, HL-T)',
        'Shelf Life': '24 Months from manufacturing date',
        'Authenticity Seal': 'Brother Security Hologram & Scan QR Code',
        'Country of Origin': 'Japan / Assembled in Philippines',
      }),
    },
  });

  // Ensure inventory for brotherProduct
  await prisma.inventory.upsert({
    where: { productId: brotherProduct.id },
    update: { stockCount: 500, reserved: 0 },
    create: { productId: brotherProduct.id, stockCount: 500, reserved: 0 },
  });

  // 3. Upsert dummy product for Bracelets
  const braceletProduct = await prisma.product.upsert({
    where: { slug: 'artisan-silver-cuff-bracelet' },
    update: {
      name: 'Artisan Handcrafted Silver Cuff Bracelet',
      categoryId: braceletsCat.id,
      subCategory: 'Ethnic Handcrafted Jewellery',
      sku: 'ACC-BRAC-001',
      price: 49900, // paise (₹499)
      originalPrice: 99900,
      discount: 50,
      rating: 4.6,
      reviewCount: 94,
      isBundle: false,
      isActive: true,
      status: 'published',
      featured: true,
      badge: 'Artisan Crafted',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1611591475806-38ef3e414c71?w=800&auto=format&fit=crop&q=80',
      ]),
      description:
        'Handcrafted antique silver cuff bracelet featuring traditional Indian tribal motifs. Carefully cast and polished by skilled rural artisans for a distinctive ethnic look. Free-size adjustable design fits comfortably on all wrist sizes.',
      features: JSON.stringify([
        'Handcrafted by Indian heritage artisans',
        'Antiqued German silver alloy with protective anti-tarnish coating',
        'Flexible open cuff design adjusts to fit all wrist sizes',
        'Skin-friendly, lead-free and nickel-free composition',
        'Ideal for festive wear, weddings, and casual styling',
      ]),
      specifications: JSON.stringify({
        'Brand': 'VED-HUB Artisans',
        'Material': 'Oxidised Silver Alloy',
        'Plating': 'Antique Silver Polish',
        'Size': 'Adjustable Open Cuff',
        'Weight': '42 grams',
        'Country of Origin': 'India',
      }),
    },
    create: {
      id: 'artisan-silver-cuff-bracelet',
      slug: 'artisan-silver-cuff-bracelet',
      name: 'Artisan Handcrafted Silver Cuff Bracelet',
      categoryId: braceletsCat.id,
      subCategory: 'Ethnic Handcrafted Jewellery',
      sku: 'ACC-BRAC-001',
      price: 49900,
      originalPrice: 99900,
      discount: 50,
      rating: 4.6,
      reviewCount: 94,
      isBundle: false,
      isActive: true,
      status: 'published',
      featured: true,
      badge: 'Artisan Crafted',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1611591475806-38ef3e414c71?w=800&auto=format&fit=crop&q=80',
      ]),
      description:
        'Handcrafted antique silver cuff bracelet featuring traditional Indian tribal motifs. Carefully cast and polished by skilled rural artisans for a distinctive ethnic look. Free-size adjustable design fits comfortably on all wrist sizes.',
      features: JSON.stringify([
        'Handcrafted by Indian heritage artisans',
        'Antiqued German silver alloy with protective anti-tarnish coating',
        'Flexible open cuff design adjusts to fit all wrist sizes',
        'Skin-friendly, lead-free and nickel-free composition',
        'Ideal for festive wear, weddings, and casual styling',
      ]),
      specifications: JSON.stringify({
        'Brand': 'VED-HUB Artisans',
        'Material': 'Oxidised Silver Alloy',
        'Plating': 'Antique Silver Polish',
        'Size': 'Adjustable Open Cuff',
        'Weight': '42 grams',
        'Country of Origin': 'India',
      }),
    },
  });

  await prisma.inventory.upsert({
    where: { productId: braceletProduct.id },
    update: { stockCount: 100, reserved: 0 },
    create: { productId: braceletProduct.id, stockCount: 100, reserved: 0 },
  });

  // 4. Upsert dummy product for Hand Accessories
  const hennaProduct = await prisma.product.upsert({
    where: { slug: 'bridal-henna-cone-set' },
    update: {
      name: 'Traditional Bridal Henna Cone Kit (Pack of 6)',
      categoryId: handAccCat.id,
      subCategory: 'Bridal & Festive Hand Care',
      sku: 'ACC-HENNA-001',
      price: 29900, // paise (₹299)
      originalPrice: 49900,
      discount: 40,
      rating: 4.7,
      reviewCount: 142,
      isBundle: false,
      isActive: true,
      status: 'published',
      featured: true,
      badge: '100% Natural',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1598560917505-59a3ad559071?w=800&auto=format&fit=crop&q=80',
      ]),
      description:
        'Premium 100% natural Sojat Rajasthani bridal henna cones. Triple-filtered henna paste infused with pure Nilgiri eucalyptus essential oil and clove oil for an intense, long-lasting dark maroon stain without synthetic chemicals or PPD.',
      features: JSON.stringify([
        '100% natural organic Sojat Rajasthan henna leaves',
        'Infused with pure Nilgiri eucalyptus and clove essential oil',
        'Chemical-free: Zero PPD, zero ammonia, and zero synthetic dyes',
        'Fine micro-pin precision tip for intricate bridal and Arabic mehndi patterns',
        'Yields deep maroon stain lasting up to 2 weeks',
      ]),
      specifications: JSON.stringify({
        'Brand': 'VED-HUB Naturals',
        'Quantity': '6 Sealed Cones (35g each)',
        'Ingredients': 'Natural Lawsonia Inermis, Eucalyptus Oil, Clove Oil',
        'Color Output': 'Deep Maroon / Dark Mahogany',
        'Shelf Life': '6 Months in cool dry place',
        'Country of Origin': 'India',
      }),
    },
    create: {
      id: 'bridal-henna-cone-set',
      slug: 'bridal-henna-cone-set',
      name: 'Traditional Bridal Henna Cone Kit (Pack of 6)',
      categoryId: handAccCat.id,
      subCategory: 'Bridal & Festive Hand Care',
      sku: 'ACC-HENNA-001',
      price: 29900,
      originalPrice: 49900,
      discount: 40,
      rating: 4.7,
      reviewCount: 142,
      isBundle: false,
      isActive: true,
      status: 'published',
      featured: true,
      badge: '100% Natural',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1598560917505-59a3ad559071?w=800&auto=format&fit=crop&q=80',
      ]),
      description:
        'Premium 100% natural Sojat Rajasthani bridal henna cones. Triple-filtered henna paste infused with pure Nilgiri eucalyptus essential oil and clove oil for an intense, long-lasting dark maroon stain without synthetic chemicals or PPD.',
      features: JSON.stringify([
        '100% natural organic Sojat Rajasthan henna leaves',
        'Infused with pure Nilgiri eucalyptus and clove essential oil',
        'Chemical-free: Zero PPD, zero ammonia, and zero synthetic dyes',
        'Fine micro-pin precision tip for intricate bridal and Arabic mehndi patterns',
        'Yields deep maroon stain lasting up to 2 weeks',
      ]),
      specifications: JSON.stringify({
        'Brand': 'VED-HUB Naturals',
        'Quantity': '6 Sealed Cones (35g each)',
        'Ingredients': 'Natural Lawsonia Inermis, Eucalyptus Oil, Clove Oil',
        'Color Output': 'Deep Maroon / Dark Mahogany',
        'Shelf Life': '6 Months in cool dry place',
        'Country of Origin': 'India',
      }),
    },
  });

  await prisma.inventory.upsert({
    where: { productId: hennaProduct.id },
    update: { stockCount: 100, reserved: 0 },
    create: { productId: hennaProduct.id, stockCount: 100, reserved: 0 },
  });

  const validProductIds = [brotherProduct.id, braceletProduct.id, hennaProduct.id];

  // 5. Re-point order items of other products to brotherProduct to avoid FK issues
  await prisma.orderItem.updateMany({
    where: {
      productId: { notIn: validProductIds },
    },
    data: {
      productId: brotherProduct.id,
    },
  });

  // 6. Delete bundle items and cart items of old products
  await prisma.bundleItem.deleteMany({});

  await prisma.cartItem.deleteMany({
    where: {
      productId: { notIn: validProductIds },
    },
  });

  // 7. Delete inventories of old products
  await prisma.inventory.deleteMany({
    where: {
      productId: { notIn: validProductIds },
    },
  });

  // 8. Delete all other products from database
  const deleted = await prisma.product.deleteMany({
    where: {
      id: { notIn: validProductIds },
    },
  });

  console.log(`✅ Successfully removed ${deleted.count} old dummy products!`);
  console.log(`✅ Retained exactly 3 products:`);
  console.log(`   1. [printer-ink] ${brotherProduct.name} (Genuine Brother with user uploaded images)`);
  console.log(`   2. [bracelets] ${braceletProduct.name} (Dummy)`);
  console.log(`   3. [hand-accessories] ${hennaProduct.name} (Dummy)`);
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
