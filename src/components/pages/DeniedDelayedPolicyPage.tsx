import { AlertTriangle } from 'lucide-react';
import { PageRoute } from '../../types';
import { SHOP_CONFIG } from '../../data/catalog';

interface DeniedDelayedPolicyPageProps {
  onNavigate: (route: PageRoute) => void;
}

const POLICY_SECTIONS = [
  {
    title: '01. Delayed Background Checks',
    paragraphs: [
      'A "Delayed" response from the National Instant Criminal Background Check System (NICS) or applicable state agency does not mean you are denied. It means additional review is required before a final determination is issued.',
      `While your check is delayed, ${SHOP_CONFIG.name} will retain your reserved firearm in our secure storage vault. We do not release firearms solely upon expiration of an initial waiting window unless all company compliance steps and applicable state/federal laws are fully satisfied.`,
      'You will be notified promptly once a final Proceed or Denied determination is received. If you choose to cancel a delayed order prior to resolution, our standard cancellation policy applies.',
    ],
  },
  {
    title: '02. Denied Background Checks',
    paragraphs: [
      `If a background check returns a "Denied" response, ${SHOP_CONFIG.name} is legally prohibited from transferring the firearm to you. We cannot override a denial, accept a different purchaser for the same transaction, or ship the firearm elsewhere on your behalf.`,
      'We will provide your NICS Transaction Number (NTN) or state reference number so you may request the reason for the denial or submit a challenge directly to the FBI or applicable state agency.',
      `Denied orders are canceled and refunded to the original payment method, minus a ${SHOP_CONFIG.restockingFeePercent}% restocking and administrative fee and any non-refundable background check fee charged by the state.`,
    ],
  },
  {
    title: '03. Incomplete Forms, Mismatched ID, or Refusal of Transfer',
    paragraphs: [
      `${SHOP_CONFIG.name} reserves the right to pause or decline any firearm transfer if identification is expired or inconsistent with the order name, if ATF Form 4473 is incomplete or inaccurate, or if store staff determine a transfer cannot lawfully proceed.`,
      'Orders not picked up within the hold period without prior scheduling arrangement will be canceled and returned to inventory subject to the applicable restocking fee.',
    ],
  },
  {
    title: '04. Challenging a Denial & Appeals',
    paragraphs: [
      'Background check determinations are made by federal or state law enforcement agencies, not by store staff. Store associates cannot view the specific reason for a denial.',
      'Individuals who believe a denial was issued in error may pursue an official challenge or Voluntary Appeal File (VAF) directly through the FBI NICS appeals process or the governing state point-of-contact agency.',
    ],
  },
];

export function DeniedDelayedPolicyPage({ onNavigate }: DeniedDelayedPolicyPageProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#DEDBD3] pb-8">
        <p className="text-xs font-medium text-[#525752]">
          {SHOP_CONFIG.name} · Store Policy
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#181B18] sm:text-4xl">
          Denied/Delayed Policy
        </h1>
        <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[#525752]">
          Online reservation and payment never guarantee firearm transfer. All transfers depend on
          in-person verification, ATF Form 4473 completion, and a passing background check.
        </p>
      </div>

      {/* Prominent Summary Callout (no thick left bar) */}
      <div className="mt-8 flex items-start gap-3 rounded-sm border border-[#D9C49B] bg-[#FAF5EB] p-5 text-[#5B3E13]">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#8A5A1A]" aria-hidden="true" />
        <p className="text-sm leading-relaxed">
          If your background check is denied, transfer cannot proceed. Refunds are returned to the
          original payment method minus a{' '}
          <strong className="font-semibold text-[#3E290A]">
            {SHOP_CONFIG.restockingFeePercent}% restocking fee
          </strong>{' '}
          and any non-refundable statutory background check fees.
        </p>
      </div>

      <div className="mt-10 divide-y divide-[#DEDBD3]">
        {POLICY_SECTIONS.map((section) => (
          <section key={section.title} className="py-7">
            <h2 className="font-display text-xl font-semibold text-[#181B18]">{section.title}</h2>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-[#525752]">
              {section.paragraphs.map((text, idx) => (
                <p key={idx} className="max-w-[68ch]">
                  {text}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] p-6">
        <p className="text-sm text-[#525752]">
          Need assistance with an existing reservation hold or refund status?
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="rounded-sm bg-[#1F3028] px-4 py-2.5 text-xs font-semibold text-[#F6F5F1] transition-colors hover:bg-[#2A4036] whitespace-nowrap"
          >
            Contact Us
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-4 py-2.5 text-xs font-semibold text-[#181B18] transition-colors hover:border-[#181B18] whitespace-nowrap"
          >
            Return to Catalog
          </button>
        </div>
      </div>
    </div>
  );
}
