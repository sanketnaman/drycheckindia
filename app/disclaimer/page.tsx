import { Metadata } from 'next';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { CONTACT_EMAIL } from '@/lib/site-config';

const SITE_URL = 'https://drycheck.in';

export const metadata: Metadata = {
  title: 'Disclaimer',
  description:
    'DryCheck India disclaimer: dry-day information is informational, not legal advice. Verify dates with your state excise department before travel or events.',
  alternates: {
    canonical: `${SITE_URL}/disclaimer`,
  },
  openGraph: {
    title: 'Disclaimer | DryCheck India',
    description:
      'Dry-day information is informational, not legal advice. Verify dates with your state excise department.',
    url: `${SITE_URL}/disclaimer`,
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

export default function DisclaimerPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 py-8">
      <div className="border-b border-neutral-800 pb-5 mb-6">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-400 mb-2">
          <ShieldAlert className="h-3.5 w-3.5" />
          <span>Informational Use Only</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Disclaimer</h1>
        <p className="mt-1.5 text-xs sm:text-sm text-neutral-400">
          Last revised: December 2026 &bull; DryCheck India
        </p>
      </div>

      <div className="space-y-6 text-xs sm:text-sm text-neutral-300 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">1. Not Legal or Official Advice</h2>
          <p>
            DryCheck India is an independent public-information website. The dry-day calendars,
            retail timings, and excise notes published here are for general guidance only. They are
            not legal advice, and they are not an official government publication.
          </p>
          <p>
            Alcohol regulation in India is a state subject. Each state and union territory issues its
            own excise orders, and district collectors can add local closures at short notice. A date
            shown as open on this site can still be declared dry by a late notification.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">2. Always Verify With the Official Order</h2>
          <p>
            Before you travel, buy stock, or plan an event, confirm the date with the relevant state
            excise department, the district collector, or the licensed outlet itself. Where possible,
            every entry on this site links to its official order or source. A link is provided so you
            can check the primary document, not as a replacement for it.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">3. No Guarantee of Accuracy or Timeliness</h2>
          <p>
            We work to keep calendars current and label each date by source type: official order, news
            report, or expected. Despite that effort, information may be incomplete, delayed, or
            changed without notice. DryCheck India makes no warranty, express or implied, about the
            accuracy, completeness, or fitness of the information for any purpose.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">4. No Sale or Promotion of Alcohol</h2>
          <p>
            DryCheck India does not sell, promote, deliver, or facilitate the sale of alcohol. It does
            not accept liquor advertising or affiliate links. The site exists only to help people
            understand public closure dates and licensing rules.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">5. External Links</h2>
          <p>
            Some pages link to third-party websites, including government portals and news reports.
            We do not control those sites and are not responsible for their content, availability, or
            privacy practices.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">6. Limitation of Liability</h2>
          <p>
            To the extent permitted by law, DryCheck India and its editor are not liable for any loss,
            inconvenience, penalty, or damage arising from reliance on the information published here.
            Use the site at your own discretion and confirm official rules before acting.
          </p>
        </section>

        <section className="space-y-2 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-5">
          <h2 className="text-base font-bold text-white">7. Report an Error</h2>
          <p>
            If you find an incorrect or missing date, tell us and we will review it, usually within 48
            hours. Write to{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-amber-400 underline hover:text-white">
              {CONTACT_EMAIL}
            </a>{' '}
            or use the{' '}
            <Link href="/contact" className="text-amber-400 underline hover:text-white">
              Contact page
            </Link>
            . See also our{' '}
            <Link href="/editorial-policy" className="text-amber-400 underline hover:text-white">
              Editorial Policy
            </Link>{' '}
            and{' '}
            <Link href="/terms" className="text-amber-400 underline hover:text-white">
              Terms of Use
            </Link>
            .
          </p>
        </section>

        <div className="pt-5 border-t border-neutral-800 text-xs text-neutral-400 flex items-center justify-between">
          <Link href="/" className="text-amber-400 hover:underline min-h-[44px] inline-flex items-center">
            &larr; Return to Home
          </Link>
          <Link href="/editorial-policy" className="text-neutral-400 hover:text-white min-h-[44px] inline-flex items-center">
            Editorial Policy &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}