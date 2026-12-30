import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { SHOP_CONFIG } from '../data/catalog';

interface AgeGateModalProps {
  onVerify: () => void;
}

export function AgeGateModal({ onVerify }: AgeGateModalProps) {
  const [denied, setDenied] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141714]/90 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
    >
      <div className="w-full max-w-lg rounded-md border border-[#DEDBD3] bg-[#FFFFFF] p-8 shadow-2xl sm:p-10">
        <div className="mb-6 flex items-center gap-3 text-[#1F3028]">
          <ShieldCheck className="h-6 w-6 shrink-0" aria-hidden="true" />
          <span className="font-display text-lg font-bold tracking-tight text-[#181B18]">
            {SHOP_CONFIG.name}
          </span>
        </div>

        {!denied ? (
          <>
            <h1
              id="age-gate-title"
              className="font-display text-2xl font-bold tracking-tight text-[#181B18] sm:text-3xl"
            >
              Age Verification Required (21+)
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#525752]">
              You must be at least <strong className="font-semibold text-[#181B18]">21 years of age</strong> to
              enter this website. {SHOP_CONFIG.name} offers regulated online delivery to all states in
              the USA and Europe as well as in-store pickup. All transfers require valid
              government-issued photo ID, ATF Form 4473 / FFL or import verification, and a passing
              background check.
            </p>

            <div className="mt-6 rounded-sm border border-[#D9C49B] bg-[#FAF5EB] p-4 text-xs leading-relaxed text-[#5B3E13]">
              By clicking enter, you certify that you are 21 years of age or older and legally permitted to view
              firearm product information in your jurisdiction.
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={onVerify}
                className="flex-1 rounded-sm bg-[#1F3028] px-5 py-3 text-sm font-semibold text-[#F6F5F1] transition-colors hover:bg-[#2A4036] whitespace-nowrap"
              >
                I Am 21 or Older — Enter
              </button>
              <button
                type="button"
                onClick={() => setDenied(true)}
                className="rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-5 py-3 text-sm font-medium text-[#525752] transition-colors hover:border-[#181B18] hover:text-[#181B18] whitespace-nowrap"
              >
                I Am Under 21 — Exit
              </button>
            </div>
          </>
        ) : (
          <>
            <h1
              id="age-gate-title"
              className="font-display text-2xl font-bold tracking-tight text-[#181B18]"
            >
              Access Restricted
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#525752]">
              You must be 21 years of age or older to enter {SHOP_CONFIG.name}. Please close this browser tab to
              exit the site.
            </p>
            <div className="mt-7 flex items-center gap-4">
              <button
                type="button"
                onClick={() => setDenied(false)}
                className="rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#181B18] transition-colors hover:border-[#181B18] whitespace-nowrap"
              >
                Return to Verification
              </button>
            </div>
          </>
        )}

        <p className="mt-6 border-t border-[#DEDBD3] pt-4 text-xs text-[#525752]">
          USA &amp; Europe Online Delivery · In-Store Pickup · {SHOP_CONFIG.streetAddress}
        </p>
      </div>
    </div>
  );
}
