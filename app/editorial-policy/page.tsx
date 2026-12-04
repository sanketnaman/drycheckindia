import { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { EDITOR_NAME, EDITOR_ROLE, CONTACT_EMAIL } from '@/lib/site-config';

const SITE_URL = 'https://drycheck.in';

export const metadata: Metadata = {
  title: 'Editorial Policy',
  description:
    'How DryCheck India sources, verifies and labels dry-day dates, who writes them, how often they are updated, and how corrections are handled.',
  alternates: {
    canonical: `${SITE_URL}/editorial-policy`,
  },
  openGraph: {
    title: 'Editorial Policy | DryCheck India',
    description:
      'How DryCheck India sources, verifies and labels dry-day dates, and how corrections are handled.',
    url: `${SITE_URL}/editorial-policy`,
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

export default function EditorialPolicyPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 py-8">
      <div className="border-b border-neutral-800 pb-5 mb-6">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-400 mb-2">
          <BookOpen className="h-3.5 w-3.5" />
          <span>How We Work</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Editorial Policy</h1>
        <p className="mt-1.5 text-xs sm:text-sm text-neutral-400">
          Last revised: December 2026 &bull; DryCheck India
        </p>
      </div>

      <div className="space-y-6 text-xs sm:text-sm text-neutral-300 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">1. What We Publish</h2>
          <p>
            DryCheck India publishes dry-day calendars, liquor-retail timings, and plain-language
            summaries of state excise rules for all 36 states and union territories. We do not publish
            alcohol reviews, bar rankings, or commercial recommendations.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">2. Where the Dates Come From</h2>
          <p>
            We use a fixed hierarchy of sources, and we label every date so readers can see how strong
            the evidence is:
          </p>
          <ol className="list-decimal pl-5 space-y-2 text-neutral-400">
            <li>
              <strong className="text-neutral-200">Official order or statutory rule (labelled &ldquo;Official order&rdquo;).</strong>{' '}
              State excise department notifications, gazetted holiday lists, corporation closure
              schedules such as BEVCO and TASMAC, and Election Commission directions under Section
              135C of the Representation of the People Act, 1951.
            </li>
            <li>
              <strong className="text-neutral-200">Published department calendar (labelled &ldquo;Official order&rdquo; or &ldquo;Expected&rdquo;).</strong>{' '}
              Department pages that list standing dry days, quoted with a link to the department site.
            </li>
            <li>
              <strong className="text-neutral-200">Two independent news reports (labelled &ldquo;News report&rdquo;).</strong>{' '}
              Used only when an official document is not publicly accessible. The publisher is named
              next to the date.
            </li>
            <li>
              <strong className="text-neutral-200">Prior-year pattern (labelled &ldquo;Expected, not yet announced&rdquo;).</strong>{' '}
              Used for recurring dates before the current year order is published. These are clearly
              marked and are never presented as confirmed.
            </li>
          </ol>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">3. What We Do Not Do</h2>
          <ul className="list-disc pl-5 space-y-1 text-neutral-400">
            <li>We do not invent dates to fill a calendar.</li>
            <li>We do not copy a competing site without checking the underlying source.</li>
            <li>We do not present expected dates as officially confirmed.</li>
            <li>We do not accept payment to add, remove, or rank a date.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">4. Who Writes and Reviews</h2>
          <p>
            Pages are researched and reviewed by <strong className="text-white">{EDITOR_NAME}</strong>{' '}
            ({EDITOR_ROLE}). Each state page shows the editor byline and the date it was last verified.
            If a page has not been re-checked recently, that date will show it.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">5. Update Schedule</h2>
          <p>
            Calendars are reviewed weekly during festival and election seasons, and whenever a state
            publishes a new order. When a new notification appears, we update the affected state page
            and change the date label from expected to official.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">6. Corrections</h2>
          <p>
            Accuracy matters more than volume. If you find a wrong date, a missing municipal closure,
            or an outdated rule, email{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-amber-400 underline hover:text-white">
              {CONTACT_EMAIL}
            </a>{' '}
            with the state, date, and a link to the official notice if you have one. We aim to review
            reports within 48 hours, and we correct the page rather than deleting the evidence of the
            change.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">7. Independence and Funding</h2>
          <p>
            DryCheck India is independent and not affiliated with any government department, liquor
            company, or retail chain. The site may display third-party advertising; advertising has no
            influence on which dates we publish or how we label them. See our{' '}
            <Link href="/advertising-disclosure" className="text-amber-400 underline hover:text-white">
              Advertising Disclosure
            </Link>
            .
          </p>
        </section>

        <div className="pt-5 border-t border-neutral-800 text-xs text-neutral-400 flex items-center justify-between">
          <Link href="/about" className="text-amber-400 hover:underline min-h-[44px] inline-flex items-center">
            &larr; About DryCheck India
          </Link>
          <Link href="/disclaimer" className="text-neutral-400 hover:text-white min-h-[44px] inline-flex items-center">
            Disclaimer &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}