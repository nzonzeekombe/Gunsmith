import { AlertTriangle } from 'lucide-react';
import { PRODUCT_PAGE_NOTICE } from '../data/catalog';
import { PageRoute } from '../types';

interface ProductNoticeProps {
  onNavigate?: (route: PageRoute) => void;
}

export function ProductNotice({ onNavigate }: ProductNoticeProps) {
  return (
    <section
      aria-labelledby="product-notice-heading"
      className="rounded-sm border border-[#D9C49B] bg-[#FAF5EB] p-5 text-[#5B3E13]"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#8A5A1A]" aria-hidden="true" />
        <div className="space-y-3">
          <div>
            <h2
              id="product-notice-heading"
              className="font-display text-sm font-bold tracking-tight text-[#3E290A]"
            >
              {PRODUCT_PAGE_NOTICE.heading}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#5B3E13]">
              {PRODUCT_PAGE_NOTICE.summary}
            </p>
          </div>

          <ul className="space-y-1.5 text-xs leading-relaxed text-[#5B3E13]">
            {PRODUCT_PAGE_NOTICE.bullets.map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#8A5A1A]" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>

          {onNavigate && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#D9C49B]/70 pt-3 text-xs font-semibold text-[#3E290A]">
              <button
                type="button"
                onClick={() => onNavigate('pickup-requirements')}
                className="underline underline-offset-2 transition-opacity hover:opacity-80"
              >
                Review Pickup Requirements
              </button>
              <button
                type="button"
                onClick={() => onNavigate('denied-delayed-policy')}
                className="underline underline-offset-2 transition-opacity hover:opacity-80"
              >
                Read Denied/Delayed Policy
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
