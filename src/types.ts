export type PageRoute =
  | 'home'
  | 'how-it-works'
  | 'pickup-requirements'
  | 'denied-delayed-policy'
  | 'contact'
  | 'license-help'
  | 'track-order';

export type FirearmCategory = 'Handguns' | 'Rifles' | 'Shotguns';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductSeo {
  title: string;
  description: string;
  keywords: string[];
}

export interface FirearmProduct {
  id: string;
  sku: string;
  name: string;
  category: FirearmCategory;
  caliber: string;
  action: string;
  barrelLength: string;
  capacity: string;
  weight: string;
  finish: string;
  price: number;
  inStockCount: number;
  pickupReadyText: string;
  image: string;
  gallery?: string[];
  summary: string;
  description: string;
  includedItems: string[];
  specs: ProductSpec[];
  ageMinimum: 18 | 21;
  seo: ProductSeo;
  isUserAdded?: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type FulfillmentMethod = 'IN_STORE_PICKUP' | 'SHIPPING';

export type ShippingRegion = 'USA' | 'EUROPE';

export type OrderStatus =
  | 'RECEIVED'
  | 'COMPLIANCE_REVIEW'
  | 'READY_FOR_PICKUP'
  | 'IN_TRANSIT'
  | 'COMPLETED'
  | 'DELAYED';

export interface OrderTimelineEvent {
  title: string;
  description: string;
  timestamp: string;
  completed: boolean;
  current?: boolean;
}

export interface ShippingDetails {
  region: ShippingRegion;
  stateOrCountry: string;
  streetAddress: string;
  city: string;
  postalCode: string;
  fflOrImportRef: string;
}

export interface PurchaserInfo {
  fullName: string;
  email: string;
  phone: string;
  preferredPickupWindow: string;
  notes: string;
}

export interface PickupOrder {
  orderNumber: string;
  createdAt: string;
  items: Array<{
    productId: string;
    sku: string;
    name: string;
    category: FirearmCategory;
    price: number;
    quantity: number;
  }>;
  subtotal: number;
  shippingFee: number;
  estimatedTax: number;
  total: number;
  purchaser: PurchaserInfo;
  shippingDetails?: ShippingDetails;
  complianceAcknowledged: boolean;
  complianceAcknowledgedAt: string;
  fulfillmentMethod: FulfillmentMethod;
  status?: OrderStatus;
  carrierName?: string;
  trackingCode?: string;
  estimatedDate?: string;
  timeline?: OrderTimelineEvent[];
  isSample?: boolean;
}
