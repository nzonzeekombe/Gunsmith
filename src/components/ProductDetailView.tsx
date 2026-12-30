import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Globe, Mail, MapPin, ShieldCheck, ShoppingCart } from 'lucide-react';
import { FirearmProduct, PageRoute } from '../types';
import { formatCurrency, SHOP_CONFIG } from '../data/catalog';
import { ProductImage } from './ProductImage';
import { ProductNotice } from './ProductNotice';
import { buildProductInquiryMailtoUrl } from '../utils/orderEmail';

interface ProductDetailViewProps {
  product: FirearmProduct;
  onBack: () => void;
  onAddToCart: (product: FirearmProduct) => void;
  onNavigate: (route: PageRoute) => void;
  justAdded: boolean;
}

export function ProductDetailView({
  product,
  onBack,
  onAddToCart,
  onNavigate,
  justAdded,
}: ProductDetailViewProps) {
  const images =
    product.gallery && product.gallery.length > 0 ? product.gallery : [product.image];
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    setSelectedIndex(0);
  }, [product.id]);

  const activeImage = images[selectedIndex] ?? product.image;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb return */}
      <div className="mb-8 flex flex-wrap items-center gap-3 text-xs text-[#525752]">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 font-medium text-[#181B18] transition-opacity hover:opacity-75"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Catalog
        </button>
        <span aria-hidden="true">/</span>
        <span>{product.category}</span>
        <span aria-hidden="true">/</span>
        <span className="font-mono">{product.sku}</span>
      </div>

      {/* Main 2-column PDP split */}
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left column: Image Gallery + Specs */}
        <div className="space-y-8 lg:col-span-7">
          <div className="space-y-3">
            <div className="overflow-hidden rounded-sm border border-[#DEDBD3] bg-[#EFECE5]">
              <ProductImage
                src={activeImage}
                alt={`${product.name} — view ${selectedIndex + 1} of ${images.length}`}
                title={product.name}
              />
            </div>

            {images.length > 1 && (
              <div
                className="grid grid-cols-5 gap-2.5"
                role="tablist"
                aria-label="Product photo gallery"
              >
                {images.map((src, idx) => {
                  const isActive = idx === selectedIndex;
                  return (
                    <button
                      key={`${product.id}-img-${idx}`}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      aria-label={`View photo ${idx + 1}`}
                      onClick={() => setSelectedIndex(idx)}
                      className={`overflow-hidden rounded-sm border transition-all ${
                        isActive
                          ? 'border-[#1F3028] ring-1 ring-[#1F3028]'
                          : 'border-[#DEDBD3] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={src}
                        alt={`${product.name} thumbnail ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#181B18]">Overview</h2>
              <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-[#525752]">
                {product.description}
              </p>
            </div>

            <div className="border-t border-[#DEDBD3] pt-6">
              <h2 className="font-display text-lg font-semibold text-[#181B18]">Specifications</h2>
              <dl className="mt-4 divide-y divide-[#DEDBD3] border-y border-[#DEDBD3] text-sm">
                {product.specs.map((spec) => (
                  <div key={spec.label} className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-[#525752]">{spec.label}</dt>
                    <dd className="text-right font-mono text-xs font-medium text-[#181B18] tabular-nums">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="pt-2">
              <h2 className="font-display text-lg font-semibold text-[#181B18]">
                Included with Transfer
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-[#525752]">
                {product.includedItems.map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 shrink-0 text-[#1F3028]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right column: Contiguous Purchase Module + Mandatory Product Page Notice */}
        <div className="space-y-6 lg:sticky lg:top-24 lg:col-span-5">
          <div className="rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] p-6 sm:p-7">
            <div className="flex items-center gap-2 text-xs text-[#525752]">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.caliber}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.inStockCount} in stock</span>
            </div>

            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#181B18] sm:text-3xl">
              {product.name}
            </h1>

            <p className="mt-3 font-mono text-2xl font-medium text-[#181B18] tabular-nums">
              {formatCurrency(product.price)}
            </p>

            <p className="mt-3 text-sm leading-relaxed text-[#525752]">{product.summary}</p>

            {/* Fulfillment Options Box (Shipping to USA & Europe + In-Store Pickup) */}
            <div className="mt-6 space-y-3 rounded-sm border border-[#DEDBD3] bg-[#F6F5F1] p-4">
              <div className="flex items-start gap-3">
                <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#1F3028]" aria-hidden="true" />
                <div className="text-xs leading-relaxed">
                  <p className="font-semibold text-[#181B18]">{SHOP_CONFIG.shippingBanner}</p>
                  <p className="mt-0.5 text-[#525752]">
                    All 50 U.S. states (via licensed FFL transfer) and European destinations (with
                    valid import permits).
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-[#DEDBD3] pt-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1F3028]" aria-hidden="true" />
                <div className="text-xs leading-relaxed">
                  <p className="font-semibold text-[#181B18]">
                    In-Store Pickup — {SHOP_CONFIG.name}
                  </p>
                  <p className="mt-0.5 text-[#525752]">
                    {SHOP_CONFIG.streetAddress} · {product.pickupReadyText}
                  </p>
                </div>
              </div>
            </div>

            {/* Primary Add to Cart Button */}
            <button
              type="button"
              onClick={() => onAddToCart(product)}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-sm bg-[#1F3028] px-5 py-3.5 text-sm font-semibold text-[#F6F5F1] transition-colors hover:bg-[#2A4036]"
            >
              {justAdded ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Added to Cart</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                  <span>Add to Cart</span>
                </>
              )}
            </button>

            {/* Direct Email Order Link */}
            <a
              href={buildProductInquiryMailtoUrl(product)}
              className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-sm border border-[#1F3028]/40 bg-[#F6F5F1] px-5 py-3 text-sm font-semibold text-[#1F3028] transition-colors hover:border-[#1F3028] hover:bg-[#EFECE5]"
            >
              <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Email to Order</span>
            </a>
            <p className="mt-2 text-center font-mono text-xs text-[#525752]">
              Wholesale &amp; retail orders:{' '}
              <a
                href={buildProductInquiryMailtoUrl(product)}
                className="underline-offset-2 transition-colors hover:text-[#181B18] hover:underline"
              >
                {SHOP_CONFIG.email}
              </a>
            </p>

            <div className="mt-4 flex items-center gap-2 text-xs text-[#525752]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#1F3028]" aria-hidden="true" />
              <span>Valid photo ID &amp; background check / FFL verification required</span>
            </div>
          </div>

          {/* Mandatory Product Page Notice shown on EVERY firearm page */}
          <ProductNotice onNavigate={onNavigate} />
        </div>
      </div>
    </div>
  );
}
