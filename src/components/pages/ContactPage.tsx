import { FormEvent, useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { SHOP_CONFIG } from '../../data/catalog';
import { buildContactMailtoUrl } from '../../utils/orderEmail';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Pickup Scheduling');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#DEDBD3] pb-8">
        <p className="text-xs font-medium text-[#525752]">
          {SHOP_CONFIG.storeName} · Store Counter &amp; Hours
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#181B18] sm:text-4xl">
          Contact
        </h1>
        <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[#525752]">
          Questions about inventory availability, pickup scheduling, accepted IDs, or an existing
          order? Reach our pickup counter directly.
        </p>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        {/* Store Details Column */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] p-6">
            <h2 className="font-display text-base font-semibold text-[#181B18]">
              Pickup Location
            </h2>
            <div className="mt-4 space-y-4 text-sm text-[#525752]">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1F3028]" aria-hidden="true" />
                <div>
                  <p className="font-medium text-[#181B18]">{SHOP_CONFIG.storeName}</p>
                  {SHOP_CONFIG.addressLines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                  <p className="mt-1 text-xs">
                    We ship to all U.S. states &amp; Europe · In-store pickup available.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-[#1F3028]" aria-hidden="true" />
                <a
                  href={`mailto:${SHOP_CONFIG.email}`}
                  className="font-mono text-xs text-[#181B18] underline-offset-2 hover:underline"
                >
                  {SHOP_CONFIG.email}
                </a>
              </div>
            </div>
          </div>

          <div className="rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] p-6">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#1F3028]" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-[#181B18]">
                Federal Firearms License
              </h2>
            </div>
            <dl className="mt-4 divide-y divide-[#DEDBD3] text-xs">
              <div className="flex flex-col gap-0.5 py-2.5">
                <dt className="text-[#525752]">Legal Name</dt>
                <dd className="font-medium text-[#181B18]">{SHOP_CONFIG.legalName}</dd>
              </div>
              <div className="flex flex-col gap-0.5 py-2.5">
                <dt className="text-[#525752]">FFL Type</dt>
                <dd className="font-mono font-medium text-[#181B18]">{SHOP_CONFIG.fflType}</dd>
              </div>
              <div className="flex flex-col gap-0.5 py-2.5">
                <dt className="text-[#525752]">Meaning</dt>
                <dd className="text-[#181B18]">{SHOP_CONFIG.fflMeaning}</dd>
              </div>
              <div className="flex flex-col gap-0.5 pt-2.5">
                <dt className="text-[#525752]">Status</dt>
                <dd className="font-semibold text-[#1F3028]">{SHOP_CONFIG.fflStatus}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] p-6">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#1F3028]" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-[#181B18]">
                Pickup Counter Hours
              </h2>
            </div>
            <dl className="mt-4 divide-y divide-[#DEDBD3] text-sm">
              {SHOP_CONFIG.hours.map((entry) => (
                <div key={entry.days} className="flex items-center justify-between py-2.5">
                  <dt className="text-[#525752]">{entry.days}</dt>
                  <dd className="font-mono text-xs text-[#181B18] tabular-nums">{entry.time}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Message Form Column */}
        <div className="lg:col-span-7">
          <div className="rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] p-6 sm:p-8">
            {submitted ? (
              <div className="py-10 text-center">
                <CheckCircle2
                  className="mx-auto h-8 w-8 text-[#1F3028]"
                  aria-hidden="true"
                />
                <h2 className="mt-4 font-display text-xl font-semibold text-[#181B18]">
                  Message Received
                </h2>
                <p className="mx-auto mt-2 max-w-sm text-sm text-[#525752]">
                  Thank you, {name}. Our counter staff will respond regarding{' '}
                  <strong className="font-medium text-[#181B18]">{topic}</strong> at {email}.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={buildContactMailtoUrl(name, email, topic, message)}
                    className="inline-flex items-center gap-2 rounded-sm bg-[#1F3028] px-4 py-2 text-xs font-semibold text-[#F6F5F1] transition-colors hover:bg-[#2A4036]"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Open in Email App</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setName('');
                      setEmail('');
                      setMessage('');
                    }}
                    className="rounded-sm border border-[#DEDBD3] px-4 py-2 text-xs font-semibold text-[#181B18] transition-colors hover:border-[#181B18]"
                  >
                    Send Another Message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#181B18]">
                    Send a Message
                  </h2>
                  <p className="mt-1 text-xs text-[#525752]">
                    Please do not send sensitive ID numbers or confidential personal data through
                    this form.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-medium text-[#181B18]">
                      Your Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-3 py-2 text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-medium text-[#181B18]">
                      Email Address *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-3 py-2 text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-topic" className="block text-xs font-medium text-[#181B18]">
                    Inquiry Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-3 py-2 text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
                  >
                    <option value="Pickup Scheduling">Pickup Scheduling</option>
                    <option value="Wholesale & Bulk Inquiry">Wholesale &amp; Bulk Inquiry</option>
                    <option value="Inventory Availability">Inventory Availability</option>
                    <option value="ID & Eligibility Question">ID &amp; Eligibility Question</option>
                    <option value="Existing Order / Hold Status">
                      Existing Order / Hold Status
                    </option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-medium text-[#181B18]">
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can our pickup counter assist you?"
                    className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-3 py-2 text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-sm bg-[#1F3028] px-5 py-3 text-sm font-semibold text-[#F6F5F1] transition-colors hover:bg-[#2A4036]"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
