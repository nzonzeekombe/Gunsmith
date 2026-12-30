import { ArrowRight, Check, Globe, Mail, MapPin, Plus, ShoppingCart, Star } from 'lucide-react';
import { FirearmCategory, FirearmProduct, PageRoute } from '../../types';
import { CATEGORIES, formatCurrency, SHOP_CONFIG } from '../../data/catalog';
import { ProductImage } from '../ProductImage';
import { buildProductInquiryMailtoUrl } from '../../utils/orderEmail';

interface HomePageProps {
  products: FirearmProduct[];
  selectedCategory: FirearmCategory | 'All';
  justAddedId: string | null;
  onSelectCategory: (category: FirearmCategory | 'All') => void;
  onViewProduct: (product: FirearmProduct) => void;
  onAddToCart: (product: FirearmProduct) => void;
  onOpenAddProduct: () => void;
  onNavigate: (route: PageRoute) => void;
}

export function HomePage({
  products,
  selectedCategory,
  justAddedId,
  onSelectCategory,
  onViewProduct,
  onAddToCart,
  onOpenAddProduct,
  onNavigate,
}: HomePageProps) {
  const filteredProducts =
    selectedCategory === 'All'
      ? products
      : products.filter((item) => item.category === selectedCategory);

  const featuredHeroProduct =
    products.find((item) => item.id === 'rf-walnut-bolt') ?? products[0];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      {/* Slim Shipping Coverage Bar (<= 40px) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DEDBD3] py-2.5 text-xs text-[#1F3028]">
        <div className="flex items-center gap-2 font-semibold">
          <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{SHOP_CONFIG.shippingBanner}</span>
        </div>
        <span className="text-[#525752]">
          {SHOP_CONFIG.fflType} · {SHOP_CONFIG.fflStatus}
        </span>
      </div>

      {/* Section 1: Storefront Hero */}
      <section className="grid gap-8 border-b border-[#DEDBD3] py-12 lg:grid-cols-12 lg:items-stretch lg:py-16">
        <div className="flex flex-col justify-between gap-8 lg:col-span-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#525752]">
              <span className="inline-flex items-center gap-0.5 text-[#9A6B22]" aria-label="5-star rated">
                {[0, 1, 2, 3, 4].map((idx) => (
                  <Star key={idx} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                ))}
              </span>
              <span aria-hidden="true">·</span>
              <span>5-Star Professional · Wholesale &amp; Retail · USA-Based</span>
            </div>

            <h1 className="mt-4 font-display text-4xl font-bold leading-[1.1] tracking-tight text-[#181B18] sm:text-5xl">
              Wholesale &amp; retail firearms, USA-based.
            </h1>
            <p className="mt-5 max-w-[44ch] text-base leading-relaxed text-[#525752]">
              Shop handguns, rifles, and shotguns from {SHOP_CONFIG.name}. Licensed Type 01 FFL
              dealer offering wholesale and retail sales with insured delivery across all 50 U.S.
              states and Europe, plus in-store pickup.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#catalog"
                className="inline-flex items-center gap-2 rounded-sm bg-[#1F3028] px-5 py-3 text-sm font-semibold text-[#F6F5F1] transition-colors hover:bg-[#2A4036] whitespace-nowrap"
              >
                <span>Browse Inventory</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => onNavigate('track-order')}
                className="rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-5 py-3 text-sm font-semibold text-[#181B18] transition-colors hover:border-[#181B18] whitespace-nowrap"
              >
                Track Order
              </button>
            </div>
          </div>

          <div className="flex items-start gap-2.5 border-t border-[#DEDBD3] pt-5 text-xs leading-relaxed text-[#525752]">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1F3028]" aria-hidden="true" />
            <span>
              {SHOP_CONFIG.storeName} · {SHOP_CONFIG.streetAddress}. Government-issued photo ID and
              ATF Form 4473 background check or valid FFL/import documentation required prior to
              transfer.
            </span>
          </div>
        </div>

        <div className="overflow-hidden rounded-sm border border-[#DEDBD3] bg-[#EFECE5] lg:col-span-7">
          <button
            type="button"
            onClick={() => onViewProduct(featuredHeroProduct)}
            className="group relative block h-full w-full text-left"
          >
            <ProductImage
              src={featuredHeroProduct.image}
              alt={`${featuredHeroProduct.name} studio photograph`}
              title={featuredHeroProduct.name}
              className="h-full transition-transform duration-300 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-5 text-[#F6F5F1]">
              <p className="text-xs text-[#E5E2DC]">
                Featured · {featuredHeroProduct.category} · {featuredHeroProduct.caliber}
              </p>
              <div className="mt-1 flex items-baseline justify-between gap-4">
                <p className="font-display text-lg font-semibold">{featuredHeroProduct.name}</p>
                <p className="font-mono text-sm tabular-nums">
                  {formatCurrency(featuredHeroProduct.price)}
                </p>
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Section 2: USA-Based 5-Star Standards Strip */}
      <section className="grid gap-6 border-b border-[#DEDBD3] py-8 md:grid-cols-3">
        <div>
          <p className="font-display text-sm font-semibold text-[#181B18]">
            01. Wholesale &amp; Retail Sales
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#525752]">
            Individual retail purchases and wholesale/dealer inquiries welcome via{' '}
            <a
              href={`mailto:${SHOP_CONFIG.email}?subject=${encodeURIComponent('Wholesale Inquiry — BOSS PRO SHOP')}`}
              className="font-medium text-[#181B18] underline underline-offset-2"
            >
              {SHOP_CONFIG.email}
            </a>
            .
          </p>
        </div>
        <div>
          <p className="font-display text-sm font-semibold text-[#181B18]">
            02. 5-Star Guided Compliance
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#525752]">
            Step-by-step help with applications, safety courses, ATF Form 4473, and background
            checks.{' '}
            <button
              type="button"
              onClick={() => onNavigate('license-help')}
              className="font-medium text-[#181B18] underline underline-offset-2"
            >
              License Help
            </button>
            .
          </p>
        </div>
        <div>
          <p className="font-display text-sm font-semibold text-[#181B18]">
            03. All 50 U.S. States &amp; Europe
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#525752]">
            Compliant FFL-to-FFL delivery, licensed export handling, and $0.00 in-store pickup.{' '}
            <button
              type="button"
              onClick={() => onNavigate('denied-delayed-policy')}
              className="font-medium text-[#181B18] underline underline-offset-2"
            >
              Read policy
            </button>
            .
          </p>
        </div>
      </section>

      {/* Section 3: Filterable Catalog (Handguns, Rifles, Shotguns) */}
      <section id="catalog" className="scroll-mt-20 py-14">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#181B18] sm:text-3xl">
              Firearms Inventory
            </h2>
            <p className="mt-1 text-sm text-[#525752]">
              Add directly to your cart or open any firearm to view full specifications and the
              Product Page Notice.
            </p>
          </div>

          {/* Interactive Category Segmented Filter + Add Product trigger */}
          <div className="flex flex-wrap items-center gap-3 self-start">
            <div
              role="tablist"
              aria-label="Filter firearms by category"
              className="inline-flex items-center gap-1 rounded-sm border border-[#DEDBD3] bg-[#EFECE5] p-1"
            >
              {(['All', ...CATEGORIES] as const).map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => onSelectCategory(cat)}
                    className={`rounded-sm px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[#FFFFFF] text-[#181B18] shadow-sm'
                        : 'text-[#525752] hover:text-[#181B18]'
                    }`}
                  >
                    {cat === 'All' ? 'All Firearms' : cat}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onOpenAddProduct}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#181B18] transition-colors hover:border-[#181B18] whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Product</span>
            </button>
          </div>
        </div>

        {/* Uniform 3-Column Product Grid */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => {
            const isJustAdded = justAddedId === product.id;
            return (
              <article
                key={product.id}
                className="group flex flex-col overflow-hidden rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => onViewProduct(product)}
                  className="text-left"
                >
                  <div className="overflow-hidden border-b border-[#DEDBD3] bg-[#EFECE5]">
                    <ProductImage
                      src={product.image}
                      alt={`${product.name} — ${product.caliber}`}
                      title={product.name}
                      className="transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                </button>

                <div className="flex flex-1 flex-col p-5">
                  <button
                    type="button"
                    onClick={() => onViewProduct(product)}
                    className="text-left"
                  >
                    <p className="text-xs text-[#525752]">
                      {product.category} · {product.caliber}
                    </p>
                    <h3 className="mt-1.5 font-display text-base font-semibold text-[#181B18] group-hover:underline">
                      {product.name}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#525752]">
                      {product.summary}
                    </p>
                  </button>

                  <div className="mt-auto pt-4">
                    <div className="flex items-baseline justify-between border-t border-[#DEDBD3] pt-4">
                      <span className="font-mono text-sm font-semibold text-[#181B18] tabular-nums">
                        {formatCurrency(product.price)}
                      </span>
                      <span className="text-xs text-[#525752]">USA · Europe · Pickup</span>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onAddToCart(product)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-sm bg-[#1F3028] px-3 py-2 text-xs font-semibold text-[#F6F5F1] transition-colors hover:bg-[#2A4036] whitespace-nowrap"
                      >
                        {isJustAdded ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Added to Cart</span>
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Add to Cart</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onViewProduct(product)}
                        className="rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#181B18] transition-colors hover:border-[#181B18] whitespace-nowrap"
                      >
                        Details
                      </button>
                    </div>

                    <a
                      href={buildProductInquiryMailtoUrl(product)}
                      className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-sm border border-[#1F3028]/40 bg-[#F6F5F1] px-3 py-2 text-xs font-semibold text-[#1F3028] transition-colors hover:border-[#1F3028] hover:bg-[#EFECE5]"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Email to Order</span>
                    </a>
                    <p className="mt-1.5 truncate text-center font-mono text-[11px] text-[#525752]">
                      <a
                        href={buildProductInquiryMailtoUrl(product)}
                        className="underline-offset-2 transition-colors hover:text-[#181B18] hover:underline"
                      >
                        {SHOP_CONFIG.email}
                      </a>
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
