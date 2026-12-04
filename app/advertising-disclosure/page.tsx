import { Metadata } from 'next';
import Link from 'next/link';
import { Megaphone } from 'lucide-react';
import { CONTACT_EMAIL } from '@/lib/site-config';

const SITE_URL = 'https://drycheck.in';

export const metadata: Metadata = {
  title: 'Advertising Disclosure',
  description:
    'How DryCheck India uses advertising, including Google AdSense, third-party cookies and ad personalisation controls. Advertising never influences editorial content.',
  alternates: {
    canonical: `${SITE_URL}/advertising-disclosure`,
  },
  openGraph: {
    title: 'Advertising Disclosure | DryCheck India',
    description:
      'How DryCheck India uses advertising and how advertising is kept separate from editorial content.',
    url: `${SITE_URL}/advertising-disclosure`,
    siteName: 'DryCheck India',
    images: [
      {
        url: '/logo-desktop.png',
        width: 450,
        height: 150,
        alt: 'DryCheck India',
      },
    ],
  },
};

export default function AdvertisingDisclosurePage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 py-8">
      <div className="border-b border-neutral-800 pb-5 mb-6">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-400 mb-2">
          <Megaphone className="h-3.5 w-3.5" />
          <span>Advertising &amp; Funding</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Advertising Disclosure
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-neutral-400">
          Last revised: December 2026 &bull; DryCheck India
        </p>
      </div>

      <div className="space-y-6 text-xs sm:text-sm text-neutral-300 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">1. How the Site Is Funded</h2>
          <p>
            DryCheck India is free to use. Hosting and research time are covered by optional reader
            support and by third-party display advertising. Ads help keep the calendars free and
            updated; they do not pay for favourable coverage.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">2. Advertising Partners</h2>
          <p>
            We use or may use Google AdSense and other reputable ad networks. These partners may serve
            ads based on your prior visits to this site or other websites, using cookies including the
            Google DoubleClick cookie. Ad slots are clearly separated from editorial content.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">3. What We Do Not Accept</h2>
          <ul className="list-disc pl-5 space-y-1 text-neutral-400">
            <li>Alcohol advertising, liquor delivery promotions, or beverage-brand sponsorships.</li>
            <li>Paid placement of dates, states, or rankings in our calendars.</li>
            <li>Ads disguised as editorial text or as official government notices.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">4. Advertising Never Changes the Calendar</h2>
          <p>
            Our dry-day dates are chosen only from the sources described in our{' '}
            <Link href="/editorial-policy" className="text-amber-400 underline hover:text-white">
              Editorial Policy
            </Link>
            . No advertiser can add, remove, delay, or promote a date. If an ad appears next to a state
            page, it has no relationship to that state&apos;s excise rules.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">5. Controlling Personalized Ads</h2>
          <p>
            You can opt out of personalised advertising in{' '}
            <a
              href="https://www.google.com/settings/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-400 underline hover:text-white"
            >
              Google Ads Settings
            </a>
            , or manage third-party vendor cookies at{' '}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-400 underline hover:text-white"
            >
              aboutads.info
            </a>{' '}
            and the{' '}
            <a
              href="https://optout.networkadvertising.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-400 underline hover:text-white"
            >
              Network Advertising Initiative opt-out page
            </a>
            . Our{' '}
            <Link href="/privacy-policy" className="text-amber-400 underline hover:text-white">
              Privacy Policy
            </Link>{' '}
            explains cookies and data handling in more detail.
          </p>
        </section>

        <section className="space-y-2 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-5">
          <h2 className="text-base font-bold text-white">6. Questions</h2>
          <p>
            For questions about advertising or to report an inappropriate ad, email{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-amber-400 underline hover:text-white">
              {CONTACT_EMAIL}
            </a>{' '}
            with a screenshot and the page URL.
          </p>
        </section>

        <div className="pt-5 border-t border-neutral-800 text-xs text-neutral-400 flex items-center justify-between">
          <Link href="/editorial-policy" className="text-amber-400 hover:underline min-h-[44px] inline-flex items-center">
            &larr; Editorial Policy
          </Link>
          <Link href="/privacy-policy" className="text-neutral-400 hover:text-white min-h-[44px] inline-flex items-center">
            Privacy Policy &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}