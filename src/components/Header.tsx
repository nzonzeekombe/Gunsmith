import { useState } from 'react';
import { Menu, ShoppingCart, X } from 'lucide-react';
import { PageRoute } from '../types';
import { SHOP_CONFIG } from '../data/catalog';

interface HeaderProps {
  currentRoute: PageRoute;
  cartCount: number;
  onNavigate: (route: PageRoute) => void;
  onOpenCart: () => void;
}

const NAV_ITEMS: Array<{ route: PageRoute; label: string }> = [
  { route: 'home', label: 'Home' },
  { route: 'license-help', label: 'License Help' },
  { route: 'how-it-works', label: 'How It Works' },
  { route: 'pickup-requirements', label: 'Requirements' },
  { route: 'denied-delayed-policy', label: 'Denied/Delayed' },
  { route: 'track-order', label: 'Track Order' },
  { route: 'contact', label: 'Contact' },
];

export function Header({ currentRoute, cartCount, onNavigate, onOpenCart }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (route: PageRoute) => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#DEDBD3] bg-[#F6F5F1]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="font-display text-lg font-bold tracking-tight text-[#181B18] whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
        >
          {SHOP_CONFIG.name}
        </button>

        {/* Zone 2: concise single-line navigation links */}
        <nav aria-label="Primary" className="hidden items-center gap-5 xl:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNavClick(item.route)}
                className={`border-b-2 py-1 text-sm whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'border-[#1F3028] font-semibold text-[#181B18]'
                    : 'border-transparent font-medium text-[#525752] hover:border-[#DEDBD3] hover:text-[#181B18]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary action (Cart) + mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open cart (${cartCount} items)`}
            className="inline-flex items-center gap-2 rounded-sm bg-[#1F3028] px-4 py-2 text-xs font-semibold text-[#F6F5F1] whitespace-nowrap shrink-0 transition-colors hover:bg-[#2A4036]"
          >
            <ShoppingCart className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Cart</span>
            <span className="font-mono tabular-nums">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] text-[#181B18] xl:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile"
          className="border-t border-[#DEDBD3] bg-[#FFFFFF] px-4 py-4 xl:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNavClick(item.route)}
                  className={`rounded-sm px-3 py-2.5 text-left text-sm transition-colors ${
                    isActive
                      ? 'bg-[#EFECE5] font-semibold text-[#181B18]'
                      : 'font-medium text-[#525752] hover:bg-[#F6F5F1] hover:text-[#181B18]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
