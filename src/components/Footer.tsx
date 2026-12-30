import { FirearmCategory, PageRoute } from '../types';
import { CATEGORIES, SHOP_CONFIG } from '../data/catalog';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
  onSelectCategory: (category: FirearmCategory) => void;
  onResetAgeGate: () => void;
}

export function Footer({ onNavigate, onSelectCategory, onResetAgeGate }: FooterProps) {
  return (
    <footer className="mt-20 border-t border-[#DEDBD3] bg-[#EFECE5]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <p className="font-display text-lg font-bold tracking-tight text-[#181B18]">
              {SHOP_CONFIG.name}
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#525752]">
              Wholesale and retail sales — we ship to all states in the USA and Europe, and offer
              direct in-store pickup. All transfers follow valid government-issued photo ID, ATF
              Form 4473 / FFL or import verification, and required background checks.
            </p>
            <div className="mt-4 space-y-1 text-xs text-[#525752]">
              <p className="font-semibold text-[#181B18]">{SHOP_CONFIG.storeName}</p>
              <p>Legal Name: {SHOP_CONFIG.legalName}</p>
              <p className="font-mono">{SHOP_CONFIG.streetAddress}</p>
              <p className="font-mono">
                <a
                  href={`mailto:${SHOP_CONFIG.email}`}
                  className="text-[#181B18] underline-offset-2 hover:underline"
                >
                  {SHOP_CONFIG.email}
                </a>
              </p>
              <p className="pt-1 font-mono text-[#181B18]">
                FFL Type: {SHOP_CONFIG.fflType}
              </p>
              <p>Meaning: {SHOP_CONFIG.fflMeaning}</p>
              <p>Status: {SHOP_CONFIG.fflStatus}</p>
            </div>
          </div>

          <div>
            <h2 className="font-display text-xs font-semibold tracking-wider text-[#181B18]">
              Categories
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#525752]">
              {CATEGORIES.map((category) => (
                <li key={category}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(category)}
                    className="transition-colors hover:text-[#181B18] hover:underline"
                  >
                    {category}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-display text-xs font-semibold tracking-wider text-[#181B18]">
              Policies & Store
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#525752]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('license-help')}
                  className="transition-colors hover:text-[#181B18] hover:underline"
                >
                  License Assistance
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('how-it-works')}
                  className="transition-colors hover:text-[#181B18] hover:underline"
                >
                  How It Works
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('pickup-requirements')}
                  className="transition-colors hover:text-[#181B18] hover:underline"
                >
                  Pickup Requirements
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('denied-delayed-policy')}
                  className="transition-colors hover:text-[#181B18] hover:underline"
                >
                  Denied/Delayed Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('track-order')}
                  className="transition-colors hover:text-[#181B18] hover:underline"
                >
                  Track Order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="transition-colors hover:text-[#181B18] hover:underline"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#DEDBD3] pt-6 text-xs text-[#525752] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {SHOP_CONFIG.name}. All rights reserved. Must be 21+ to enter.
          </p>
          <button
            type="button"
            onClick={onResetAgeGate}
            className="text-xs text-[#525752] underline-offset-2 transition-colors hover:text-[#181B18] hover:underline"
          >
            Re-verify 21+ Age Gate
          </button>
        </div>
      </div>
    </footer>
  );
}
