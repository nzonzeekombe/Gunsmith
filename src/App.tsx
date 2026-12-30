/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AgeGateModal } from './components/AgeGateModal';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SeoHead } from './components/SeoHead';
import { ProductDetailView } from './components/ProductDetailView';
import { CheckoutDrawer } from './components/CheckoutDrawer';
import { AddProductModal } from './components/AddProductModal';
import { HomePage } from './components/pages/HomePage';
import { HowItWorksPage } from './components/pages/HowItWorksPage';
import { PickupRequirementsPage } from './components/pages/PickupRequirementsPage';
import { DeniedDelayedPolicyPage } from './components/pages/DeniedDelayedPolicyPage';
import { ContactPage } from './components/pages/ContactPage';
import { LicenseHelpPage } from './components/pages/LicenseHelpPage';
import { OrderTrackingPage } from './components/pages/OrderTrackingPage';
import { FIREARM_CATALOG } from './data/catalog';
import { CartItem, FirearmCategory, FirearmProduct, PageRoute, PickupOrder } from './types';

const AGE_KEY = 'shop_age_verified_21';
const CART_KEY = 'shop_pickup_cart';
const ORDERS_KEY = 'shop_pickup_orders';
const CUSTOM_PRODUCTS_KEY = 'shop_custom_products';

const VALID_ROUTES: PageRoute[] = [
  'home',
  'how-it-works',
  'pickup-requirements',
  'denied-delayed-policy',
  'contact',
  'license-help',
  'track-order',
];

function readStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readStoredOrders(): PickupOrder[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readCustomProducts(): FirearmProduct[] {
  try {
    const raw = localStorage.getItem(CUSTOM_PRODUCTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getInitialRouteFromUrl(allProducts: FirearmProduct[]): {
  route: PageRoute;
  productId: string | null;
} {
  try {
    const params = new URLSearchParams(window.location.search);
    const productParam = params.get('product');
    if (productParam && allProducts.some((p) => p.id === productParam)) {
      return { route: 'home', productId: productParam };
    }
    const pageParam = params.get('page') as PageRoute | null;
    if (pageParam && VALID_ROUTES.includes(pageParam)) {
      return { route: pageParam, productId: null };
    }
  } catch {
    // Ignore URL parsing issues
  }
  return { route: 'home', productId: null };
}

export default function App() {
  const [ageVerified, setAgeVerified] = useState<boolean>(() => {
    try {
      return localStorage.getItem(AGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [customProducts, setCustomProducts] = useState<FirearmProduct[]>(readCustomProducts);
  const allProducts = useMemo(
    () => [...customProducts, ...FIREARM_CATALOG],
    [customProducts]
  );

  const initialNav = getInitialRouteFromUrl([...readCustomProducts(), ...FIREARM_CATALOG]);
  const [currentRoute, setCurrentRoute] = useState<PageRoute>(initialNav.route);
  const [selectedCategory, setSelectedCategory] = useState<FirearmCategory | 'All'>('All');
  const [activeProductId, setActiveProductId] = useState<string | null>(initialNav.productId);
  const [cartItems, setCartItems] = useState<CartItem[]>(readStoredCart);
  const [storedOrders, setStoredOrders] = useState<PickupOrder[]>(readStoredOrders);
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  const handleVerifyAge = () => {
    try {
      localStorage.setItem(AGE_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
    setAgeVerified(true);
  };

  const handleResetAgeGate = () => {
    try {
      localStorage.removeItem(AGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setAgeVerified(false);
  };

  const handleNavigate = (route: PageRoute) => {
    setCurrentRoute(route);
    setActiveProductId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTrackOrder = (orderNumber: string) => {
    setTrackingOrderId(orderNumber);
    setActiveProductId(null);
    setCurrentRoute('track-order');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearTrackingOrderId = useCallback(() => {
    setTrackingOrderId(null);
  }, []);

  const handleSelectCategoryFromFooter = (category: FirearmCategory) => {
    setSelectedCategory(category);
    setCurrentRoute('home');
    setActiveProductId(null);
    window.setTimeout(() => {
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handleViewProduct = (product: FirearmProduct) => {
    setActiveProductId(product.id);
    setCurrentRoute('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveCustomProduct = (product: FirearmProduct) => {
    setCustomProducts((prev) => {
      const next = [product, ...prev];
      try {
        localStorage.setItem(CUSTOM_PRODUCTS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
    setSelectedCategory('All');
    setActiveProductId(product.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (product: FirearmProduct) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        const nextQty = Math.min(product.inStockCount, existing.quantity + 1);
        return prev.map((item) =>
          item.productId === product.id ? { ...item, quantity: nextQty } : item
        );
      }
      return [...prev, { productId: product.id, quantity: 1 }];
    });
    setJustAddedId(product.id);
    setCartOpen(true);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1800);
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    const product = allProducts.find((p) => p.id === productId);
    if (!product) return;

    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const next = item.quantity + delta;
          if (next <= 0) return null;
          return { ...item, quantity: Math.min(product.inStockCount, next) };
        })
        .filter((item): item is CartItem => item !== null)
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleCompleteOrder = (order: PickupOrder) => {
    setStoredOrders((prev) => {
      const next = [order, ...prev];
      try {
        localStorage.setItem(ORDERS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
    setCartItems([]);
  };

  const activeProduct = activeProductId
    ? allProducts.find((item) => item.id === activeProductId) ?? null
    : null;

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F5F1] text-[#181B18]">
      <SeoHead
        currentRoute={currentRoute}
        activeProduct={activeProduct}
        products={allProducts}
      />

      {!ageVerified && <AgeGateModal onVerify={handleVerifyAge} />}

      <Header
        currentRoute={currentRoute}
        cartCount={cartCount}
        onNavigate={handleNavigate}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {activeProduct ? (
          <ProductDetailView
            product={activeProduct}
            onBack={() => {
              setActiveProductId(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onAddToCart={handleAddToCart}
            onNavigate={handleNavigate}
            justAdded={justAddedId === activeProduct.id}
          />
        ) : currentRoute === 'home' ? (
          <HomePage
            products={allProducts}
            selectedCategory={selectedCategory}
            justAddedId={justAddedId}
            onSelectCategory={setSelectedCategory}
            onViewProduct={handleViewProduct}
            onAddToCart={handleAddToCart}
            onOpenAddProduct={() => setAddProductOpen(true)}
            onNavigate={handleNavigate}
          />
        ) : currentRoute === 'how-it-works' ? (
          <HowItWorksPage onNavigate={handleNavigate} />
        ) : currentRoute === 'license-help' ? (
          <LicenseHelpPage onNavigate={handleNavigate} />
        ) : currentRoute === 'pickup-requirements' ? (
          <PickupRequirementsPage onNavigate={handleNavigate} />
        ) : currentRoute === 'denied-delayed-policy' ? (
          <DeniedDelayedPolicyPage onNavigate={handleNavigate} />
        ) : currentRoute === 'track-order' ? (
          <OrderTrackingPage
            storedOrders={storedOrders}
            initialOrderId={trackingOrderId}
            onClearInitialOrderId={handleClearTrackingOrderId}
            onNavigate={handleNavigate}
          />
        ) : (
          <ContactPage />
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onSelectCategory={handleSelectCategoryFromFooter}
        onResetAgeGate={handleResetAgeGate}
      />

      <CheckoutDrawer
        open={cartOpen}
        cartItems={cartItems}
        products={allProducts}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCompleteOrder={handleCompleteOrder}
        onNavigate={handleNavigate}
        onTrackOrder={handleTrackOrder}
      />

      <AddProductModal
        open={addProductOpen}
        onClose={() => setAddProductOpen(false)}
        onSave={handleSaveCustomProduct}
      />
    </div>
  );
}
