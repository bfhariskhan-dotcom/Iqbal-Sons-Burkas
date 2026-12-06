import { Product } from '../types';

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

const SITE_URL = 'https://iqbalsonsburkas.com';
const DEFAULT_OG_IMAGE = 'https://i.ibb.co/SXc9Z0cD/Whats-App-Image-2026-02-18-at-3-42-18-PM.jpg';

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonicalLink(url: string) {
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function setDynamicJsonLd(schema: Record<string, any> | null) {
  const existing = document.getElementById('dynamic-seo-schema');
  if (!schema) {
    if (existing) existing.remove();
    return;
  }
  let script = existing as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'dynamic-seo-schema';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(schema);
}

export function buildProductKeywords(product: Product): string {
  const fabric = product.fabric || 'Korean Nida';
  return [
    product.name,
    `${product.name} Pakistan`,
    product.category,
    `${product.category} online Pakistan`,
    fabric,
    'Iqbal Sons Burkas',
    'free delivery abaya Pakistan',
    'Cash on Delivery abaya',
    'luxury burka online'
  ].join(', ');
}

export interface RouteSeoOptions {
  tab: string;
  product?: Product | null;
  products?: Product[];
}

export function applyRouteSeo({ tab, product, products = [] }: RouteSeoOptions): void {
  const origin = typeof window !== 'undefined' && window.location.origin ? window.location.origin : SITE_URL;
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';

  let title = 'Iqbal Sons Burkas | Luxury Abayas & Burkas Online Pakistan';
  let description =
    'Shop authentic Korean Nida burkas, printed silk-crepe abayas, and bridal farasha couture at Iqbal Sons Burkas. 100% free delivery & Cash on Delivery across Pakistan.';
  let keywords =
    'Iqbal Sons Burkas, abaya online Pakistan, burka online Pakistan, printed abaya, fancy abaya, Korean Nida abaya, free delivery abaya Pakistan';
  let canonicalUrl = `${origin}${pathname === '/' ? '/' : pathname}`;
  let ogImage = DEFAULT_OG_IMAGE;
  let ogType = 'website';
  let schema: Record<string, any> | null = null;

  if (tab === 'product' && product) {
    const fabricName = product.fabric || 'Original Korean Nida';
    title = `${product.name} | ${product.category} – Rs ${product.price.toLocaleString()} | Iqbal Sons Burkas`;
    description = `Buy ${product.name} (${product.category}) crafted in ${fabricName} for Rs ${product.price.toLocaleString()}. 100% free delivery & Cash on Delivery across Pakistan at Iqbal Sons Burkas.`;
    keywords = buildProductKeywords(product);
    canonicalUrl = `${origin}/product/${product.id}`;
    ogImage = product.thumbnail || product.images[0] || DEFAULT_OG_IMAGE;
    ogType = 'product';

    // Product rich e-commerce tags for social & AI crawlers
    setMetaTag('property', 'product:price:amount', String(product.price));
    setMetaTag('property', 'product:price:currency', 'PKR');
    setMetaTag('property', 'product:availability', 'in stock');
    setMetaTag('property', 'product:brand', 'Iqbal Sons Burkas');
    setMetaTag('property', 'product:category', product.category);

    const enrichedDescription =
      product.desc && product.desc.trim().length > 25
        ? `${product.desc.trim()} Crafted in ${fabricName}. Available in lengths 50–58 inches with 100% free nationwide Cash on Delivery across Pakistan.`
        : description;

    schema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Product',
          '@id': `${canonicalUrl}#product`,
          name: product.name,
          description: enrichedDescription,
          image: product.images && product.images.length > 0 ? product.images : [ogImage],
          sku: product.id,
          mpn: product.id,
          productID: product.id,
          category: product.category,
          material: fabricName,
          audience: {
            '@type': 'PeopleAudience',
            suggestedGender: 'female'
          },
          brand: {
            '@type': 'Brand',
            name: 'Iqbal Sons Burkas'
          },
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: '4.9',
            reviewCount: '180',
            bestRating: '5',
            worstRating: '1'
          },
          offers: {
            '@type': 'Offer',
            url: canonicalUrl,
            priceCurrency: 'PKR',
            price: String(product.price),
            priceValidUntil: '2027-12-31',
            availability: 'https://schema.org/InStock',
            itemCondition: 'https://schema.org/NewCondition',
            seller: {
              '@type': 'Organization',
              name: 'Iqbal Sons Burkas'
            },
            shippingDetails: {
              '@type': 'OfferShippingDetails',
              shippingRate: {
                '@type': 'MonetaryAmount',
                value: '0',
                currency: 'PKR'
              },
              shippingDestination: {
                '@type': 'DefinedRegion',
                addressCountry: 'PK'
              },
              deliveryTime: {
                '@type': 'ShippingDeliveryTime',
                handlingTime: {
                  '@type': 'QuantitativeValue',
                  minValue: 0,
                  maxValue: 1,
                  unitCode: 'DAY'
                },
                transitTime: {
                  '@type': 'QuantitativeValue',
                  minValue: 2,
                  maxValue: 4,
                  unitCode: 'DAY'
                }
              }
            },
            hasMerchantReturnPolicy: {
              '@type': 'MerchantReturnPolicy',
              applicableCountry: 'PK',
              returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
              merchantReturnDays: 7,
              returnMethod: 'https://schema.org/ReturnByMail',
              returnFees: 'https://schema.org/FreeReturn'
            }
          }
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Shop All', item: `${origin}/shop` },
            { '@type': 'ListItem', position: 3, name: product.category, item: `${origin}/shop` },
            { '@type': 'ListItem', position: 4, name: product.name, item: canonicalUrl }
          ]
        }
      ]
    };
  } else if (tab === 'shop') {
    title = 'Shop All Printed & Fancy Abayas | Iqbal Sons Burkas';
    description =
      'Browse Printed Abayas and Fancy Bridal Abayas at Iqbal Sons Burkas. 100% free nationwide Cash on Delivery across 250+ cities in Pakistan.';
    canonicalUrl = `${origin}/shop`;

    const visibleItems = products.filter((p) => !p.hidden).slice(0, 12);
    schema = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title,
      description,
      url: canonicalUrl,
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: visibleItems.length,
        itemListElement: visibleItems.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: p.name,
          url: `${origin}/product/${p.id}`
        }))
      }
    };
  } else if (tab === 'guide') {
    title = 'About Us, Fabric & Size Chart Guide | Iqbal Sons Burkas';
    description =
      'Complete abaya size chart (50–58 inches), fabric guide for Korean Nida, Saudi Zoom Crepe & 100% real studio photoshoot guarantee at Iqbal Sons Burkas.';
    canonicalUrl = `${origin}/guide`;
  } else if (tab === 'reviews') {
    title = 'Verified Customer Reviews (4.9/5) | Iqbal Sons Burkas Pakistan';
    description =
      'Read 180+ verified customer testimonials for Iqbal Sons Burkas across Karachi, Lahore, Islamabad, and Rawalpindi. Rated 4.9/5 for fabric quality & fit.';
    canonicalUrl = `${origin}/reviews`;
  } else if (tab === 'delivery-locations') {
    title = 'Free Abaya Delivery in 250+ Cities Pakistan | Iqbal Sons Burkas';
    description =
      '100% free Cash on Delivery for burkas and abayas across Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, and 250+ Pakistani cities.';
    canonicalUrl = `${origin}/delivery-locations`;
  } else if (tab === 'admin' || tab === 'dashboard') {
    title = 'Admin Portal | Iqbal Sons Burkas';
    canonicalUrl = `${origin}/admin`;
  }

  document.title = title;
  setMetaTag('name', 'title', title);
  setMetaTag('name', 'description', description);
  setMetaTag('name', 'keywords', keywords);
  setMetaTag('property', 'og:type', ogType);
  setMetaTag('property', 'og:title', title);
  setMetaTag('property', 'og:description', description);
  setMetaTag('property', 'og:url', canonicalUrl);
  setMetaTag('property', 'og:image', ogImage);
  setMetaTag('name', 'twitter:title', title);
  setMetaTag('name', 'twitter:description', description);
  setMetaTag('name', 'twitter:image', ogImage);
  setCanonicalLink(canonicalUrl);
  setDynamicJsonLd(schema);

  // Google Analytics 4 (GA4) Virtual Pageview Tracking
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    const gaPath =
      tab === 'home'
        ? '/'
        : tab === 'product' && product
          ? `/product/${product.id}`
          : `/${tab}`;
    window.gtag('event', 'page_view', {
      page_title: title,
      page_location: canonicalUrl,
      page_path: gaPath
    });
  }
}

export function trackGaEcommerce(
  eventName: 'view_item' | 'add_to_cart' | 'begin_checkout' | 'purchase',
  params: Record<string, any>
): void {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', eventName, {
      currency: 'PKR',
      ...params
    });
  }
}
