import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Globe,
  MapPin,
  Package,
  Search,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { OrderStatus, OrderTimelineEvent, PageRoute, PickupOrder } from '../../types';
import { formatCurrency, SAMPLE_ORDERS, SHOP_CONFIG } from '../../data/catalog';

interface OrderTrackingPageProps {
  storedOrders: PickupOrder[];
  initialOrderId?: string | null;
  onClearInitialOrderId?: () => void;
  onNavigate: (route: PageRoute) => void;
}

const STATUS_META: Record<
  OrderStatus,
  { label: string; summary: string; borderClass: string; bgClass: string; textClass: string }
> = {
  RECEIVED: {
    label: 'Order Received',
    summary: 'Your order is logged and awaiting vault pull and compliance verification.',
    borderClass: 'border-[#DEDBD3]',
    bgClass: 'bg-[#F6F5F1]',
    textClass: 'text-[#181B18]',
  },
  COMPLIANCE_REVIEW: {
    label: 'Compliance & Documentation Review',
    summary:
      'Our licensing team is verifying FFL / import permit documentation before dispatch or pickup release.',
    borderClass: 'border-[#D9C49B]',
    bgClass: 'bg-[#FAF5EB]',
    textClass: 'text-[#5B3E13]',
  },
  READY_FOR_PICKUP: {
    label: 'Ready for In-Store Pickup',
    summary: `Your serialized firearm is secured at ${SHOP_CONFIG.storeName}. Bring valid photo ID to complete Form 4473.`,
    borderClass: 'border-[#1F3028]',
    bgClass: 'bg-[#EFECE5]',
    textClass: 'text-[#1F3028]',
  },
  IN_TRANSIT: {
    label: 'In Transit to Transfer Agent',
    summary: 'Insured shipment has departed our Springfield, MO facility for final compliance transfer.',
    borderClass: 'border-[#1F3028]',
    bgClass: 'bg-[#EFECE5]',
    textClass: 'text-[#1F3028]',
  },
  COMPLETED: {
    label: 'Transfer Completed',
    summary: 'All required verification and background check steps are complete.',
    borderClass: 'border-[#1F3028]',
    bgClass: 'bg-[#EFECE5]',
    textClass: 'text-[#1F3028]',
  },
  DELAYED: {
    label: 'Delayed — Additional Review',
    summary: 'Transfer is paused pending agency background check resolution.',
    borderClass: 'border-[#D9C49B]',
    bgClass: 'bg-[#FAF5EB]',
    textClass: 'text-[#5B3E13]',
  },
};

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function buildFallbackTimeline(order: PickupOrder): OrderTimelineEvent[] {
  if (order.timeline && order.timeline.length > 0) {
    return order.timeline;
  }

  const placedAt = formatDateTime(order.createdAt);

  if (order.fulfillmentMethod === 'SHIPPING') {
    const dest = order.shippingDetails
      ? `${order.shippingDetails.city}, ${order.shippingDetails.stateOrCountry}`
      : 'designated destination';
    const isEurope = order.shippingDetails?.region === 'EUROPE';
    return [
      {
        title: 'Order Placed & Compliance Acknowledged',
        description: 'Order recorded with mandatory 21+ pre-payment acknowledgement.',
        timestamp: placedAt,
        completed: true,
        current: false,
      },
      {
        title: isEurope
          ? 'Export & Import Permit Verification'
          : 'Receiving FFL Verification',
        description: isEurope
          ? `Pending verification of import documentation and transfer agent for ${dest}.`
          : `Pending Type 01/receiving FFL confirmation for ${dest}.`,
        timestamp: 'In progress',
        completed: false,
        current: true,
      },
      {
        title: 'Insured Carrier Dispatch',
        description: `Leaves ${SHOP_CONFIG.storeName} (Springfield, MO) once compliance review clears.`,
        timestamp: 'Pending',
        completed: false,
      },
      {
        title: 'Final Transfer & Background Check',
        description: 'Present unexpired photo ID at your receiving FFL or licensed transfer agent.',
        timestamp: 'Pending',
        completed: false,
      },
    ];
  }

  return [
    {
      title: 'Reservation Placed & Compliance Acknowledged',
      description: 'In-store pickup reservation logged with mandatory 21+ acknowledgement.',
      timestamp: placedAt,
      completed: true,
      current: false,
    },
    {
      title: 'Vault Pull & Inspection',
      description: `Preparing your firearm at ${SHOP_CONFIG.storeName} for scheduled pickup.`,
      timestamp: 'In progress',
      completed: false,
      current: true,
    },
    {
      title: 'Ready for In-Store Pickup',
      description: `Visit ${SHOP_CONFIG.streetAddress} with valid government-issued photo ID.`,
      timestamp: 'Pending',
      completed: false,
    },
    {
      title: 'ATF Form 4473 & Background Check',
      description: 'Transfer completed at counter upon NICS approval.',
      timestamp: 'Pending',
      completed: false,
    },
  ];
}

export function OrderTrackingPage({
  storedOrders,
  initialOrderId,
  onClearInitialOrderId,
  onNavigate,
}: OrderTrackingPageProps) {
  const [query, setQuery] = useState(initialOrderId ?? '');
  const [searchedId, setSearchedId] = useState<string | null>(
    initialOrderId ? initialOrderId.trim().toUpperCase() : null
  );

  const allOrders = useMemo(() => {
    const map = new Map<string, PickupOrder>();
    for (const order of storedOrders) {
      map.set(order.orderNumber.toUpperCase(), order);
    }
    for (const sample of SAMPLE_ORDERS) {
      if (!map.has(sample.orderNumber.toUpperCase())) {
        map.set(sample.orderNumber.toUpperCase(), sample);
      }
    }
    return map;
  }, [storedOrders]);

  useEffect(() => {
    if (initialOrderId) {
      setQuery(initialOrderId);
      setSearchedId(initialOrderId.trim().toUpperCase());
      onClearInitialOrderId?.();
    }
  }, [initialOrderId, onClearInitialOrderId]);

  const matchedOrder = searchedId ? allOrders.get(searchedId) ?? null : null;

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    const normalized = query.trim().toUpperCase();
    if (!normalized) {
      setSearchedId(null);
      return;
    }
    setSearchedId(normalized);
  };

  const handleQuickLookup = (orderId: string) => {
    setQuery(orderId);
    setSearchedId(orderId.toUpperCase());
  };

  const statusKey: OrderStatus = matchedOrder?.status ?? 'COMPLIANCE_REVIEW';
  const statusInfo = STATUS_META[statusKey];
  const timeline = matchedOrder ? buildFallbackTimeline(matchedOrder) : [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="border-b border-[#DEDBD3] pb-8">
        <p className="text-xs font-medium text-[#525752]">
          {SHOP_CONFIG.storeName} · Order Lookup &amp; Status
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#181B18] sm:text-4xl">
          Track Your Order
        </h1>
        <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[#525752]">
          Enter your order ID from your confirmation screen to check in-store pickup readiness or
          online delivery progress across the USA and Europe.
        </p>
      </div>

      {/* Lookup Form */}
      <form
        onSubmit={handleSearch}
        className="mt-8 rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] p-6"
      >
        <label htmlFor="order-id-input" className="block text-xs font-semibold text-[#181B18]">
          Order ID
        </label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525752]"
              aria-hidden="true"
            />
            <input
              id="order-id-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. BPS-482105"
              autoComplete="off"
              className="w-full rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] py-2.5 pl-9 pr-3 font-mono text-sm uppercase text-[#181B18] placeholder:normal-case placeholder:text-[#8A8E88] focus:border-[#1F3028] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-sm bg-[#1F3028] px-6 py-2.5 text-sm font-semibold text-[#F6F5F1] transition-colors hover:bg-[#2A4036] whitespace-nowrap shrink-0"
          >
            Check Status
          </button>
        </div>

        {/* Recent Browser Orders + Sample Preview IDs */}
        <div className="mt-5 space-y-3 border-t border-[#DEDBD3] pt-4 text-xs">
          {storedOrders.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="font-semibold text-[#181B18]">Your recent orders:</span>
              {storedOrders.slice(0, 4).map((order) => (
                <button
                  key={order.orderNumber}
                  type="button"
                  onClick={() => handleQuickLookup(order.orderNumber)}
                  className="font-mono font-medium text-[#1F3028] underline underline-offset-2 transition-opacity hover:opacity-75"
                >
                  {order.orderNumber}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[#525752]">
            <span>Sample tracking IDs:</span>
            {SAMPLE_ORDERS.map((sample) => (
              <button
                key={sample.orderNumber}
                type="button"
                onClick={() => handleQuickLookup(sample.orderNumber)}
                className="inline-flex items-center gap-1.5 font-mono text-[#181B18] underline underline-offset-2 transition-opacity hover:opacity-75"
              >
                <span>{sample.orderNumber}</span>
                <span className="font-sans text-[#525752]">
                  (
                  {sample.fulfillmentMethod === 'IN_STORE_PICKUP'
                    ? 'Pickup'
                    : sample.shippingDetails?.region === 'EUROPE'
                      ? 'Europe'
                      : 'USA'}
                  )
                </span>
              </button>
            ))}
          </div>
        </div>
      </form>

      {/* Not Found State */}
      {searchedId && !matchedOrder && (
        <section
          role="alert"
          className="mt-8 rounded-sm border border-[#D9C49B] bg-[#FAF5EB] p-6 text-[#5B3E13]"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#8A5A1A]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-base font-semibold text-[#3E290A]">
                No order found for &ldquo;{searchedId}&rdquo;
              </h2>
              <p className="mt-1 text-sm leading-relaxed">
                Double-check the order number from your checkout confirmation screen (format:{' '}
                <span className="font-mono">BPS-XXXXXX</span>). Orders placed in this browser are
                stored locally; you can also preview any of the sample tracking IDs above.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="mt-4 text-xs font-semibold text-[#3E290A] underline underline-offset-2 hover:opacity-80"
              >
                Contact Store #001 for lookup assistance
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Matched Order Result */}
      {matchedOrder && (
        <div className="mt-8 space-y-6">
          {/* Status Summary Banner */}
          <section
            className={`rounded-sm border p-6 ${statusInfo.borderClass} ${statusInfo.bgClass}`}
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <p className="text-xs font-medium text-[#525752]">
                  Order <span className="font-mono font-semibold text-[#181B18]">{matchedOrder.orderNumber}</span>
                  <span aria-hidden="true"> · </span>
                  <span>
                    {matchedOrder.fulfillmentMethod === 'IN_STORE_PICKUP'
                      ? 'In-Store Pickup'
                      : `Online Delivery (${matchedOrder.shippingDetails?.region === 'EUROPE' ? 'Europe' : 'USA'})`}
                  </span>
                  {matchedOrder.isSample && (
                    <>
                      <span aria-hidden="true"> · </span>
                      <span>Sample Record</span>
                    </>
                  )}
                </p>
                <h2 className={`mt-2 flex items-center gap-2 font-display text-2xl font-bold ${statusInfo.textClass}`}>
                  {statusKey === 'READY_FOR_PICKUP' || statusKey === 'COMPLETED' ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                  ) : statusKey === 'IN_TRANSIT' ? (
                    <Truck className="h-5 w-5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Clock className="h-5 w-5 shrink-0" aria-hidden="true" />
                  )}
                  <span>{statusInfo.label}</span>
                </h2>
                <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-[#525752]">
                  {statusInfo.summary}
                </p>
              </div>

              <div className="text-xs text-[#525752] sm:text-right">
                <p className="font-medium text-[#181B18]">
                  {matchedOrder.estimatedDate ?? 'Status active'}
                </p>
                <p className="mt-1 font-mono tabular-nums">
                  Placed {formatDateTime(matchedOrder.createdAt)}
                </p>
              </div>
            </div>

            {matchedOrder.trackingCode && (
              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#DEDBD3] pt-4 text-xs text-[#525752]">
                <span>
                  Carrier:{' '}
                  <strong className="font-medium text-[#181B18]">
                    {matchedOrder.carrierName ?? 'Licensed Insured Carrier'}
                  </strong>
                </span>
                <span>
                  Reference:{' '}
                  <strong className="font-mono font-medium text-[#181B18]">
                    {matchedOrder.trackingCode}
                  </strong>
                </span>
              </div>
            )}
          </section>

          {/* Status Timeline + Fulfillment Details Grid */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left: Progress Timeline */}
            <section className="rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] p-6 lg:col-span-7">
              <h3 className="font-display text-base font-semibold text-[#181B18]">
                Order Progress
              </h3>
              <ol className="mt-5 space-y-6">
                {timeline.map((event, index) => {
                  const isLast = index === timeline.length - 1;
                  return (
                    <li key={event.title} className="relative flex gap-4">
                      {!isLast && (
                        <span
                          aria-hidden="true"
                          className={`absolute left-[11px] top-6 h-[calc(100%+0.5rem)] w-px ${
                            event.completed ? 'bg-[#1F3028]' : 'bg-[#DEDBD3]'
                          }`}
                        />
                      )}
                      <div className="relative z-10 mt-0.5 shrink-0">
                        {event.completed ? (
                          <CheckCircle2
                            className="h-6 w-6 bg-[#FFFFFF] text-[#1F3028]"
                            aria-hidden="true"
                          />
                        ) : event.current ? (
                          <Clock
                            className="h-6 w-6 bg-[#FFFFFF] text-[#8A5A1A]"
                            aria-hidden="true"
                          />
                        ) : (
                          <div className="flex h-6 w-6 items-center justify-center rounded-full border border-[#DEDBD3] bg-[#FFFFFF]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#DEDBD3]" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h4 className="font-display text-sm font-semibold text-[#181B18]">
                            {event.title}
                          </h4>
                          <span className="font-mono text-xs text-[#525752] tabular-nums">
                            {event.timestamp}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#525752]">
                          {event.description}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>

            {/* Right: Destination / Pickup & Purchaser Summary */}
            <section className="space-y-6 lg:col-span-5">
              <div className="rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] p-6">
                <div className="flex items-center gap-2">
                  {matchedOrder.fulfillmentMethod === 'IN_STORE_PICKUP' ? (
                    <MapPin className="h-4 w-4 text-[#1F3028]" aria-hidden="true" />
                  ) : (
                    <Globe className="h-4 w-4 text-[#1F3028]" aria-hidden="true" />
                  )}
                  <h3 className="font-display text-base font-semibold text-[#181B18]">
                    {matchedOrder.fulfillmentMethod === 'IN_STORE_PICKUP'
                      ? 'Pickup Location'
                      : 'Delivery Destination'}
                  </h3>
                </div>

                <div className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#525752]">
                  <p className="font-semibold text-[#181B18]">{matchedOrder.purchaser.fullName}</p>
                  {matchedOrder.fulfillmentMethod === 'IN_STORE_PICKUP' ? (
                    <>
                      <p>{SHOP_CONFIG.storeName}</p>
                      <p>{SHOP_CONFIG.streetAddress}</p>
                      {matchedOrder.purchaser.preferredPickupWindow && (
                        <p className="pt-1 text-[#181B18]">
                          Window: {matchedOrder.purchaser.preferredPickupWindow}
                        </p>
                      )}
                    </>
                  ) : matchedOrder.shippingDetails ? (
                    <>
                      <p>{matchedOrder.shippingDetails.streetAddress}</p>
                      <p>
                        {matchedOrder.shippingDetails.city},{' '}
                        {matchedOrder.shippingDetails.stateOrCountry}{' '}
                        {matchedOrder.shippingDetails.postalCode}
                      </p>
                      <p className="font-medium text-[#181B18]">
                        Region: {matchedOrder.shippingDetails.region}
                      </p>
                      {matchedOrder.shippingDetails.fflOrImportRef && (
                        <p className="pt-1 font-mono text-[#181B18]">
                          Ref: {matchedOrder.shippingDetails.fflOrImportRef}
                        </p>
                      )}
                    </>
                  ) : null}
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-[#DEDBD3] pt-3 text-xs text-[#525752]">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#1F3028]" aria-hidden="true" />
                  <span>
                    {matchedOrder.complianceAcknowledged
                      ? 'Compliance acknowledgement on file'
                      : 'Compliance review pending'}
                  </span>
                </div>
              </div>

              <div className="rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] p-6">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-[#1F3028]" aria-hidden="true" />
                  <h3 className="font-display text-base font-semibold text-[#181B18]">
                    Order Summary
                  </h3>
                </div>
                <ul className="mt-3 divide-y divide-[#DEDBD3] border-y border-[#DEDBD3] text-xs">
                  {matchedOrder.items.map((item) => (
                    <li
                      key={`${item.productId}-${item.sku}`}
                      className="flex items-baseline justify-between gap-3 py-2.5"
                    >
                      <div>
                        <p className="font-medium text-[#181B18]">
                          {item.name} × {item.quantity}
                        </p>
                        <p className="font-mono text-[#525752]">
                          {item.category} · {item.sku}
                        </p>
                      </div>
                      <span className="font-mono text-[#181B18] tabular-nums">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <dl className="mt-3 space-y-1 text-xs text-[#525752]">
                  <div className="flex justify-between">
                    <dt>Subtotal</dt>
                    <dd className="font-mono text-[#181B18] tabular-nums">
                      {formatCurrency(matchedOrder.subtotal)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Shipping / Pickup</dt>
                    <dd className="font-mono text-[#181B18] tabular-nums">
                      {formatCurrency(matchedOrder.shippingFee)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Estimated Tax</dt>
                    <dd className="font-mono text-[#181B18] tabular-nums">
                      {formatCurrency(matchedOrder.estimatedTax)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-[#DEDBD3] pt-2 text-sm font-semibold text-[#181B18]">
                    <dt>Total</dt>
                    <dd className="font-mono tabular-nums">
                      {formatCurrency(matchedOrder.total)}
                    </dd>
                  </div>
                </dl>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* Helpful Policy Links */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] p-6">
        <p className="text-sm text-[#525752]">
          Need to review identification rules or background check delay timelines?
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('pickup-requirements')}
            className="rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#181B18] transition-colors hover:border-[#181B18] whitespace-nowrap"
          >
            Pickup Requirements
          </button>
          <button
            type="button"
            onClick={() => onNavigate('denied-delayed-policy')}
            className="rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#181B18] transition-colors hover:border-[#181B18] whitespace-nowrap"
          >
            Denied/Delayed Policy
          </button>
        </div>
      </div>
    </div>
  );
}
