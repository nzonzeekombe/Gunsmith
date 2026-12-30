import { FormEvent, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Globe,
  Mail,
  MapPin,
  Minus,
  Plus,
  ShieldAlert,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  CartItem,
  FirearmProduct,
  FulfillmentMethod,
  PageRoute,
  PickupOrder,
  PurchaserInfo,
  ShippingDetails,
  ShippingRegion,
} from '../types';
import {
  CHECKOUT_ACKNOWLEDGEMENT_TEXT,
  EUROPEAN_COUNTRIES,
  formatCurrency,
  SHOP_CONFIG,
  US_STATES,
} from '../data/catalog';
import { buildOrderEmailText, buildOrderMailtoUrl } from '../utils/orderEmail';

interface CheckoutDrawerProps {
  open: boolean;
  cartItems: CartItem[];
  products: FirearmProduct[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onCompleteOrder: (order: PickupOrder) => void;
  onNavigate: (route: PageRoute) => void;
  onTrackOrder?: (orderNumber: string) => void;
}

const PICKUP_WINDOWS = [
  'Next business day — Morning (10:00 AM – 1:00 PM)',
  'Next business day — Afternoon (1:00 PM – 5:00 PM)',
  'Within 3 business days — Any open hours',
  'Saturday morning (9:00 AM – 12:30 PM)',
];

const INITIAL_PURCHASER: PurchaserInfo = {
  fullName: '',
  email: '',
  phone: '',
  preferredPickupWindow: PICKUP_WINDOWS[0],
  notes: '',
};

const INITIAL_SHIPPING: ShippingDetails = {
  region: 'USA',
  stateOrCountry: US_STATES[0],
  streetAddress: '',
  city: '',
  postalCode: '',
  fflOrImportRef: '',
};

export function CheckoutDrawer({
  open,
  cartItems,
  products,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCompleteOrder,
  onNavigate,
  onTrackOrder,
}: CheckoutDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmation'>('cart');
  const [fulfillmentMethod, setFulfillmentMethod] = useState<FulfillmentMethod>('SHIPPING');
  const [purchaser, setPurchaser] = useState<PurchaserInfo>(INITIAL_PURCHASER);
  const [shippingDetails, setShippingDetails] = useState<ShippingDetails>(INITIAL_SHIPPING);
  const [complianceChecked, setComplianceChecked] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [lastOrder, setLastOrder] = useState<PickupOrder | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const detailedItems = useMemo(() => {
    return cartItems
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return { ...item, product };
      })
      .filter((entry): entry is { productId: string; quantity: number; product: FirearmProduct } =>
        Boolean(entry)
      );
  }, [cartItems, products]);

  const subtotal = detailedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const shippingFee =
    fulfillmentMethod === 'SHIPPING'
      ? shippingDetails.region === 'USA'
        ? SHOP_CONFIG.shippingRates.USA
        : SHOP_CONFIG.shippingRates.EUROPE
      : 0;
  const estimatedTax = subtotal * SHOP_CONFIG.taxRate;
  const total = subtotal + shippingFee + estimatedTax;

  if (!open) return null;

  const resetAndClose = () => {
    if (step === 'confirmation') {
      setStep('cart');
      setPurchaser(INITIAL_PURCHASER);
      setShippingDetails(INITIAL_SHIPPING);
      setComplianceChecked(false);
      setFormError(null);
      setCopiedSummary(false);
    }
    onClose();
  };

  const handleCopySummary = async (order: PickupOrder) => {
    try {
      await navigator.clipboard.writeText(buildOrderEmailText(order));
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      // Ignore clipboard errors in restricted frames
    }
  };

  const handleRegionChange = (region: ShippingRegion) => {
    setShippingDetails((prev) => ({
      ...prev,
      region,
      stateOrCountry: region === 'USA' ? US_STATES[0] : EUROPEAN_COUNTRIES[0],
    }));
  };

  const hasValidShippingAddress =
    fulfillmentMethod === 'IN_STORE_PICKUP' ||
    (shippingDetails.streetAddress.trim().length >= 3 &&
      shippingDetails.city.trim().length >= 2 &&
      shippingDetails.postalCode.trim().length >= 3);

  const canSubmit =
    complianceChecked &&
    purchaser.fullName.trim().length >= 2 &&
    purchaser.email.trim().includes('@') &&
    purchaser.phone.trim().length >= 7 &&
    hasValidShippingAddress &&
    detailedItems.length > 0;

  const handleSubmitOrder = (event: FormEvent) => {
    event.preventDefault();
    if (!complianceChecked) {
      setFormError(
        'You must check the mandatory compliance acknowledgement before completing payment.'
      );
      return;
    }
    if (!canSubmit) {
      setFormError(
        fulfillmentMethod === 'SHIPPING'
          ? 'Please enter your legal full name, contact info, and complete delivery address.'
          : 'Please enter your legal full name, valid email address, and phone number.'
      );
      return;
    }

    setFormError(null);
    const now = new Date();
    const orderNumber = `BPS-${String(Math.floor(100000 + Math.random() * 899999))}`;
    const order: PickupOrder = {
      orderNumber,
      createdAt: now.toISOString(),
      items: detailedItems.map((entry) => ({
        productId: entry.product.id,
        sku: entry.product.sku,
        name: entry.product.name,
        category: entry.product.category,
        price: entry.product.price,
        quantity: entry.quantity,
      })),
      subtotal,
      shippingFee,
      estimatedTax,
      total,
      purchaser: { ...purchaser },
      shippingDetails: fulfillmentMethod === 'SHIPPING' ? { ...shippingDetails } : undefined,
      complianceAcknowledged: true,
      complianceAcknowledgedAt: now.toISOString(),
      fulfillmentMethod,
      status: fulfillmentMethod === 'SHIPPING' ? 'COMPLIANCE_REVIEW' : 'RECEIVED',
      estimatedDate:
        fulfillmentMethod === 'SHIPPING'
          ? 'Compliance verification in progress'
          : 'Vault pull scheduled at Store #001',
    };

    onCompleteOrder(order);
    setLastOrder(order);
    setStep('confirmation');
  };

  const handlePolicyJump = (route: PageRoute) => {
    onClose();
    onNavigate(route);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141714]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-drawer-title"
    >
      {/* Click outside backdrop */}
      <button
        type="button"
        aria-label="Close cart"
        className="flex-1 cursor-default"
        onClick={resetAndClose}
      />

      <div className="flex h-full w-full max-w-xl flex-col border-l border-[#DEDBD3] bg-[#FFFFFF] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#DEDBD3] px-6 py-4">
          <div>
            <h2
              id="checkout-drawer-title"
              className="font-display text-lg font-bold text-[#181B18]"
            >
              {step === 'cart' && 'Shopping Cart'}
              {step === 'checkout' && 'Checkout — Online Delivery & Pickup'}
              {step === 'confirmation' && 'Order Confirmed'}
            </h2>
            <p className="text-xs text-[#525752]">
              We ship to all states in the USA &amp; Europe · In-store pickup available
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close"
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#DEDBD3] text-[#181B18] transition-colors hover:bg-[#F6F5F1]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {step === 'cart' && (
            <>
              {detailedItems.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="font-display text-base font-semibold text-[#181B18]">
                    Your cart is empty
                  </p>
                  <p className="mt-2 text-sm text-[#525752]">
                    Browse our Handguns, Rifles, and Shotguns for online delivery across all U.S.
                    states and Europe, or in-store pickup.
                  </p>
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="mt-6 rounded-sm bg-[#1F3028] px-5 py-2.5 text-sm font-semibold text-[#F6F5F1] transition-colors hover:bg-[#2A4036]"
                  >
                    Browse Catalog
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Shipping Coverage Notice */}
                  <div className="flex items-start gap-3 rounded-sm border border-[#DEDBD3] bg-[#F6F5F1] p-4 text-xs leading-relaxed">
                    <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#1F3028]" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#181B18]">
                        {SHOP_CONFIG.shippingBanner}
                      </p>
                      <p className="mt-0.5 text-[#525752]">
                        Choose regulated online delivery to any of the 50 U.S. states or Europe at
                        checkout, or select free In-Store Pickup at {SHOP_CONFIG.name}.
                      </p>
                    </div>
                  </div>

                  {/* Itemized List */}
                  <ul className="divide-y divide-[#DEDBD3] border-y border-[#DEDBD3]">
                    {detailedItems.map(({ product, quantity }) => (
                      <li key={product.id} className="flex gap-4 py-4">
                        <img
                          src={product.image}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          className="h-20 w-24 shrink-0 rounded-sm border border-[#DEDBD3] bg-[#EFECE5] object-cover"
                        />
                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="truncate font-display text-sm font-semibold text-[#181B18]">
                                {product.name}
                              </h3>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(product.id)}
                                aria-label={`Remove ${product.name}`}
                                className="text-[#525752] transition-colors hover:text-[#181B18]"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                            <p className="mt-0.5 text-xs text-[#525752]">
                              {product.category} · {product.caliber}
                            </p>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-sm border border-[#DEDBD3]">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(product.id, -1)}
                                aria-label="Decrease quantity"
                                className="flex h-7 w-7 items-center justify-center text-[#181B18] hover:bg-[#F6F5F1]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-8 text-center font-mono text-xs font-medium tabular-nums">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(product.id, 1)}
                                disabled={quantity >= product.inStockCount}
                                aria-label="Increase quantity"
                                className="flex h-7 w-7 items-center justify-center text-[#181B18] hover:bg-[#F6F5F1] disabled:opacity-40"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <p className="font-mono text-sm font-medium text-[#181B18] tabular-nums">
                              {formatCurrency(product.price * quantity)}
                            </p>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="pickup-checkout-form" onSubmit={handleSubmitOrder} className="space-y-6">
              {/* Fulfillment Method Selector */}
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#181B18]">
                  Select Delivery or Pickup Method
                </p>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setFulfillmentMethod('SHIPPING')}
                    className={`flex items-start gap-2.5 rounded-sm border p-3.5 text-left transition-colors ${
                      fulfillmentMethod === 'SHIPPING'
                        ? 'border-[#1F3028] bg-[#F6F5F1]'
                        : 'border-[#DEDBD3] bg-[#FFFFFF] hover:border-[#181B18]'
                    }`}
                  >
                    <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#1F3028]" aria-hidden="true" />
                    <div className="text-xs">
                      <p className="font-semibold text-[#181B18]">Online Delivery</p>
                      <p className="mt-0.5 text-[#525752]">All U.S. States &amp; Europe</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFulfillmentMethod('IN_STORE_PICKUP')}
                    className={`flex items-start gap-2.5 rounded-sm border p-3.5 text-left transition-colors ${
                      fulfillmentMethod === 'IN_STORE_PICKUP'
                        ? 'border-[#1F3028] bg-[#F6F5F1]'
                        : 'border-[#DEDBD3] bg-[#FFFFFF] hover:border-[#181B18]'
                    }`}
                  >
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1F3028]" aria-hidden="true" />
                    <div className="text-xs">
                      <p className="font-semibold text-[#181B18]">In-Store Pickup</p>
                      <p className="mt-0.5 text-[#525752]">$0.00 · {SHOP_CONFIG.name}</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Online Delivery Region & Destination Form */}
              {fulfillmentMethod === 'SHIPPING' && (
                <div className="space-y-4 rounded-sm border border-[#DEDBD3] bg-[#F6F5F1] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-semibold text-[#181B18]">
                      Shipping Destination (USA &amp; Europe)
                    </h3>
                    <span className="font-mono text-xs font-medium text-[#1F3028] tabular-nums">
                      {formatCurrency(shippingFee)}
                    </span>
                  </div>

                  {/* Region Tabs: USA (All 50 States) vs Europe */}
                  <div className="grid grid-cols-2 gap-1 rounded-sm border border-[#DEDBD3] bg-[#EFECE5] p-1">
                    <button
                      type="button"
                      onClick={() => handleRegionChange('USA')}
                      className={`rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors ${
                        shippingDetails.region === 'USA'
                          ? 'bg-[#FFFFFF] text-[#181B18] shadow-sm'
                          : 'text-[#525752] hover:text-[#181B18]'
                      }`}
                    >
                      USA (All 50 States)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRegionChange('EUROPE')}
                      className={`rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors ${
                        shippingDetails.region === 'EUROPE'
                          ? 'bg-[#FFFFFF] text-[#181B18] shadow-sm'
                          : 'text-[#525752] hover:text-[#181B18]'
                      }`}
                    >
                      Europe
                    </button>
                  </div>

                  <div>
                    <label
                      htmlFor="shipping-region-select"
                      className="block text-xs font-medium text-[#181B18]"
                    >
                      {shippingDetails.region === 'USA' ? 'U.S. State *' : 'European Country *'}
                    </label>
                    <select
                      id="shipping-region-select"
                      value={shippingDetails.stateOrCountry}
                      onChange={(e) =>
                        setShippingDetails({ ...shippingDetails, stateOrCountry: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-3 py-2 text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
                    >
                      {(shippingDetails.region === 'USA' ? US_STATES : EUROPEAN_COUNTRIES).map(
                        (place) => (
                          <option key={place} value={place}>
                            {place}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="shipping-street"
                      className="block text-xs font-medium text-[#181B18]"
                    >
                      {shippingDetails.region === 'USA'
                        ? 'Receiving FFL or Street Address *'
                        : 'Delivery / Authorized Importer Street Address *'}
                    </label>
                    <input
                      id="shipping-street"
                      type="text"
                      required
                      value={shippingDetails.streetAddress}
                      onChange={(e) =>
                        setShippingDetails({ ...shippingDetails, streetAddress: e.target.value })
                      }
                      placeholder="123 Main Street"
                      className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-3 py-2 text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="shipping-city"
                        className="block text-xs font-medium text-[#181B18]"
                      >
                        City *
                      </label>
                      <input
                        id="shipping-city"
                        type="text"
                        required
                        value={shippingDetails.city}
                        onChange={(e) =>
                          setShippingDetails({ ...shippingDetails, city: e.target.value })
                        }
                        placeholder="City"
                        className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-3 py-2 text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="shipping-postal"
                        className="block text-xs font-medium text-[#181B18]"
                      >
                        {shippingDetails.region === 'USA' ? 'ZIP Code *' : 'Postal Code *'}
                      </label>
                      <input
                        id="shipping-postal"
                        type="text"
                        required
                        value={shippingDetails.postalCode}
                        onChange={(e) =>
                          setShippingDetails({ ...shippingDetails, postalCode: e.target.value })
                        }
                        placeholder={shippingDetails.region === 'USA' ? '65807' : '10115'}
                        className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-3 py-2 text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="shipping-ffl-ref"
                      className="block text-xs font-medium text-[#181B18]"
                    >
                      {shippingDetails.region === 'USA'
                        ? 'Receiving FFL Dealer Name / License # (if known)'
                        : 'Import Permit / Transfer Agent Reference (if known)'}
                    </label>
                    <input
                      id="shipping-ffl-ref"
                      type="text"
                      value={shippingDetails.fflOrImportRef}
                      onChange={(e) =>
                        setShippingDetails({ ...shippingDetails, fflOrImportRef: e.target.value })
                      }
                      placeholder={
                        shippingDetails.region === 'USA'
                          ? 'Optional — or provide after checkout'
                          : 'Optional — export compliance team will verify'
                      }
                      className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-3 py-2 text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Purchaser Information */}
              <div className="space-y-4">
                <h3 className="font-display text-sm font-semibold text-[#181B18]">
                  Purchaser Details (Must Match Photo ID)
                </h3>

                <div>
                  <label htmlFor="purchaser-name" className="block text-xs font-medium text-[#181B18]">
                    Full Legal Name *
                  </label>
                  <input
                    id="purchaser-name"
                    type="text"
                    required
                    value={purchaser.fullName}
                    onChange={(e) => setPurchaser({ ...purchaser, fullName: e.target.value })}
                    placeholder="First Middle Last"
                    className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-3 py-2 text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="purchaser-email" className="block text-xs font-medium text-[#181B18]">
                      Email Address *
                    </label>
                    <input
                      id="purchaser-email"
                      type="email"
                      required
                      value={purchaser.email}
                      onChange={(e) => setPurchaser({ ...purchaser, email: e.target.value })}
                      placeholder="name@example.com"
                      className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-3 py-2 text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="purchaser-phone" className="block text-xs font-medium text-[#181B18]">
                      Phone Number *
                    </label>
                    <input
                      id="purchaser-phone"
                      type="tel"
                      required
                      value={purchaser.phone}
                      onChange={(e) => setPurchaser({ ...purchaser, phone: e.target.value })}
                      placeholder="(555) 555-0100"
                      className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-3 py-2 text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
                    />
                  </div>
                </div>

                {fulfillmentMethod === 'IN_STORE_PICKUP' && (
                  <div>
                    <label htmlFor="pickup-window" className="block text-xs font-medium text-[#181B18]">
                      Preferred Pickup Window
                    </label>
                    <select
                      id="pickup-window"
                      value={purchaser.preferredPickupWindow}
                      onChange={(e) =>
                        setPurchaser({ ...purchaser, preferredPickupWindow: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-3 py-2 text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
                    >
                      {PICKUP_WINDOWS.map((window) => (
                        <option key={window} value={window}>
                          {window}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Mandatory Pre-Payment Acknowledgement Checkbox */}
              <div className="rounded-sm border border-[#D9C49B] bg-[#FAF5EB] p-4">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#3E290A]">
                  <ShieldAlert className="h-4 w-4 shrink-0 text-[#8A5A1A]" aria-hidden="true" />
                  <span>Required Before Payment</span>
                </div>

                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    id="checkout-compliance-checkbox"
                    type="checkbox"
                    checked={complianceChecked}
                    onChange={(e) => {
                      setComplianceChecked(e.target.checked);
                      if (e.target.checked) setFormError(null);
                    }}
                    className="mt-1 h-4 w-4 shrink-0 rounded-sm border-[#8A5A1A] accent-[#1F3028]"
                  />
                  <span className="text-xs leading-relaxed text-[#5B3E13]">
                    {CHECKOUT_ACKNOWLEDGEMENT_TEXT}
                  </span>
                </label>

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-[#D9C49B]/70 pt-2.5 text-xs font-semibold text-[#3E290A]">
                  <button
                    type="button"
                    onClick={() => handlePolicyJump('pickup-requirements')}
                    className="underline underline-offset-2 hover:opacity-80"
                  >
                    Pickup Requirements
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePolicyJump('denied-delayed-policy')}
                    className="underline underline-offset-2 hover:opacity-80"
                  >
                    Denied/Delayed Policy
                  </button>
                </div>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="rounded-sm border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-900"
                >
                  {formError}
                </p>
              )}

              <p className="text-xs text-[#525752]">
                Submit below to generate your order ID and send your order directly to{' '}
                <strong className="font-medium text-[#181B18]">{SHOP_CONFIG.email}</strong>. No
                online card payment is charged here.
              </p>
            </form>
          )}

          {step === 'confirmation' && lastOrder && (
            <div className="space-y-6">
              <div className="flex items-start gap-3 rounded-sm border border-[#DEDBD3] bg-[#F6F5F1] p-5">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#1F3028]" aria-hidden="true" />
                <div>
                  <p className="font-display text-base font-bold text-[#181B18]">
                    Order {lastOrder.orderNumber} Confirmed
                  </p>
                  <p className="mt-1 text-sm text-[#525752]">
                    {lastOrder.fulfillmentMethod === 'SHIPPING' && lastOrder.shippingDetails ? (
                      <>
                        Scheduled for regulated delivery to{' '}
                        <strong className="font-semibold text-[#181B18]">
                          {lastOrder.shippingDetails.city}, {lastOrder.shippingDetails.stateOrCountry} (
                          {lastOrder.shippingDetails.region})
                        </strong>{' '}
                        for{' '}
                        <strong className="font-semibold text-[#181B18]">
                          {lastOrder.purchaser.fullName}
                        </strong>
                        .
                      </>
                    ) : (
                      <>
                        Reserved for in-store pickup under{' '}
                        <strong className="font-semibold text-[#181B18]">
                          {lastOrder.purchaser.fullName}
                        </strong>
                        .
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="space-y-3 border-b border-[#DEDBD3] pb-5 text-sm">
                <h3 className="font-display text-sm font-semibold text-[#181B18]">Next Steps</h3>
                {lastOrder.fulfillmentMethod === 'SHIPPING' && lastOrder.shippingDetails ? (
                  <ol className="list-decimal space-y-2 pl-5 text-xs leading-relaxed text-[#525752]">
                    <li>
                      Confirmation and dispatch verification have been queued for{' '}
                      {lastOrder.purchaser.email}.
                    </li>
                    <li>
                      Destination: {lastOrder.shippingDetails.streetAddress},{' '}
                      {lastOrder.shippingDetails.city}, {lastOrder.shippingDetails.stateOrCountry}{' '}
                      {lastOrder.shippingDetails.postalCode}.
                    </li>
                    <li>
                      Our compliance team confirms receiving FFL / import permit credentials prior to
                      carrier handoff.
                    </li>
                    <li>
                      Present valid government photo ID and complete final background check upon
                      transfer.
                    </li>
                  </ol>
                ) : (
                  <ol className="list-decimal space-y-2 pl-5 text-xs leading-relaxed text-[#525752]">
                    <li>Wait for your ready-for-pickup email at {lastOrder.purchaser.email}.</li>
                    <li>
                      Visit {SHOP_CONFIG.name} ({SHOP_CONFIG.streetAddress}) during your selected
                      window: {lastOrder.purchaser.preferredPickupWindow}.
                    </li>
                    <li>
                      Bring a valid, unexpired government-issued photo ID matching your order name.
                    </li>
                    <li>Complete ATF Form 4473 and background check at the firearms counter.</li>
                  </ol>
                )}
              </div>

              <div className="space-y-2 text-sm">
                <h3 className="font-display text-sm font-semibold text-[#181B18]">Order Items</h3>
                <ul className="divide-y divide-[#DEDBD3] border-y border-[#DEDBD3]">
                  {lastOrder.items.map((item) => (
                    <li
                      key={item.productId}
                      className="flex items-center justify-between py-2.5 text-xs"
                    >
                      <span className="text-[#181B18]">
                        {item.name} × {item.quantity}
                      </span>
                      <span className="font-mono tabular-nums text-[#181B18]">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="flex items-center justify-between pt-2 text-sm font-semibold text-[#181B18]">
                  <span>Total Authorized</span>
                  <span className="font-mono tabular-nums">{formatCurrency(lastOrder.total)}</span>
                </div>
              </div>

              <div className="space-y-3 rounded-sm border border-[#1F3028]/25 bg-[#F6F5F1] p-4">
                <p className="text-xs font-semibold text-[#181B18]">
                  Complete Your Order via Email
                </p>
                <p className="text-xs leading-relaxed text-[#525752]">
                  Send this itemized order to{' '}
                  <a
                    href={buildOrderMailtoUrl(lastOrder)}
                    className="font-mono font-medium text-[#181B18] underline underline-offset-2"
                  >
                    {SHOP_CONFIG.email}
                  </a>{' '}
                  to confirm availability, payment instructions, and transfer scheduling.
                </p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <a
                    href={buildOrderMailtoUrl(lastOrder)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm bg-[#1F3028] px-4 py-2.5 text-xs font-semibold text-[#F6F5F1] transition-colors hover:bg-[#2A4036]"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Send Order via Email</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopySummary(lastOrder)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-4 py-2.5 text-xs font-semibold text-[#181B18] transition-colors hover:border-[#181B18]"
                  >
                    {copiedSummary ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#1F3028]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy Summary</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                {onTrackOrder && (
                  <button
                    type="button"
                    onClick={() => {
                      const orderNum = lastOrder.orderNumber;
                      resetAndClose();
                      onTrackOrder(orderNum);
                    }}
                    className="w-full rounded-sm border border-[#1F3028] bg-[#FFFFFF] px-5 py-3 text-sm font-semibold text-[#1F3028] transition-colors hover:bg-[#F6F5F1]"
                  >
                    Track This Order ({lastOrder.orderNumber})
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="w-full rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-5 py-3 text-sm font-semibold text-[#181B18] transition-colors hover:border-[#181B18]"
                >
                  Done — Return to Store
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer Totals & Actions */}
        {step !== 'confirmation' && detailedItems.length > 0 && (
          <div className="border-t border-[#DEDBD3] bg-[#F6F5F1] px-6 py-5">
            <dl className="space-y-1.5 text-xs text-[#525752]">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd className="font-mono tabular-nums text-[#181B18]">{formatCurrency(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>
                  {fulfillmentMethod === 'SHIPPING'
                    ? `Insured Delivery (${shippingDetails.region === 'USA' ? 'USA — All 50 States' : 'Europe'})`
                    : 'In-Store Pickup'}
                </dt>
                <dd className="font-mono tabular-nums text-[#181B18]">
                  {formatCurrency(shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>Estimated Tax ({(SHOP_CONFIG.taxRate * 100).toFixed(2)}%)</dt>
                <dd className="font-mono tabular-nums text-[#181B18]">
                  {formatCurrency(estimatedTax)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#DEDBD3] pt-2 text-sm font-semibold text-[#181B18]">
                <dt>Estimated Total</dt>
                <dd className="font-mono tabular-nums">{formatCurrency(total)}</dd>
              </div>
            </dl>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="mt-4 w-full rounded-sm bg-[#1F3028] px-5 py-3 text-sm font-semibold text-[#F6F5F1] transition-colors hover:bg-[#2A4036]"
              >
                Proceed to Checkout
              </button>
            ) : (
              <div className="mt-4 space-y-2">
                <button
                  type="submit"
                  form="pickup-checkout-form"
                  disabled={!complianceChecked}
                  className="w-full rounded-sm bg-[#1F3028] px-5 py-3 text-sm font-semibold text-[#F6F5F1] transition-colors hover:bg-[#2A4036] disabled:cursor-not-allowed disabled:bg-[#A6ABA5]"
                >
                  Complete Order via Email
                </button>
                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => setStep('cart')}
                    className="font-medium text-[#525752] underline-offset-2 hover:text-[#181B18] hover:underline"
                  >
                    Back to Cart
                  </button>
                  {!complianceChecked && (
                    <span className="text-[#8A5A1A]">Check required box above to continue</span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
