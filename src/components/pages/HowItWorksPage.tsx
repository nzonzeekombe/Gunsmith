import { ArrowRight } from 'lucide-react';
import { PageRoute } from '../../types';
import { SHOP_CONFIG } from '../../data/catalog';

interface HowItWorksPageProps {
  onNavigate: (route: PageRoute) => void;
}

const STEPS = [
  {
    number: '01',
    title: 'Select a Firearm & Add to Cart',
    detail:
      'Browse our current inventory across Handguns, Rifles, and Shotguns. Every product page displays the mandatory Product Page Notice explaining pickup and regulated shipping rules.',
  },
  {
    number: '02',
    title: 'Choose Shipping (USA / Europe) or In-Store Pickup',
    detail:
      'At checkout, select either Shipping to all 50 U.S. states or Europe, or choose free In-Store Pickup at BOSS PRO SHOP. Check the required compliance acknowledgement box before payment.',
  },
  {
    number: '03',
    title: 'Compliance & Destination Verification',
    detail: `For U.S. shipments, we verify your designated receiving FFL dealer in your state. For European shipments, we coordinate valid import permits and export clearance. In-store pickup reservations are held up to ${SHOP_CONFIG.pickupHoldDays} calendar days.`,
  },
  {
    number: '04',
    title: 'Visit BOSS PRO SHOP or Receiving Transfer Agent',
    detail:
      'Bring your unexpired government-issued photo ID and order number to our counter (or to your receiving FFL / authorized import agent). Only the named purchaser may complete transfer.',
  },
  {
    number: '05',
    title: 'Complete ATF Form 4473 & Background Check',
    detail:
      'Complete ATF Form 4473 (for U.S. transfers) or local equivalent verification and pass the required background check before the firearm is released.',
  },
  {
    number: '06',
    title: 'Approval & Final Release',
    detail:
      'Upon background check approval and satisfaction of any applicable waiting period, your firearm is transferred unloaded with all included magazines, case, and safety lock.',
  },
];

export function HowItWorksPage({ onNavigate }: HowItWorksPageProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#DEDBD3] pb-8">
        <p className="text-xs font-medium text-[#525752]">
          {SHOP_CONFIG.name} · USA &amp; Europe Shipping + In-Store Pickup
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#181B18] sm:text-4xl">
          How It Works
        </h1>
        <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[#525752]">
          {SHOP_CONFIG.name} ships to all states in the USA and Europe via compliant FFL and export
          channels, and also offers free in-store pickup at our retail counter.
        </p>
      </div>

      <ol className="divide-y divide-[#DEDBD3]">
        {STEPS.map((step) => (
          <li key={step.number} className="grid gap-3 py-7 sm:grid-cols-12 sm:gap-6">
            <div className="sm:col-span-2">
              <span className="font-mono text-sm font-medium text-[#1F3028] tabular-nums">
                Step {step.number}
              </span>
            </div>
            <div className="sm:col-span-10">
              <h2 className="font-display text-lg font-semibold text-[#181B18]">{step.title}</h2>
              <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-[#525752]">
                {step.detail}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-10 rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div>
          <h2 className="font-display text-base font-semibold text-[#181B18]">
            Before you head to the counter
          </h2>
          <p className="mt-1 text-sm text-[#525752]">
            Confirm accepted forms of identification and residency documentation.
          </p>
        </div>
        <div className="mt-4 flex flex-wrap gap-3 sm:mt-0 sm:shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('pickup-requirements')}
            className="inline-flex items-center gap-2 rounded-sm bg-[#1F3028] px-4 py-2.5 text-xs font-semibold text-[#F6F5F1] transition-colors hover:bg-[#2A4036] whitespace-nowrap"
          >
            <span>Pickup Requirements</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('denied-delayed-policy')}
            className="rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-4 py-2.5 text-xs font-semibold text-[#181B18] transition-colors hover:border-[#181B18] whitespace-nowrap"
          >
            Denied/Delayed Policy
          </button>
        </div>
      </div>
    </div>
  );
}
