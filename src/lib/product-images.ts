export const DEFAULT_PRODUCT_IMAGE = '/images/brother-ink-products.jpg';

export function parseImageList(rawImages: string | string[] | null | undefined): string[] {
  if (Array.isArray(rawImages)) {
    return rawImages.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
  }
  if (typeof rawImages !== 'string' || !rawImages.trim()) {
    return [];
  }
  try {
    const parsed = JSON.parse(rawImages);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
    }
  } catch {
    // fallback if a single raw URL/URI string was stored
    if (rawImages.startsWith('/') || rawImages.startsWith('http') || rawImages.startsWith('data:image/')) {
      return [rawImages];
    }
  }
  return [];
}

/**
 * Replaces heavy inline data:image/... URIs with CDN-cacheable /api/images/[productId]/[index] URLs
 * so SSR pages and /api/products stay small and fast.
 */
export function normalizeStorefrontImages(
  productId: string,
  rawImages: string | string[] | null | undefined,
  version?: Date | string | number | null
): string[] {
  const images = parseImageList(rawImages);
  if (images.length === 0) {
    return [DEFAULT_PRODUCT_IMAGE];
  }

  const versionMs =
    version instanceof Date
      ? version.getTime()
      : typeof version === 'number'
      ? version
      : typeof version === 'string' && version
      ? Date.parse(version) || 1
      : 1;

  return images.map((img, index) => {
    if (img.startsWith('data:image/')) {
      return `/api/images/${encodeURIComponent(productId)}/${index}?v=${versionMs}`;
    }
    return img;
  });
}
