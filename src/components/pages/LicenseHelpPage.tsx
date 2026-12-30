import { ArrowRight, CheckCircle2, MapPin, ShieldCheck } from 'lucide-react';
import { PageRoute } from '../../types';
import { SHOP_CONFIG } from '../../data/catalog';

interface LicenseHelpPageProps {
  onNavigate: (route: PageRoute) => void;
}

const CHECKLIST_ITEMS = [
  'We help you fill your application',
  'We help you do your background check',
  'We help you book your safety course + shooting test',
  'We help you get all your papers ready',
  'We keep your gun safe until your license is approved',
];

export function LicenseHelpPage({ onNavigate }: LicenseHelpPageProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="border-b border-[#DEDBD3] pb-8">
        <p className="text-xs font-medium text-[#525752]">
          {SHOP_CONFIG.name} · Step-by-Step Licensing Assistance
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#181B18] sm:text-4xl">
          Need Help Getting Your Gun License?
        </h1>
        <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[#525752]">
          Buying a gun can be confusing. We make it easy. We walk with you from start to finish.
        </p>
      </div>

      {/* Main Feature Card */}
      <div className="mt-10 rounded-sm border border-[#D9C49B] bg-[#FAF5EB] p-8 sm:p-10">
        <div className="flex items-center gap-3 text-[#1F3028]">
          <ShieldCheck className="h-7 w-7 shrink-0 text-[#8A5A1A]" aria-hidden="true" />
          <span className="font-display text-lg font-bold tracking-tight text-[#3E290A]">
            Your License. Your Safety. Your Right.
          </span>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#5B3E13]">
          You don't need to worry. Our dedicated licensing team provides comprehensive, step-by-step
          guidance through every stage of the approval process.
        </p>

        <ul className="mt-6 space-y-3.5">
          {CHECKLIST_ITEMS.map((item, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1F3028]" aria-hidden="true" />
              <span className="font-display text-base font-medium text-[#3E290A]">{item}</span>
            </li>
          ))}
        </ul>

        {/* Visit Shop Callout */}
        <div className="mt-8 flex items-start gap-3 rounded-sm border border-[#D9C49B]/80 bg-[#FFFFFF] p-5 text-[#3E290A]">
          <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#1F3028]" aria-hidden="true" />
          <div>
            <p className="font-display text-base font-bold text-[#181B18]">
              Visit our shop today and ask: &ldquo;I want to get my license&rdquo;
            </p>
            <p className="mt-1 text-sm text-[#525752]">
              Our team will give you the full checklist in 5 minutes at {SHOP_CONFIG.streetAddress}.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-2 rounded-sm bg-[#1F3028] px-5 py-3 text-sm font-semibold text-[#F6F5F1] transition-colors hover:bg-[#2A4036] whitespace-nowrap"
          >
            <span>Browse Firearms &amp; Reserve</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-5 py-3 text-sm font-semibold text-[#181B18] transition-colors hover:border-[#181B18] whitespace-nowrap"
          >
            Contact Counter Staff
          </button>
        </div>
      </div>
    </div>
  );
}
