import { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import HeroAnswer from '@/components/HeroAnswer';
import StateCalendar from '@/components/StateCalendar';
import Disclaimer from '@/components/Disclaimer';
import AdSlot from '@/components/AdSlot';
import JsonLd from '@/components/JsonLd';
import {
  getAllStates,
  getStateBySlug,
  getTodayIST,
  getTomorrowIST,
  getStatus,
  getStatusHeadline,
  getEntriesForStateOnDate,
  getEntryStatusLabel,
  getNextDryDays,
  getDeterministicSecondaryLine,
  formatDateDisplay,
  dateToSlug,
  PARTIAL_PROHIBITION_LABEL,
  getStateMajorCities,
  getStateExciseTimings,
  getStatePageTitle,
  getStateDescription,
  STATE_H1_ALIASES,
  type PublicStatus,
} from '@/lib/dryday';
import { getPublicDataset } from '@/lib/public-drydays';
import { getPublishedGuidesByState } from '@/lib/guides';
import { getStateExciseProfile } from '@/lib/state-excise-profiles';
import {
  Calendar,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Scale,
  MapPin,
  HelpCircle as QuestionIcon,
  CheckCircle,
  Clock,
  BookOpen,
  Store,
  Beer,
  Truck,
  FileText,
  Navigation,
  ShieldAlert,
} from 'lucide-react';

export const revalidate = 1800;

export function generateStaticParams() {
  return getAllStates().map((state) => ({ 'state-slug': state.slug }));
}

interface Props {
  params: Promise<{
    'state-slug': string;
  }>;
}

const SITE_URL = 'https://drycheck.in';

// 30-minute ISR pre-renders all 36 states/UTs at the edge while keeping IST rollovers fresh

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { 'state-slug': slug } = await params;
  if (slug.includes('search_term_string') || slug.startsWith('{')) {
    redirect('/');
  }
  const state = getStateBySlug(slug);

  if (!state) {
    return {
      title: 'State Not Found',
    };
  }

  const todayIST = getTodayIST();
  const title = getStatePageTitle(state.slug, state.name, todayIST);
  const description = getStateDescription(state.name, state.slug);
  const canonicalUrl = `${SITE_URL}/india/${state.slug}`;
  const fullTitle = `${title} | DryCheck India`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: canonicalUrl,
      type: 'article',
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
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
    },
  };
}

export default async function StatePage({ params }: Props) {
  const { 'state-slug': slug } = await params;
  if (slug.includes('search_term_string') || slug.startsWith('{')) {
    redirect('/');
  }
  const state = getStateBySlug(slug);

  if (!state) {
    notFound();
  }

  const publishedGuides = getPublishedGuidesByState(state.slug);
  const exciseProfile = getStateExciseProfile(state.slug);

  const dataset = await getPublicDataset();
  const entries = dataset.entries;
  const todayIST = getTodayIST();
  const tomorrowIST = getTomorrowIST();

  const isProhibition = state.regime === 'prohibition';
  const isPartialProhibition = state.regime === 'partial-prohibition';

  const todayStatus: PublicStatus = getStatus(state.slug, todayIST, entries);
  const tomorrowStatus: PublicStatus = getStatus(state.slug, tomorrowIST, entries);

  const todayEntry = getEntriesForStateOnDate(state.slug, todayIST, entries)[0];
  const tomorrowEntry = getEntriesForStateOnDate(state.slug, tomorrowIST, entries)[0];

  const heroAnswer = isProhibition
    ? 'Always'
    : todayStatus === 'maybe'
    ? 'Likely dry day (not yet announced)'
    : getStatusHeadline(todayStatus, todayIST, todayIST, state.slug);

  const todayBadge = isProhibition
    ? 'Always'
    : todayStatus === 'dry'
    ? 'Yes'
    : todayStatus === 'maybe'
    ? 'Likely dry'
    : 'No';

  const secondaryLine = isProhibition
    ? `Total statutory prohibition in ${state.name}. Alcohol is prohibited 365 days a year.`
    : getDeterministicSecondaryLine(todayStatus, tomorrowStatus, `${todayIST}-${state.slug}`);

  const next30Days = isProhibition ? [] : getNextDryDays(state.slug, todayIST, 30, entries);

  const allEntries = entries.filter(
    (e) => e.state === state.slug || e.state === 'all'
  );

  const majorCities = getStateMajorCities(state.slug);
  const timingInfo = getStateExciseTimings(state.slug);

  const formattedToday = formatDateDisplay(todayIST, { showDayOfWeek: true });
  const formattedTomorrow = formatDateDisplay(tomorrowIST, { showDayOfWeek: true });

  // 5 Nearby or popular states for internal links
  const nearbySlugs = state.nearby || ['delhi', 'maharashtra', 'goa', 'kerala', 'karnataka'];
  const nearbyStates = nearbySlugs
    .map((s) => getStateBySlug(s))
    .filter((s): s is NonNullable<typeof s> => Boolean(s))
    .slice(0, 5);

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: SITE_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'States & UTs',
        item: `${SITE_URL}/states`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: state.name,
        item: `${SITE_URL}/india/${state.slug}`,
      },
    ],
  };

  const bespokeFaqItems = (exciseProfile?.bespokeFaqs || []).map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.answer,
    },
  }));

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `Is today a dry day in ${state.name}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: isProhibition
            ? `Yes, ${state.name} observes complete statewide statutory prohibition. Every day is a dry day.`
            : todayStatus === 'dry'
            ? `Yes, today (${formattedToday}) is a dry day in ${state.name}${todayEntry ? ` (${getEntryStatusLabel(todayEntry.status)}: ${todayEntry.reason})` : ''}.`
            : todayStatus === 'maybe'
            ? `Likely dry day (not yet announced) in ${state.name}. ${todayEntry?.sourceNote || 'Official order pending.'}`
            : `No, today is not a scheduled dry day in ${state.name}. Licensed retail vendors operate during normal trading hours.`,
        },
      },
      {
        '@type': 'Question',
        name: `Are wine shops and thekas open today in ${state.name}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: isProhibition
            ? `No, ${state.name} is a statutory prohibition state. Wine shops and thekas are permanently closed.`
            : todayStatus === 'dry'
            ? `No, retail wine shops and thekas in ${state.name} are closed today (${formattedToday}).`
            : todayStatus === 'maybe'
            ? `Likely dry day (not yet announced) in ${state.name}; confirm with your local shop or state excise department.`
            : `Yes, licensed retail wine shops and thekas in ${state.name} operate today (${formattedToday}) during standard excise hours (${timingInfo.retailHours}).`,
        },
      },
      ...bespokeFaqItems,
      {
        '@type': 'Question',
        name: `Kya aaj ${state.name} me theka ya wine shop khula hai? (Is wine shop open today?)`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: isProhibition
            ? `Nahi, ${state.name} ek statutory prohibition (sharab-bandi) state hai. Yahan theke aur wine shops hamesha band rehte hain.`
            : todayStatus === 'dry'
            ? `Nahi, aaj (${formattedToday}) ${state.name} me dry day hone ke karan retail theke aur wine shops band hain.`
            : todayStatus === 'maybe'
            ? `Aaj (${formattedToday}) ${state.name} me likely dry day hai (official order abhi announce nahi hua hai).`
            : `Haan, aaj (${formattedToday}) ${state.name} me koi dry day nahi hai. Sabhi licensed theke aur wine shops apne nirdharit samay (${timingInfo.retailHours}) par khule hain.`,
        },
      },
      {
        '@type': 'Question',
        name: `Kya kal ${state.name} me dry day hai ya theka band rahega?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: isProhibition
            ? `${state.name} me complete prohibition lagu hai.`
            : tomorrowStatus === 'dry'
            ? `Haan, kal (${formattedTomorrow}) ${state.name} me dry day hai aur retail theke band rahenge.`
            : tomorrowStatus === 'maybe'
            ? `Kal (${formattedTomorrow}) ${state.name} me likely dry day hai (official order abhi announce nahi hua hai).`
            : `Nahi, kal (${formattedTomorrow}) ${state.name} me koi dry day schedule nahi hai. Sabhi retail wine shops regular timings par khule rahenge.`,
        },
      },
    ],
  };

  const tomorrowBadge = isProhibition
    ? 'Always Dry'
    : tomorrowStatus === 'dry'
    ? 'Dry'
    : tomorrowStatus === 'maybe'
    ? 'Likely dry'
    : 'Open';

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={faqSchema} />

      <div className="mx-auto w-full max-w-4xl px-3 sm:px-6 pt-1 pb-16">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="my-2 flex items-center text-xs text-neutral-400">
          <Link href="/" className="hover:text-white transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 mx-1.5 text-neutral-600" />
          <Link href="/states" className="hover:text-white transition-colors">
            States &amp; UTs
          </Link>
          <ChevronRight className="h-3.5 w-3.5 mx-1.5 text-neutral-600" />
          <span className="text-amber-400 font-medium">{state.name}</span>
        </nav>

        <AdSlot id={`state-top-${state.slug}`} />

        {/* Hero Section with clear H1 */}
        <HeroAnswer
          headline={`Is today a dry day in ${state.name}${STATE_H1_ALIASES[state.slug] || ''}?`}
          answer={heroAnswer}
          statusType={todayStatus === 'unavailable' ? 'not_dry' : todayStatus}
          secondaryLine={secondaryLine}
          todayDateIST={todayIST}
          tomorrowDateIST={tomorrowIST}
          contextTitle={`${state.name} (${state.region})`}
          prohibitionNote={state.prohibitionNote}
          stateSlug={state.slug}
        />

        {isPartialProhibition && (
          <div className="my-3 flex items-center justify-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-950/50 border border-amber-800/60 text-xs text-amber-200 font-medium text-center">
              <ShieldAlert className="h-3.5 w-3.5 text-amber-400 shrink-0" />
              <span>{PARTIAL_PROHIBITION_LABEL}</span>
            </div>
          </div>
        )}

        {/* Last Checked Badge */}
        {state.lastVerified && (
          <div className="my-3 flex items-center justify-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-900 border border-neutral-800 text-xs text-neutral-400">
              <Clock className="h-3 w-3 text-amber-400" />
              <span>
                Last checked: <strong className="text-neutral-200">{state.lastVerified}</strong> (IST)
              </span>
            </div>
          </div>
        )}

        {/* Today & Tomorrow Quick Comparison Cards */}
        <div className="my-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-neutral-400">
                Today &bull; {formattedToday}
              </span>
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                  todayStatus === 'dry'
                    ? 'bg-rose-950/70 text-rose-300 border-rose-800/60'
                    : todayStatus === 'maybe'
                    ? 'bg-amber-950/70 text-amber-300 border-amber-800/60'
                    : 'bg-emerald-950/70 text-emerald-300 border-emerald-800/60'
                }`}
              >
                {todayBadge}
              </span>
            </div>
            <p className="mt-2 text-xs sm:text-sm text-neutral-200">
              {isProhibition
                ? 'Total statutory prohibition in effect. Retail liquor stores do not operate.'
                : todayStatus === 'dry' && todayEntry
                ? `${todayEntry.reason} — ${getEntryStatusLabel(todayEntry.status)}${todayEntry.status === 'reported' && todayEntry.sourcePublisher ? ` (${todayEntry.sourcePublisher})` : ''}.`
                : todayStatus === 'dry'
                ? 'Liquor retail shops and bars are closed under state excise rules.'
                : todayStatus === 'maybe'
                ? `Likely dry day (not yet announced)${todayEntry?.reason ? ` — ${todayEntry.reason}` : ''}.${todayEntry?.sourceNote ? ` ${todayEntry.sourceNote}` : ''}`
                : 'No scheduled dry day for this date.'}
            </p>
            {!isProhibition && todayStatus === 'dry' && todayEntry?.sourceUrl && (
              <a
                href={todayEntry.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs text-amber-400 hover:underline"
              >
                <span>
                  {todayEntry.status === 'reported' && todayEntry.sourcePublisher
                    ? todayEntry.sourcePublisher
                    : 'View source'}
                </span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>

          <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-neutral-400">
                Tomorrow &bull; {formattedTomorrow}
              </span>
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                  isProhibition || tomorrowStatus === 'dry'
                    ? 'bg-rose-950/70 text-rose-300 border-rose-800/60'
                    : tomorrowStatus === 'maybe'
                    ? 'bg-amber-950/70 text-amber-300 border-amber-800/60'
                    : 'bg-emerald-950/70 text-emerald-300 border-emerald-800/60'
                }`}
              >
                {tomorrowBadge}
              </span>
            </div>
            <p className="mt-2 text-xs sm:text-sm text-neutral-200">
              {isProhibition
                ? 'Total statutory prohibition remains actively enforced year-round.'
                : tomorrowStatus === 'dry' && tomorrowEntry
                ? `${tomorrowEntry.reason} — ${getEntryStatusLabel(tomorrowEntry.status)}${tomorrowEntry.status === 'reported' && tomorrowEntry.sourcePublisher ? ` (${tomorrowEntry.sourcePublisher})` : ''}.`
                : tomorrowStatus === 'dry'
                ? 'Dry day closure scheduled for tomorrow.'
                : tomorrowStatus === 'maybe'
                ? `Likely dry day (not yet announced)${tomorrowEntry?.reason ? ` — ${tomorrowEntry.reason}` : ''}.${tomorrowEntry?.sourceNote ? ` ${tomorrowEntry.sourceNote}` : ''}`
                : 'No dry day order scheduled for tomorrow.'}
            </p>
            {!isProhibition && tomorrowStatus === 'dry' && tomorrowEntry?.sourceUrl && (
              <a
                href={tomorrowEntry.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs text-amber-400 hover:underline"
              >
                <span>
                  {tomorrowEntry.status === 'reported' && tomorrowEntry.sourcePublisher
                    ? tomorrowEntry.sourcePublisher
                    : 'View source'}
                </span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>

        {/* Retail Theka & Bar Operating Hours Card (hidden for prohibition states) */}
        {!isProhibition && (
          <section className="my-4 rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800/80">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Store className="h-4 w-4 text-amber-400" />
                <span>Liquor Store &amp; Bar Operating Hours &bull; {state.name}</span>
              </div>
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                  todayStatus === 'dry'
                    ? 'bg-rose-950/70 text-rose-300 border-rose-800/60'
                    : todayStatus === 'maybe'
                    ? 'bg-amber-950/70 text-amber-300 border-amber-800/60'
                    : 'bg-emerald-950/70 text-emerald-300 border-emerald-800/60'
                }`}
              >
                {todayStatus === 'dry'
                  ? 'Thekas Closed Today'
                  : todayStatus === 'maybe'
                  ? 'Likely Closed Today'
                  : 'Thekas Open Today'}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-neutral-950/80 border border-neutral-800/80">
                <span className="text-neutral-400 block text-[11px]">Retail Wine Shop / Theka Hours</span>
                <span className="font-semibold text-white mt-1 block text-xs sm:text-sm">
                  {timingInfo.retailHours}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-neutral-950/80 border border-neutral-800/80">
                <span className="text-neutral-400 block text-[11px]">Bar &amp; Restaurant Timings</span>
                <span className="font-semibold text-white mt-1 block text-xs sm:text-sm">
                  {timingInfo.barHours}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-neutral-950/80 border border-neutral-800/80">
                <span className="text-neutral-400 block text-[11px]">Statutory Legal Drinking Age</span>
                <span className="font-semibold text-amber-400 mt-1 block text-xs sm:text-sm">
                  {timingInfo.legalAge} Years Minimum
                </span>
              </div>
            </div>

            {timingInfo.notes && (
              <p className="mt-2.5 text-[11px] text-neutral-400 italic">
                * Note: {timingInfo.notes}
              </p>
            )}
          </section>
        )}

        {/* Next 30 Days List */}
        {!isProhibition && (
          <section className="my-6 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-5">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-amber-400" />
                  <span>Next 30 Days in {state.name}</span>
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Upcoming closures from {formattedToday}
                </p>
              </div>
              <span className="text-xs font-mono text-neutral-400">
                {`${next30Days.length} ${next30Days.length === 1 ? 'date' : 'dates'}`}
              </span>
            </div>

            {next30Days.length === 0 ? (
              <div className="mt-3 p-4 rounded-xl border border-neutral-800 bg-neutral-950/40 text-center text-xs text-neutral-400">
                <ShieldCheck className="h-5 w-5 text-emerald-400 mx-auto mb-1.5" />
                {`No dry days scheduled for ${state.name} in the next 30 days.`}
              </div>
            ) : (
              <div className="mt-3 space-y-2">
                {next30Days.map((entry, idx) => {
                  const isExpected = entry.status === 'expected' || entry.status === 'pending';
                  const isReported = entry.status === 'reported';
                  const isLocal = entry.type === 'local';
                  const statusLabel = getEntryStatusLabel(entry.status);

                  return (
                    <div
                      key={`${entry.date}-${idx}`}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl border border-neutral-800 bg-neutral-950 hover:border-neutral-700 transition-colors gap-2"
                    >
                      <div className="flex items-start sm:items-center gap-3">
                        <span className="text-xs font-mono px-2.5 py-1 rounded-md bg-neutral-900 border border-neutral-800 text-amber-400 shrink-0 font-bold">
                          {formatDateDisplay(entry.date, { showDayOfWeek: true, fullMonth: false })}
                        </span>
                        <div>
                          <Link
                            href={`/dry-days/${dateToSlug(entry.date)}`}
                            className="text-xs sm:text-sm font-semibold text-white hover:text-amber-400 transition-colors"
                          >
                            {entry.reason}
                          </Link>
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-400 mt-0.5">
                            <span>
                              {isLocal
                                ? `Partial${entry.locality ? `: ${entry.locality}` : ''}`
                                : 'Statewide'}
                            </span>
                            {entry.hours && (
                              <>
                                <span>&bull;</span>
                                <span>{entry.hours}</span>
                              </>
                            )}
                            <span>&bull;</span>
                            {isExpected ? (
                              <span className="text-amber-400 font-medium">{statusLabel}</span>
                            ) : isReported ? (
                              <span className="text-rose-300 font-medium">
                                {statusLabel}
                                {entry.sourcePublisher ? ` (${entry.sourcePublisher})` : ''}
                              </span>
                            ) : (
                              <span className="text-rose-400 font-medium">{statusLabel}</span>
                            )}
                          </div>
                          {isExpected && entry.sourceNote && (
                            <p className="text-[11px] text-neutral-400 mt-1">{entry.sourceNote}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 justify-end text-xs">
                        {!isExpected && entry.sourceUrl ? (
                          <a
                            href={entry.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-amber-400 hover:underline min-h-[36px] px-2"
                          >
                            <span>
                              {isReported && entry.sourcePublisher
                                ? entry.sourcePublisher
                                : 'Source'}
                            </span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Rolling 12-Month Calendar Grid */}
        <StateCalendar
          stateName={state.name}
          stateSlug={state.slug}
          entries={allEntries}
          prohibition={isProhibition}
        />

        <Disclaimer />

        {/* Internal links to 5 nearby or popular states */}
        <section className="my-6 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-5">
          <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2 mb-3">
            <MapPin className="h-4 w-4 text-amber-400" />
            <span>Check Nearby &amp; Neighboring States</span>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {nearbyStates.map((nb) => {
              const nbStatus: PublicStatus = getStatus(nb.slug, todayIST, entries);
              const nbLabel = nb.prohibition
                ? 'Always Dry'
                : nbStatus === 'dry'
                ? 'Dry Today'
                : nbStatus === 'maybe'
                ? 'Likely Dry'
                : 'Open Today';

              return (
                <Link
                  key={nb.slug}
                  href={`/india/${nb.slug}`}
                  className="flex flex-col justify-between p-3 rounded-xl border border-neutral-800 bg-neutral-950/80 hover:border-amber-500/50 hover:bg-neutral-900 transition-all min-h-[56px] group"
                >
                  <span className="text-xs font-semibold text-neutral-200 group-hover:text-amber-400 truncate">
                    {nb.name}
                  </span>
                  <span
                    className={`text-[10px] font-mono mt-1 ${
                      nb.prohibition || nbStatus === 'dry'
                        ? 'text-rose-400'
                        : nbStatus === 'maybe'
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                    }`}
                  >
                    {nbLabel} &rarr;
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* State Excise Regulations & Complete Legal Guide */}
        <section className="my-6 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-neutral-800 mb-4 gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <Scale className="h-5 w-5 text-amber-400" />
                <span>Excise Policy &amp; Complete Legal Guide &bull; {state.name}</span>
              </h2>
              <p className="text-xs text-neutral-400 mt-1">
                Statutory framework, licensing categories, border transit, and delivery rules compiled from state excise rules.
              </p>
            </div>
            {exciseProfile && (
              <span className="text-[11px] font-mono px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 self-start sm:self-auto font-medium">
                {exciseProfile.retailModel}
              </span>
            )}
          </div>

          <div className="text-xs sm:text-sm text-neutral-300 space-y-5 leading-relaxed">
            {exciseProfile ? (
              <>
                {/* 1. Statutory Summary & Governance */}
                <div>
                  <h3 className="text-xs font-mono uppercase tracking-wider text-amber-400 mb-1.5 flex items-center gap-1.5 font-semibold">
                    <FileText className="h-3.5 w-3.5" />
                    <span>Statutory Governance &amp; Administration</span>
                  </h3>
                  <p>{exciseProfile.statutorySummary}</p>
                  {exciseProfile.historyAndPolicy && (
                    <p className="mt-2 text-neutral-400 text-xs">
                      {exciseProfile.historyAndPolicy}
                    </p>
                  )}
                </div>

                {/* Authority & Legal Act Box */}
                <div className="p-3.5 rounded-xl bg-neutral-950/90 border border-neutral-800 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-amber-400 font-semibold block">Governing Act / Legislation:</span>
                    <span className="text-neutral-200">{exciseProfile.actName}</span>
                  </div>
                  <div>
                    <span className="text-amber-400 font-semibold block">Regulatory Authority:</span>
                    <span className="text-neutral-200">{exciseProfile.regulatoryAuthority}</span>
                  </div>
                </div>

                {/* 2. Retail Distribution & License Categories */}
                {exciseProfile.retailAndLicensingDetails && (
                  <div>
                    <h3 className="text-xs font-mono uppercase tracking-wider text-amber-400 mb-1.5 flex items-center gap-1.5 font-semibold">
                      <Store className="h-3.5 w-3.5" />
                      <span>Retail Distribution &amp; Commercial Licensing</span>
                    </h3>
                    <p>{exciseProfile.retailAndLicensingDetails}</p>

                    {exciseProfile.licenseCategories && exciseProfile.licenseCategories.length > 0 && (
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {exciseProfile.licenseCategories.map((lic, idx) => (
                          <div
                            key={idx}
                            className="p-3 rounded-xl bg-neutral-950/80 border border-neutral-800/80 space-y-1"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-[11px] font-bold text-amber-400 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20">
                                {lic.code}
                              </span>
                              <span className="text-[11px] font-semibold text-neutral-200 truncate ml-2">
                                {lic.name}
                              </span>
                            </div>
                            <p className="text-[11px] text-neutral-400 leading-normal">
                              {lic.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 3. Interstate Transit, Airport Baggage & Check-Posts */}
                <div>
                  <h3 className="text-xs font-mono uppercase tracking-wider text-amber-400 mb-1.5 flex items-center gap-1.5 font-semibold">
                    <Navigation className="h-3.5 w-3.5" />
                    <span>Interstate Border Transit &amp; Traveler Baggage Rules</span>
                  </h3>
                  <p>{exciseProfile.interstateTransitGuidance}</p>
                  <p className="mt-1.5 text-neutral-400 text-xs">
                    <strong className="text-neutral-300">Domestic Quota Limit:</strong> {exciseProfile.transitAndPossessionRule}
                  </p>
                </div>

                {/* 4. Online Delivery & E-Commerce Policy */}
                <div>
                  <h3 className="text-xs font-mono uppercase tracking-wider text-amber-400 mb-1.5 flex items-center gap-1.5 font-semibold">
                    <Truck className="h-3.5 w-3.5" />
                    <span>Online Liquor Delivery &amp; App Ordering Legality</span>
                  </h3>
                  <p>{exciseProfile.onlineDeliveryPolicy}</p>
                </div>

                {/* 5. District, Municipal & Sacred Pilgrimage Nuances */}
                {exciseProfile.districtAndCityNuances && (
                  <div>
                    <h3 className="text-xs font-mono uppercase tracking-wider text-amber-400 mb-1.5 flex items-center gap-1.5 font-semibold">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>District Nuances, Tourist Corridors &amp; Holy Town Zones</span>
                    </h3>
                    <p>{exciseProfile.districtAndCityNuances}</p>
                  </div>
                )}

                {/* 6. Standing Gazette Closures & Election Curfews */}
                <div>
                  <h3 className="text-xs font-mono uppercase tracking-wider text-amber-400 mb-1.5 flex items-center gap-1.5 font-semibold">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Gazetted Dry Days &amp; Election Curfews</span>
                  </h3>
                  <p>{exciseProfile.standingDryDaysSummary}</p>
                  <p className="mt-1.5 text-neutral-400 text-xs">
                    National holidays (26 January, 15 August, and 2 October) are mandatory pan-India dry days. In addition, under Section 135C of the Representation of the People Act, 1951, a mandatory 48-hour dry curfew ending with the hour fixed for the conclusion of poll is enforced during legislative assembly and parliamentary elections across polling constituencies.
                  </p>
                </div>

                {/* Penalties & Legal Disclaimer */}
                <div className="p-3 rounded-xl bg-rose-950/20 border border-rose-900/40 text-rose-200 text-xs flex items-start gap-2">
                  <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-rose-300 block font-semibold mb-0.5">Enforcement &amp; Legal Compliance Notice:</strong>
                    <span>{exciseProfile.penaltiesNotice}</span>
                  </div>
                </div>
              </>
            ) : state.prohibition ? (
              <p>
                {state.name} is under statutory alcohol prohibition. The possession, sale, transport, and consumption of liquor is prohibited by law.
              </p>
            ) : (
              <p>
                In {state.name}, dry days and sale restrictions are notified by state excise authorities. On notified dates, licensed retail liquor shops and commercial establishments remain closed in accordance with official orders.
              </p>
            )}
            <p className="text-neutral-400 text-xs">
              National holidays (26 January, 15 August, and 2 October) are mandatory pan-India dry days. In addition, 48-hour dry curfews are enforced prior to election voting in designated constituencies.
            </p>
            {state.slug === 'kerala' && (
              <p className="text-xs text-neutral-300 pt-1">
                For detailed legal analysis of election-related alcohol closures in Kerala, read our guide:{' '}
                <Link
                  href="/guides/kerala-dry-days-2026"
                  className="text-amber-400 underline font-medium hover:text-white"
                >
                  Learn more about Kerala&apos;s 2026 election dry-day order, including the official dates and restrictions
                </Link>
                .
              </p>
            )}
            {state.slug === 'uttar-pradesh' && (
              <p className="text-xs text-neutral-300 pt-1">
                For detailed rules on upcoming festival closures, shop operating hours, and interstate limits, read our guide:{' '}
                <Link
                  href="/guides/uttar-pradesh-dry-days-2026"
                  className="text-amber-400 underline font-medium hover:text-white"
                >
                  Uttar Pradesh Dry Days 2026: Upcoming Dates, Rules &amp; Liquor Timings
                </Link>
                .
              </p>
            )}
            {state.slug === 'delhi' && (
              <p className="text-xs text-neutral-300 pt-1">
                For detailed rules on standing dry days, 10 PM government vend timings, and Gurugram/Noida border transit limits, read our guide:{' '}
                <Link
                  href="/guides/delhi-dry-days-2026"
                  className="text-amber-400 underline font-medium hover:text-white"
                >
                  Delhi Dry Days 2026: Official Calendar, Theka Timings &amp; NCR Rules
                </Link>
                .
              </p>
            )}
            {state.slug === 'maharashtra' && (
              <p className="text-xs text-neutral-300 pt-1">
                For detailed Mumbai and Pune festival closures, Kartiki Ekadashi, and Wardha/Gadchiroli prohibition rules, read our guide:{' '}
                <Link
                  href="/guides/maharashtra-dry-days-2026"
                  className="text-amber-400 underline font-medium hover:text-white"
                >
                  Maharashtra Dry Days 2026: Mumbai &amp; Pune Calendar, Local Bans &amp; Rules
                </Link>
                .
              </p>
            )}
            {state.slug === 'karnataka' && (
              <p className="text-xs text-neutral-300 pt-1">
                For detailed rules on Kannada Rajyotsava (1 Nov), Bengaluru pub timings, and CL-2 retail hours, read our guide:{' '}
                <Link
                  href="/guides/karnataka-dry-days-2026"
                  className="text-amber-400 underline font-medium hover:text-white"
                >
                  Karnataka Dry Days 2026: Kannada Rajyotsava (1 Nov), Bengaluru Timings &amp; Rules
                </Link>
                .
              </p>
            )}
            {state.slug === 'rajasthan' && (
              <p className="text-xs text-neutral-300 pt-1">
                For detailed rules on the strict 8 PM wine shop curfew, Jaipur/Jodhpur dates, and Mount Abu tourist limits, read our guide:{' '}
                <Link
                  href="/guides/rajasthan-dry-days-2026"
                  className="text-amber-400 underline font-medium hover:text-white"
                >
                  Rajasthan Dry Days 2026: Official Dates, 8 PM Theka Rules &amp; City List
                </Link>
                .
              </p>
            )}
            {state.slug === 'gujarat' && (
              <p className="text-xs text-neutral-300 pt-1">
                For complete legal details on Gujarat visitor liquor permits, GIFT City dining rules, and national prohibition laws, read our guide:{' '}
                <Link
                  href="/guides/dry-states-in-india-2026"
                  className="text-amber-400 underline font-medium hover:text-white"
                >
                  Dry States in India 2026: Complete List of Prohibition States vs Open States
                </Link>
                .
              </p>
            )}
            {state.slug === 'bihar' && (
              <p className="text-xs text-neutral-300 pt-1">
                For statutory context on Bihar&apos;s 2016 total prohibition act, interstate transit penalties, and the national dry states list, read our guide:{' '}
                <Link
                  href="/guides/dry-states-in-india-2026"
                  className="text-amber-400 underline font-medium hover:text-white"
                >
                  Dry States in India 2026: Complete List of Prohibition States vs Open States
                </Link>
                .
              </p>
            )}
            {state.slug === 'west-bengal' && (
              <p className="text-xs text-neutral-300 pt-1">
                For detailed rules on Kolkata retail shop timings, Durga Puja/Bijoya Dashami closures, and December/Christmas party rules, read our guide:{' '}
                <Link
                  href="/guides/west-bengal-dry-days-2026"
                  className="text-amber-400 underline font-medium hover:text-white"
                >
                  West Bengal Dry Days 2026: Official Calendar, Kolkata Rules &amp; December Guidelines
                </Link>
                .
              </p>
            )}
            {state.slug === 'goa' && (
              <p className="text-xs text-neutral-300 pt-1">
                For detailed rules on Goa excise permits, beach shack closing hours, and the strict 2-bottle border transit limit, read our guide:{' '}
                <Link
                  href="/guides/goa-dry-days-and-liquor-rules"
                  className="text-amber-400 underline font-medium hover:text-white"
                >
                  Goa Dry Days, Wine Shop Timings, Permit Rules &amp; 2-Bottle Border Limit
                </Link>
                .
              </p>
            )}
            {state.slug === 'punjab' && (
              <p className="text-xs text-neutral-300 pt-1">
                For detailed rules on Punjab retail vends, 10 PM operating limits, and Chandigarh border transit rules, read our guide:{' '}
                <Link
                  href="/guides/punjab-dry-days-and-liquor-timings"
                  className="text-amber-400 underline font-medium hover:text-white"
                >
                  Punjab Dry Days 2026: Vend Timings, Official Calendar &amp; Chandigarh Border Rules
                </Link>
                .
              </p>
            )}
            {(state.slug === 'punjab' || state.slug === 'haryana' || state.slug === 'chandigarh') && (
              <p className="text-xs text-neutral-300 pt-1">
                For detailed rules on Guru Nanak Jayanti (24 Nov), Punjab Excise Act vends closure, and Chandigarh border rules, read our guide:{' '}
                <Link
                  href="/guides/guru-nanak-jayanti-2026-dry-day"
                  className="text-amber-400 underline font-medium hover:text-white"
                >
                  Guru Nanak Jayanti 2026 Dry Day: State Rules &amp; Liquor Vend Closures (24 Nov)
                </Link>
                .
              </p>
            )}
            <div className="text-xs text-neutral-400 pt-2 border-t border-neutral-800/60 mt-3 space-y-1.5">
              <p className="font-medium text-neutral-300">
                Planning ahead for upcoming festival dates and year-end celebrations? Check our editorial guides:
              </p>
              <ul className="list-disc list-inside space-y-1 text-neutral-300">
                <li>
                  <Link
                    href="/guides/november-dry-days-2026"
                    className="text-amber-400 underline font-medium hover:text-white"
                  >
                    November Dry Days 2026: All-India Calendar
                  </Link>{' '}
                  &bull; Statewide dry day schedules
                </li>
                <li>
                  <Link
                    href="/guides/guru-nanak-jayanti-2026-dry-day"
                    className="text-amber-400 underline font-medium hover:text-white"
                  >
                    Guru Nanak Jayanti 2026 Dry Day (24 Nov)
                  </Link>{' '}
                  &bull; Northern states, Punjab &amp; NCR vend closures
                </li>
                <li>
                  <Link
                    href="/guides/christmas-2026-dry-day"
                    className="text-amber-400 underline font-medium hover:text-white"
                  >
                    Christmas 2026 Dry Day Guide (25 Dec)
                  </Link>{' '}
                  &bull; Goa, Mumbai, Meghalaya &amp; nationwide theka rules
                </li>
                <li>
                  <Link
                    href="/guides/new-year-2027-dry-day"
                    className="text-amber-400 underline font-medium hover:text-white"
                  >
                    New Year 2027 Dry Day &amp; Party Guide (31 Dec &ndash; 1 Jan)
                  </Link>{' '}
                  &bull; Late-night pub extensions &amp; 1-Day event permits
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Major Cities & Districts Covered */}
        {majorCities.length > 0 && (
          <section className="my-6 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-5">
            <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2 mb-2">
              <MapPin className="h-4 w-4 text-amber-400" />
              <span>Districts &amp; Major Cities Covered in {state.name}</span>
            </h2>
            <p className="text-xs text-neutral-300 mb-3 leading-relaxed">
              Official dry-day notifications, festival closures, and operating hours in {state.name} apply across all municipal corporations, revenue districts, and urban centres, including:
            </p>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {majorCities.map((city) => (
                <span
                  key={city}
                  className="px-2.5 py-1 rounded-lg bg-neutral-950 border border-neutral-800 text-neutral-300 text-xs font-medium"
                >
                  {city}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-neutral-400">
              Whether you are checking if wine shops or thekas are open today in {majorCities.slice(0, 3).join(', ')}, or other towns, confirm locally with your licensed shop or {state.name} Excise Department before making plans.
            </p>
          </section>
        )}

        {/* State Regulatory Guides Section */}
        {publishedGuides.length > 0 && (
          <section className="my-6 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-5">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800 mb-3">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-amber-400" />
                  <span>State &amp; Election Guides &bull; {state.name}</span>
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Legal overview of excise orders, polling restrictions, and retail policies for {state.name}.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {publishedGuides.map((guide) => (
                <div
                  key={guide.slug}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-neutral-800/80 bg-neutral-950 hover:border-amber-500/50 transition-colors gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        State Guide
                      </span>
                      {guide.isHistorical && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-900 text-neutral-400 border border-neutral-800">
                          Historical Order
                        </span>
                      )}
                    </div>
                    <Link
                      href={`/guides/${guide.slug}`}
                      className="text-xs sm:text-sm font-semibold text-white hover:text-amber-400 transition-colors block"
                    >
                      {guide.title}
                    </Link>
                    <p className="text-xs text-neutral-400 leading-relaxed">
                      {guide.excerpt || guide.metaDescription}
                    </p>
                  </div>
                  <Link
                    href={`/guides/${guide.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400 hover:underline shrink-0 min-h-[44px]"
                  >
                    <span>Read Guide</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* FAQs Section */}
        <section className="my-6 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-5">
          <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2 mb-3">
            <QuestionIcon className="h-4 w-4 text-amber-400" />
            <span>Frequently Asked Questions &bull; {state.name}</span>
          </h2>

          <div className="space-y-2.5">
            {faqSchema.mainEntity.map((faq, index) => (
              <div
                key={index}
                className="rounded-xl border border-neutral-800/80 bg-neutral-950/70 p-3.5"
              >
                <h3 className="text-xs sm:text-sm font-semibold text-neutral-100 flex items-center gap-2">
                  <span className="text-amber-400 font-mono">Q.</span>
                  {faq.name}
                </h3>
                <p className="mt-1.5 text-xs text-neutral-300 leading-relaxed pl-5">
                  {faq.acceptedAnswer.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Other states links */}
        <div className="my-6 pt-4 border-t border-neutral-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-400">
          <Link
            href="/"
            className="text-amber-400 hover:underline min-h-[44px] flex items-center"
          >
            &larr; Back to Nationwide Overview
          </Link>
          <Link
            href="/states"
            className="hover:text-white transition-colors min-h-[44px] flex items-center"
          >
            All 36 States &amp; UTs &rarr;
          </Link>
        </div>

        <AdSlot id={`state-bottom-${state.slug}`} />
      </div>
    </>
  );
}
