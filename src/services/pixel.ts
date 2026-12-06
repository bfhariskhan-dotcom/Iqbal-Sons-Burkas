// Meta Pixel (Facebook Pixel) Helper for Iqbal Sons Burkas

declare global {
  interface Window {
    fbq?: any;
    _fbq?: any;
  }
}

export const DEFAULT_PIXEL_ID = "1229210290276208";

export function getStoredPixelId(): string {
  try {
    return localStorage.getItem('iqbal_sons_pixel_id') || DEFAULT_PIXEL_ID;
  } catch {
    return DEFAULT_PIXEL_ID;
  }
}

export function savePixelId(pixelId: string): void {
  try {
    const cleanId = pixelId.trim();
    if (cleanId) {
      localStorage.setItem('iqbal_sons_pixel_id', cleanId);
      initPixel(cleanId);
    }
  } catch (e) {
    console.error('Error saving Pixel ID:', e);
  }
}

export function initPixel(pixelId?: string): void {
  const id = pixelId || getStoredPixelId();
  if (typeof window === 'undefined') return;

  if (!window.fbq) {
    (function (f: any, b: any, e: any, v: any, n?: any, t?: any, s?: any) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = '2.0';
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  }

  if (window.fbq && id) {
    try {
      window.fbq('init', id);
      window.fbq('track', 'PageView');
    } catch (e) {
      console.warn('Pixel tracking notice:', e);
    }
  }
}

export function trackPixelEvent(eventName: string, data?: Record<string, any>): void {
  if (typeof window !== 'undefined' && window.fbq) {
    try {
      if (data) {
        window.fbq('track', eventName, data);
      } else {
        window.fbq('track', eventName);
      }
    } catch (e) {
      console.warn(`Meta Pixel ${eventName} tracking warning:`, e);
    }
  }
}

export function trackViewContent(product: { id: string; name: string; price: number; category?: string }): void {
  trackPixelEvent('ViewContent', {
    content_name: product.name,
    content_ids: [product.id],
    content_type: 'product',
    value: product.price,
    currency: 'PKR',
    content_category: product.category || 'Abayas'
  });
}

export function trackAddToCart(product: { id: string; name: string; price: number }, qty = 1): void {
  trackPixelEvent('AddToCart', {
    content_name: product.name,
    content_ids: [product.id],
    content_type: 'product',
    value: product.price * qty,
    currency: 'PKR',
    num_items: qty
  });
}

export function trackInitiateCheckout(total: number, numItems: number): void {
  trackPixelEvent('InitiateCheckout', {
    value: total,
    currency: 'PKR',
    num_items: numItems
  });
}

const trackedPurchases = new Set<string>();

export function trackPurchase(orderNumber: string, total: number, itemsCount: number): void {
  if (trackedPurchases.has(orderNumber)) {
    return;
  }
  trackedPurchases.add(orderNumber);

  trackPixelEvent('Purchase', {
    content_type: 'product',
    value: total,
    currency: 'PKR',
    num_items: itemsCount,
    order_id: orderNumber
  });
}
