import { useEffect } from 'react';
import { FirearmProduct, PageRoute } from '../types';
import { SHOP_CONFIG } from '../data/catalog';

interface SeoHeadProps {
  currentRoute: PageRoute;
  activeProduct: FirearmProduct | null;
  products: FirearmProduct[];
}

const PAGE_SEO: Record<PageRoute, { title: string; description: string; keywords: string[] }> = {
  home: {
    title: 'BOSS PRO SHOP — Wholesale & Retail Firearms Dealer',
    description:
      'Wholesale and retail handguns, rifles, and shotguns at BOSS PRO SHOP — a 5-star USA-based Type 01 FFL dealer with pickup and USA & Europe delivery.',
    keywords: [
      'BOSS PRO SHOP',
      'Boss Pro Shop LLC',
      'wholesale and retail firearms',
      '5-star USA firearms dealer',
      'Store #001 Springfield MO',
      'handguns rifles shotguns',
      'Type 01 FFL',
      'in-store pickup',
      'USA and Europe shipping',
    ],
  },
  'license-help': {
    title: 'Gun License Assistance | BOSS PRO SHOP',
    description:
      'Get step-by-step help with your firearm application, background check, safety course booking, and safe hold until approval at BOSS PRO SHOP.',
    keywords: ['gun license help', 'firearm application checklist', 'safety course booking'],
  },
  'how-it-works': {
    title: 'How Pickup & Shipping Works | BOSS PRO SHOP',
    description:
      'Learn how ordering, FFL or import verification, ATF Form 4473, background checks, and pickup work at BOSS PRO SHOP — Store #001.',
    keywords: ['ATF Form 4473', 'FFL transfer process', 'in-store pickup steps'],
  },
  'pickup-requirements': {
    title: 'Pickup Requirements & ID Rules | BOSS PRO SHOP',
    description:
      'Review accepted government-issued photo IDs, age minimums, matching order name rules, and residency documents before picking up your firearm.',
    keywords: ['firearm pickup requirements', 'accepted photo ID', 'FFL pickup rules'],
  },
  'denied-delayed-policy': {
    title: 'Denied & Delayed Background Check Policy | BOSS PRO SHOP',
    description:
      'Read our policy for delayed or denied NICS background checks, restocking fees, vault holds, and official FBI or state appeal steps.',
    keywords: ['denied background check policy', 'delayed NICS', 'restocking fee'],
  },
  'track-order': {
    title: 'Order Lookup & Status Tracking | BOSS PRO SHOP',
    description:
      'Check your in-store pickup or USA and Europe online delivery order status using your order ID at BOSS PRO SHOP — Store #001.',
    keywords: ['order lookup', 'order status tracking', 'pickup status', 'delivery tracking'],
  },
  contact: {
    title: 'Contact Store #001 Springfield, MO | BOSS PRO SHOP',
    description:
      'Contact BOSS PRO SHOP — Store #001 in Springfield, MO 65807, USA. View counter hours, Type 01 FFL details, and send an inquiry.',
    keywords: ['Springfield MO gun shop', 'Store #001', 'Type 01 FFL Dealer in Firearms'],
  },
};

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMetaTag(attr: 'name' | 'property', key: string) {
  const el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (el) el.remove();
}

function setCanonical(url: string) {
  let el = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', url);
}

export function SeoHead({ currentRoute, activeProduct, products }: SeoHeadProps) {
  useEffect(() => {
    const origin = window.location.origin;
    const baseUrl = `${origin}${window.location.pathname}`;
    const canonicalUrl = activeProduct
      ? `${baseUrl}?product=${encodeURIComponent(activeProduct.id)}`
      : currentRoute === 'home'
        ? baseUrl
        : `${baseUrl}?page=${encodeURIComponent(currentRoute)}`;

    const seoData = activeProduct ? activeProduct.seo : PAGE_SEO[currentRoute];
    const imageUrl = activeProduct
      ? `${origin}${activeProduct.image}`
      : `${origin}${(products.find((p) => p.id === 'rf-walnut-bolt') ?? products[0])?.image ?? ''}`;
    const imageAlt = activeProduct
      ? `${activeProduct.name} — ${activeProduct.caliber}`
      : `${SHOP_CONFIG.storeName} Firearms Inventory`;

    document.title = seoData.title;
    setMetaTag('name', 'description', seoData.description);
    setMetaTag('name', 'keywords', seoData.keywords.join(', '));
    setMetaTag('name', 'robots', 'index, follow');

    setMetaTag('property', 'og:locale', 'en_US');
    setMetaTag('property', 'og:type', activeProduct ? 'product' : 'website');
    setMetaTag('property', 'og:title', seoData.title);
    setMetaTag('property', 'og:description', seoData.description);
    setMetaTag('property', 'og:site_name', SHOP_CONFIG.name);
    setMetaTag('property', 'og:url', canonicalUrl);
    if (imageUrl) {
      setMetaTag('property', 'og:image', imageUrl);
      setMetaTag('property', 'og:image:alt', imageAlt);
      setMetaTag('name', 'twitter:image', imageUrl);
      setMetaTag('name', 'twitter:image:alt', imageAlt);
    }

    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', seoData.title);
    setMetaTag('name', 'twitter:description', seoData.description);

    if (activeProduct) {
      setMetaTag('property', 'product:price:amount', activeProduct.price.toFixed(2));
      setMetaTag('property', 'product:price:currency', 'USD');
      setMetaTag('property', 'product:availability', activeProduct.inStockCount > 0 ? 'in stock' : 'out of stock');
    } else {
      removeMetaTag('property', 'product:price:amount');
      removeMetaTag('property', 'product:price:currency');
      removeMetaTag('property', 'product:availability');
    }

    setCanonical(canonicalUrl);

    const sellerInfo = {
      '@type': 'Organization',
      name: SHOP_CONFIG.legalName,
      alternateName: SHOP_CONFIG.storeName,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Springfield',
        addressRegion: 'MO',
        postalCode: '65807',
        addressCountry: 'US',
      },
    };

    const structuredData = activeProduct
      ? {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: activeProduct.name,
          sku: activeProduct.sku,
          description: activeProduct.seo.description,
          category: activeProduct.category,
          image: `${origin}${activeProduct.image}`,
          url: canonicalUrl,
          brand: {
            '@type': 'Brand',
            name: SHOP_CONFIG.name,
          },
          additionalProperty: activeProduct.specs.map((spec) => ({
            '@type': 'PropertyValue',
            name: spec.label,
            value: spec.value,
          })),
          offers: {
            '@type': 'Offer',
            url: canonicalUrl,
            price: activeProduct.price.toFixed(2),
            priceCurrency: 'USD',
            availability:
              activeProduct.inStockCount > 0
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
            seller: sellerInfo,
          },
        }
      : {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Store',
              name: SHOP_CONFIG.storeName,
              legalName: SHOP_CONFIG.legalName,
              email: SHOP_CONFIG.email,
              url: baseUrl,
              description: seoData.description,
              areaServed: ['United States', 'Europe'],
              openingHoursSpecification: [
                {
                  '@type': 'OpeningHoursSpecification',
                  dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
                  opens: '10:00',
                  closes: '18:30',
                },
                {
                  '@type': 'OpeningHoursSpecification',
                  dayOfWeek: ['Saturday'],
                  opens: '09:00',
                  closes: '17:00',
                },
              ],
              address: sellerInfo.address,
            },
            {
              '@type': 'ItemList',
              name: 'Firearms Inventory',
              numberOfItems: products.length,
              itemListElement: products.map((product, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                item: {
                  '@type': 'Product',
                  name: product.name,
                  sku: product.sku,
                  description: product.seo.description,
                  category: product.category,
                  image: `${origin}${product.image}`,
                  url: `${baseUrl}?product=${encodeURIComponent(product.id)}`,
                  offers: {
                    '@type': 'Offer',
                    price: product.price.toFixed(2),
                    priceCurrency: 'USD',
                    availability:
                      product.inStockCount > 0
                        ? 'https://schema.org/InStock'
                        : 'https://schema.org/OutOfStock',
                    seller: sellerInfo,
                  },
                },
              })),
            },
          ],
        };

    const scriptId = 'dynamic-jsonld-seo';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(structuredData);
  }, [currentRoute, activeProduct, products]);

  return null;
}
