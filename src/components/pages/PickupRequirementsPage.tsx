import { Check, XCircle } from 'lucide-react';
import { PageRoute } from '../../types';
import { SHOP_CONFIG } from '../../data/catalog';

interface PickupRequirementsPageProps {
  onNavigate: (route: PageRoute) => void;
}

const ACCEPTED_IDS = [
  'Valid, unexpired state-issued Driver’s License showing your current residential address',
  'Valid, unexpired state-issued Photo Identification Card showing your current residential address',
  'Valid U.S. Passport paired with a government-issued document showing your current residential street address (e.g., vehicle registration, voter card, property tax bill)',
  'Active-duty Military ID accompanied by permanent duty station orders for the store’s state',
];

const NOT_ACCEPTED = [
  'Expired identification documents or temporary paper copies without a matching government photo ID',
  'P.O. Box addresses as your residential street address on ATF Form 4473',
  'Photocopies, screenshots, or digital photos of IDs on a phone',
  'Another person picking up a firearm on your behalf (strictly prohibited)',
];

const CHECKLIST = [
  {
    heading: 'Age Requirements',
    body: 'You must be at least 21 years old to enter this site and to purchase handguns, frames, or receivers. Long guns (rifles and shotguns) require a minimum age of 18 federally, or 21+ where required by state or local law.',
  },
  {
    heading: 'Matching Order Name',
    body: 'The legal name entered during online checkout must exactly match your government-issued photo ID and your responses on ATF Form 4473. Mismatched names will pause or cancel pickup.',
  },
  {
    heading: 'State & Local Eligibility',
    body: 'If your state or locality requires a Firearm Owner ID, permit to purchase, safety certificate, or waiting period, please bring valid original documentation to your pickup appointment.',
  },
  {
    heading: 'Hold Window',
    body: `Reserved firearms are held for ${SHOP_CONFIG.pickupHoldDays} calendar days after ready-for-pickup notice. Please contact us prior to expiration if you need to reschedule your visit.`,
  },
];

export function PickupRequirementsPage({ onNavigate }: PickupRequirementsPageProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#DEDBD3] pb-8">
        <p className="text-xs font-medium text-[#525752]">
          {SHOP_CONFIG.name} · Compliance Checklist
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#181B18] sm:text-4xl">
          Pickup Requirements
        </h1>
        <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[#525752]">
          Please review these requirements before placing a reservation. Failure to meet federal,
          state, or local identification and eligibility rules prevents transfer.
        </p>
      </div>

      {/* Accepted vs Not Accepted */}
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className="rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] p-6">
          <h2 className="font-display text-base font-semibold text-[#181B18]">
            Accepted Photo Identification
          </h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#525752]">
            {ACCEPTED_IDS.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1F3028]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-sm border border-[#DEDBD3] bg-[#FAF5EB] p-6">
          <h2 className="font-display text-base font-semibold text-[#3E290A]">
            Not Accepted for Pickup
          </h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#5B3E13]">
            {NOT_ACCEPTED.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#8A5A1A]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Additional Eligibility Sections */}
      <div className="mt-10 divide-y divide-[#DEDBD3] border-y border-[#DEDBD3]">
        {CHECKLIST.map((section) => (
          <section key={section.heading} className="py-6">
            <h2 className="font-display text-lg font-semibold text-[#181B18]">
              {section.heading}
            </h2>
            <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-[#525752]">
              {section.body}
            </p>
          </section>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] p-6">
        <p className="text-sm text-[#525752]">
          Have a question about your specific ID or supplemental residency document?
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="rounded-sm bg-[#1F3028] px-4 py-2.5 text-xs font-semibold text-[#F6F5F1] transition-colors hover:bg-[#2A4036] whitespace-nowrap"
          >
            Contact Pickup Counter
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
