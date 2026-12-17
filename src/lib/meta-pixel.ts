export const META_PIXEL_ID = '1730153465251020';

type FbqFn = {
  (command: 'init', pixelId: string): void;
  (command: 'track', eventName: string, params?: Record<string, unknown>, options?: { eventID?: string }): void;
  (command: 'trackCustom', eventName: string, params?: Record<string, unknown>, options?: { eventID?: string }): void;
  queue?: unknown[];
  loaded?: boolean;
  version?: string;
};

declare global {
  interface Window {
    fbq?: FbqFn;
  }
}

function sendFbqTrack(
  eventName: string,
  params?: Record<string, unknown>,
  eventId?: string,
  attempt = 0
): void {
  if (typeof window === 'undefined') return;

  if (typeof window.fbq === 'function') {
    if (eventId) {
      window.fbq('track', eventName, params ?? {}, { eventID: eventId });
    } else if (params) {
      window.fbq('track', eventName, params);
    } else {
      window.fbq('track', eventName);
    }
    return;
  }

  // Wait briefly if Next.js afterInteractive script is still hydrating on initial mount
  if (attempt < 30) {
    window.setTimeout(() => {
      sendFbqTrack(eventName, params, eventId, attempt + 1);
    }, 100);
  }
}

export function trackPageView(): void {
  sendFbqTrack('PageView');
}

export function trackViewContent(product: {
  id: string;
  name: string;
  category?: string;
  price: number;
  currency?: string;
}): void {
  sendFbqTrack('ViewContent', {
    content_ids: [product.id],
    content_name: product.name,
    content_type: 'product',
    ...(product.category ? { content_category: product.category } : {}),
    value: Number(product.price) || 0,
    currency: product.currency || 'INR',
  });
}

export function trackAddToCart(item: {
  id: string;
  name: string;
  category?: string;
  price: number;
  quantity: number;
  currency?: string;
}): void {
  const qty = Math.max(1, Number(item.quantity) || 1);
  const unitPrice = Number(item.price) || 0;

  sendFbqTrack('AddToCart', {
    content_ids: [item.id],
    content_name: item.name,
    content_type: 'product',
    ...(item.category ? { content_category: item.category } : {}),
    contents: [{ id: item.id, quantity: qty, item_price: unitPrice }],
    value: Number((unitPrice * qty).toFixed(2)),
    currency: item.currency || 'INR',
  });
}

export function trackInitiateCheckout(payload: {
  items: Array<{ id: string; quantity: number; price: number }>;
  numItems: number;
  value: number;
  currency?: string;
}): void {
  sendFbqTrack('InitiateCheckout', {
    content_ids: payload.items.map((item) => item.id),
    contents: payload.items.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      item_price: item.price,
    })),
    content_type: 'product',
    num_items: payload.numItems,
    value: Number(Number(payload.value || 0).toFixed(2)),
    currency: payload.currency || 'INR',
  });
}

export function trackPurchase(payload: {
  orderId: string;
  value: number;
  currency?: string;
  numItems?: number;
  items?: Array<{ id: string; quantity: number; price: number }>;
}): void {
  if (typeof window === 'undefined' || !payload.orderId) return;

  const dedupeKey = `vedhub_meta_purchase_${payload.orderId}`;
  try {
    if (
      window.sessionStorage.getItem(dedupeKey) === '1' ||
      window.localStorage.getItem(dedupeKey) === '1'
    ) {
      return;
    }
    window.sessionStorage.setItem(dedupeKey, '1');
    window.localStorage.setItem(dedupeKey, '1');
  } catch {
    // Continue if storage is restricted (e.g., private browsing)
  }

  const contents = (payload.items || []).map((item) => ({
    id: item.id,
    quantity: item.quantity,
    item_price: item.price,
  }));

  sendFbqTrack(
    'Purchase',
    {
      value: Number(Number(payload.value || 0).toFixed(2)),
      currency: payload.currency || 'INR',
      order_id: payload.orderId,
      content_type: 'product',
      ...(contents.length > 0
        ? {
            content_ids: contents.map((c) => c.id),
            contents,
          }
        : {}),
      ...(typeof payload.numItems === 'number' ? { num_items: payload.numItems } : {}),
    },
    payload.orderId
  );
}
