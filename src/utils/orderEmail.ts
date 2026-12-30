import { FirearmProduct, PickupOrder } from '../types';
import { formatCurrency, SHOP_CONFIG } from '../data/catalog';

export function buildOrderEmailText(order: PickupOrder): string {
  const lines: string[] = [
    `${SHOP_CONFIG.name} — Order Request`,
    `Order ID: ${order.orderNumber}`,
    `Date: ${new Date(order.createdAt).toLocaleString('en-US')}`,
    '',
    'ITEMS:',
    ...order.items.map(
      (item) =>
        `- ${item.name} (SKU: ${item.sku}) x ${item.quantity} — ${formatCurrency(
          item.price * item.quantity
        )}`
    ),
    '',
    `Subtotal: ${formatCurrency(order.subtotal)}`,
    `Shipping: ${formatCurrency(order.shippingFee)}`,
    `Estimated Tax: ${formatCurrency(order.estimatedTax)}`,
    `Estimated Total: ${formatCurrency(order.total)}`,
    '',
    'FULFILLMENT:',
  ];

  if (order.fulfillmentMethod === 'SHIPPING' && order.shippingDetails) {
    lines.push(
      `Method: Insured Online Delivery (${order.shippingDetails.region})`,
      `Destination: ${order.shippingDetails.streetAddress}, ${order.shippingDetails.city}, ${order.shippingDetails.stateOrCountry} ${order.shippingDetails.postalCode}`
    );
    if (order.shippingDetails.fflOrImportRef) {
      lines.push(`FFL / Import Reference: ${order.shippingDetails.fflOrImportRef}`);
    }
  } else {
    lines.push(
      `Method: In-Store Pickup (${SHOP_CONFIG.storeName})`,
      `Preferred Window: ${order.purchaser.preferredPickupWindow}`
    );
  }

  lines.push(
    '',
    'CUSTOMER DETAILS:',
    `Full Legal Name: ${order.purchaser.fullName}`,
    `Email: ${order.purchaser.email}`,
    `Phone: ${order.purchaser.phone}`,
    '',
    `Compliance Acknowledged: Yes (${order.complianceAcknowledgedAt})`
  );

  return lines.join('\n');
}

export function buildOrderMailtoUrl(order: PickupOrder): string {
  const subject = `Order ${order.orderNumber} — ${order.purchaser.fullName} (${SHOP_CONFIG.name})`;
  const body = buildOrderEmailText(order);
  return `mailto:${SHOP_CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildProductInquiryMailtoUrl(product: FirearmProduct): string {
  const subject = `Order Request: ${product.name} (${product.sku})`;
  const body = [
    `Hello ${SHOP_CONFIG.name},`,
    '',
    'I would like to order the following firearm:',
    `Product: ${product.name}`,
    `SKU: ${product.sku}`,
    `Caliber / Gauge: ${product.caliber}`,
    `Listed Price: ${formatCurrency(product.price)}`,
    '',
    'Order Type: [Retail / Wholesale]',
    'Preferred Method: [In-Store Pickup / USA FFL Delivery / Europe Delivery]',
    'Full Legal Name:',
    'Phone Number:',
    'State / Country (and Receiving FFL if shipping):',
  ].join('\n');
  return `mailto:${SHOP_CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildContactMailtoUrl(
  name: string,
  email: string,
  topic: string,
  message: string
): string {
  const subject = `${topic} — ${name} (${SHOP_CONFIG.name})`;
  const body = [`From: ${name} <${email}>`, `Topic: ${topic}`, '', message].join('\n');
  return `mailto:${SHOP_CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
