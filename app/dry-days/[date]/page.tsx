import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import AdSlot from '@/components/AdSlot';
import JsonLd from '@/components/JsonLd';
import Disclaimer from '@/components/Disclaimer';
import { getAllStates as getAllStaticStates, getStatesDryOn } from '@/data/index';
import {
  slugToDate,
  dateToSlug,
  formatDateDisplay,
  getStatusHeadline,
  getStateBySlug,
  getEntryStatusLabel,
  isDatePageIndexable,
} from '@/lib/dryday';
import { getPublicDataset, getPublicEntries } from '@/lib/public-drydays';
import {
  Calendar,
  ChevronRight,
  ExternalLink,
  AlertTriangle,
  MapPin,
  Scale,
  HelpCircle as QuestionIcon,
} from 'lucide-react';

export const revalidate = 1800;

export async function generateStaticParams() {
  const entries = await getPublicEntries();
  const uniqueSlugs = Array.from(new Set(entries.map((e) => dateToSlug(e.date))));
  return uniqueSlugs.map((date) => ({ date }));
}

interface Props {
  params: Promise<{
    date: string;
  }>;
}

const SITE_URL = 'https://drycheck.in';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { date: rawSlug } = await params;
  const dateIST = slugToDate(rawSlug);

  if (!dateIST) {
    return {
      title: 'Date Not Found',
    };
  }

  const formattedDate = formatDateDisplay(dateIST, { showDayOfWeek: true });
  const dateWithoutWeekday = formatDateDisplay(dateIST, { showDayOfWeek: false, fullMonth: true });
  const dataset = await getPublicDataset();
  const entries = dataset.entries;
  const allEntriesOnDate = entries.filter((e) => e.date === dateIST);
  const primaryReason = allEntriesOnDate[0]?.reason;

  let title = primaryReason
    ? `${dateWithoutWeekday}: Dry Day in India? ${primaryReason}`
    : `Is ${dateWithoutWeekday} a Dry Day in India? State List`;

  if (title.length > 55) {
    const compactDate = formatDateDisplay(dateIST, { showDayOfWeek: false, fullMonth: false });
    title = primaryReason
      ? `${compactDate}: Dry Day in India? ${primaryReason}`
      : `Is ${compactDate} a Dry Day in India? State List`;
  }

  const description = primaryReason
    ? `Find out if ${formattedDate} is a dry day in India for ${primaryReason}. State-wise liquor shop and theka status, bar timings, and excise rules.`
    : `Check if ${formattedDate} is a dry day across Indian states. State-wise list, retail liquor shop status, bar timings, and excise notices.`;

  const canonicalUrl = `${SITE_URL}/dry-days/${rawSlug}`;
  const fullTitle = `${title} | DryCheck India`;
  const shouldIndex = isDatePageIndexable(dateIST);

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: shouldIndex
      ? {
          index: true,
          follow: true,
        }
      : {
          index: false,
          follow: true,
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

export default async function DatePage({ params }: Props) {
  const { date: rawSlug } = await params;
  const dateIST = slugToDate(rawSlug);

  if (!dateIST) {
    notFound();
  }

  const dataset = await getPublicDataset();
  const entries = dataset.entries;
  const formattedDate = formatDateDisplay(dateIST, { showDayOfWeek: true });

  const allStaticStates = getAllStaticStates();
  const statesDryOnDate = getStatesDryOn(dateIST);
  const eventDryDays = statesDryOnDate.filter(
    ({ state }) => state.regime !== 'prohibition'
  );
  const prohibitionStates = allStaticStates.filter(
    (s) => s.regime === 'prohibition'
  );
  const nonProhibitionCount = allStaticStates.length - prohibitionStates.length;
  const isAllIndia =
    nonProhibitionCount > 0 && eventDryDays.length === nonProhibitionCount;

  const confirmedOrReportedDays = eventDryDays.filter(
    ({ entry }) => entry.status === 'confirmed' || entry.status === 'reported'
  );
  const expectedDays = eventDryDays.filter(
    ({ entry }) => entry.status !== 'confirmed' && entry.status !== 'reported'
  );
  const hasConfirmedOrReported = confirmedOrReportedDays.length > 0;
  const onlyExpected =
    eventDryDays.length > 0 && expectedDays.length === eventDryDays.length;

  const formatCappedNames = (list: typeof eventDryDays) => {
    const names = list.map((item) => item.state.name);
    if (names.length <= 8) return names.join(', ');
    return `${names.slice(0, 8).join(', ')} +${names.length - 8} more`;
  };

  const primaryReason =
    eventDryDays[0]?.entry.occasion ||
    (isAllIndia ? 'National Observance' : 'Regional Observance');

  const dateHeadline = isAllIndia
    ? hasConfirmedOrReported
      ? getStatusHeadline('dry', dateIST)
      : 'Likely dry day (not yet announced)'
    : eventDryDays.length === 0
    ? getStatusHeadline('not_dry', dateIST)
    : onlyExpected
    ? 'Likely dry day (not yet announced)'
    : null;

  const popularStateSlugs = [
    'delhi',
    'uttar-pradesh',
    'maharashtra',
    'karnataka',
    'rajasthan',
    'west-bengal',
    'punjab',
    'telangana',
    'tamil-nadu',
    'kerala',
  ];
  const popularStates = popularStateSlugs
    .map((s) => getStateBySlug(s))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const allUniqueDates = Array.from(new Set(entries.map((e) => e.date))).sort();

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
        name: 'Dry Days Calendar',
        item: `${SITE_URL}/#dry-days-ahead`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: 'Dry Days Across India',
        item: `${SITE_URL}/dry-days/${rawSlug}`,
      },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
        {
        '@type': 'Question',
        name: `Is ${formattedDate} a dry day in India?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: onlyExpected
            ? `${formattedDate} is expected in ${eventDryDays.length} state(s) (not yet announced) for ${primaryReason}. Statutory prohibition states (${prohibitionStates.map((s) => s.name).join(', ')}) are always dry.`
            : isAllIndia
            ? `${formattedDate} is listed across all open states for ${primaryReason}.`
            : eventDryDays.length > 0
            ? `${formattedDate} has dry day listings in ${eventDryDays.length} state(s): ${eventDryDays.map((s) => s.state.name).join(', ')} (${primaryReason}). Statutory prohibition states (${prohibitionStates.map((s) => s.name).join(', ')}) are always dry.`
            : `No dry days are listed on ${formattedDate} for open states. Statutory prohibition states (${prohibitionStates.map((s) => s.name).join(', ')}) remain dry year-round.`,
        },
      },
      {
        '@type': 'Question',
        name: `Are wine shops and thekas open or closed on ${formattedDate}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: isAllIndia
            ? `Retail wine shops and thekas are listed closed across India on ${formattedDate} for ${primaryReason}.`
            : eventDryDays.length > 0
            ? `Wine shops have closure listings on ${formattedDate} in ${eventDryDays.map((s) => s.state.name).join(', ')}. In other open states, retail stores operate during standard excise hours unless local orders apply.`
            : `No dry day is listed for ${formattedDate} in open states, so retail wine shops operate under regular state excise hours.`,
        },
      },
      {
        '@type': 'Question',
        name: `Are bars and restaurants serving alcohol on ${formattedDate}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: isAllIndia
            ? `Licensed bars, pubs, and clubs follow dry day closure directives on ${formattedDate} across India.`
            : eventDryDays.length > 0
            ? `Bars and clubs follow local closure rules in listed states (${eventDryDays.map((s) => s.state.name).join(', ')}). In other open states, bars operate during normal permitted hours.`
            : `Licensed bars, clubs, and hotel restaurants operate during normal permitted hours on ${formattedDate} in open states.`,
        },
      },
      {
        '@type': 'Question',
        name: `Which Indian states have a dry day on ${formattedDate}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text:
            eventDryDays.length > 0
              ? `Listed states on ${formattedDate}: ${eventDryDays.map((s) => s.state.name).join(', ')}. Statutory prohibition states (${prohibitionStates.map((s) => s.name).join(', ')}) are closed year-round.`
              : `No date-specific dry days are scheduled on ${formattedDate}, though statutory prohibition states (${prohibitionStates.map((s) => s.name).join(', ')}) enforce permanent closure.`,
        },
      },
      {
        '@type': 'Question',
        name: `Kya ${formattedDate} ko India me theka ya wine shop khuli hai? (Theka status today)`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: isAllIndia
            ? `${formattedDate} ko ${primaryReason} ke karan poore desh mein dry day list hai.`
            : eventDryDays.length > 0
            ? `${formattedDate} ko ${eventDryDays.map((s) => s.state.name).join(', ')} me dry day entry darj hai. Baki open states me theke apne nirdharit samay par khule rehte hain.`
            : `${formattedDate} ko koi all-India dry day list nahi hai. Sabhi open states me wine shops aur theke normal timings par khule rehte hain.`,
        },
      },
    ],
  };

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={faqSchema} />

      <div className="mx-auto w-full max-w-4xl px-3 sm:px-6 pt-1 pb-16">
        <nav aria-label="Breadcrumb" className="my-2 flex items-center text-xs text-neutral-400">
          <Link href="/" className="hover:text-white transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 mx-1.5 text-neutral-600" />
          <Link href="/" className="hover:text-white transition-colors">
            Dry Days
          </Link>
          <ChevronRight className="h-3.5 w-3.5 mx-1.5 text-neutral-600" />
          <span className="text-amber-400 font-medium">{formattedDate}</span>
        </nav>

        <div className="my-4 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-neutral-700 bg-neutral-900 px-3 py-1 text-xs text-neutral-300 mb-2">
            <Calendar className="h-3.5 w-3.5 text-amber-400" />
            <span>{formattedDate} (IST)</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Dry Days on {formattedDate}
          </h1>

          {dateHeadline && (
            <p className="mt-3 text-xl sm:text-2xl font-black text-white tracking-tight text-balance">
              {dateHeadline}
            </p>
          )}

          <p className="mt-2 text-xs sm:text-sm text-neutral-300 max-w-xl mx-auto">
            {onlyExpected
              ? `Expected in ${expectedDays.length} ${expectedDays.length === 1 ? 'state' : 'states'} (not yet announced) (${primaryReason}).`
              : isAllIndia
              ? `Dry day in all ${confirmedOrReportedDays.length} open/partial states for ${primaryReason}.`
              : hasConfirmedOrReported
              ? `Dry day in ${confirmedOrReportedDays.length} ${confirmedOrReportedDays.length === 1 ? 'state' : 'states'} (${primaryReason}).`
              : 'No date-specific dry days scheduled for open states on this date. Statutory prohibition states remain dry year-round.'}
          </p>
        </div>

        <div className="my-5 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-5 text-center">
          <div className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            Nationwide Impact
          </div>
          <div
            className={`mt-1.5 text-3xl sm:text-4xl font-black ${
              onlyExpected ? 'text-amber-400' : 'text-rose-400'
            }`}
          >
            {onlyExpected
              ? `Expected in ${expectedDays.length} ${expectedDays.length === 1 ? 'State' : 'States'} (not yet announced)`
              : isAllIndia
              ? `Dry day in ${confirmedOrReportedDays.length} States`
              : hasConfirmedOrReported
              ? `Dry day in ${confirmedOrReportedDays.length} ${confirmedOrReportedDays.length === 1 ? 'State' : 'States'}`
              : '0 States Listed'}
          </div>
          <p className="mt-1 text-xs text-neutral-300">
            {onlyExpected
              ? `Expected, not yet announced • ${primaryReason}`
              : eventDryDays.length > 0
              ? `${primaryReason} • State and regional dry day schedule`
              : 'No event-based dry days listed for this date'}
          </p>
        </div>

        <section className="my-6 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-5">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
            <h2 className="text-sm sm:text-base font-bold text-white">
              {onlyExpected
                ? `Expected in ${expectedDays.length} ${expectedDays.length === 1 ? 'state' : 'states'} (not yet announced)`
                : hasConfirmedOrReported
                ? `Dry day in ${confirmedOrReportedDays.length} ${confirmedOrReportedDays.length === 1 ? 'state' : 'states'}`
                : `States & UTs Status on ${formattedDate}`}
            </h2>
            <span className="text-xs font-mono text-neutral-400">
              {eventDryDays.length} {eventDryDays.length === 1 ? 'Region' : 'Regions'}
            </span>
          </div>

          {onlyExpected && (
            <p className="mt-3 text-xs text-neutral-300 leading-relaxed">
              Expected in {expectedDays.length} {expectedDays.length === 1 ? 'state' : 'states'} (not yet announced): {formatCappedNames(expectedDays)}
            </p>
          )}

          {hasConfirmedOrReported && (
            <p className="mt-3 text-xs text-neutral-300 leading-relaxed">
              Dry day in {confirmedOrReportedDays.length} {confirmedOrReportedDays.length === 1 ? 'state' : 'states'}: {formatCappedNames(confirmedOrReportedDays)}
            </p>
          )}

          {eventDryDays.length > 0 ? (
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(hasConfirmedOrReported ? confirmedOrReportedDays : expectedDays).map(({ state, entry }) => {
                const stateMeta = getStateBySlug(state.slug);
                const isExpected = entry.status === 'expected';
                const isReported = entry.status === 'reported';
                const statusLabel = getEntryStatusLabel(entry.status);

                return (
                  <div
                    key={state.slug}
                    className="p-3.5 rounded-xl border border-neutral-800 bg-neutral-950 flex flex-col justify-between gap-2.5"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <Link
                          href={`/india/${state.slug}`}
                          className="text-sm font-semibold text-white hover:text-amber-400 transition-colors"
                        >
                          {state.name}
                        </Link>
                        <span className="block text-xs text-neutral-500">
                          {stateMeta?.region ?? 'India'} Region
                        </span>
                      </div>

                      <span
                        className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border ${
                          isExpected
                            ? 'bg-amber-950/80 text-amber-300 border-amber-800/60'
                            : 'bg-rose-950/80 text-rose-300 border-rose-800/60'
                        }`}
                      >
                        {isExpected ? 'Expected, not yet announced' : 'Dry Day'}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-neutral-800/60 flex items-center justify-between gap-2 text-xs text-neutral-400">
                      <div className="min-w-0">
                        <span className="font-medium text-neutral-300 block truncate">
                          {entry.occasion}
                        </span>
                        <span
                          className={`block text-[10px] mt-0.5 ${
                            isExpected ? 'text-amber-400/90' : 'text-neutral-400'
                          }`}
                        >
                          {statusLabel}
                          {isReported && entry.source?.publisher
                            ? ` • ${entry.source.publisher}`
                            : ''}
                        </span>
                        {entry.scope === 'partial' && entry.areas && (
                          <span className="block text-[10px] text-neutral-400 mt-0.5">
                            Areas: {entry.areas.join(', ')}
                          </span>
                        )}
                        {isExpected && entry.note && (
                          <span className="block text-[10px] text-neutral-400 mt-0.5">
                            {entry.note}
                          </span>
                        )}
                      </div>
                      {!isExpected && entry.source?.url ? (
                        <a
                          href={entry.source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-amber-400 hover:underline shrink-0 min-h-[36px]"
                        >
                          <span>
                            {isReported && entry.source.publisher
                              ? entry.source.publisher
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
          ) : (
            <div className="mt-3 p-4 rounded-xl border border-neutral-800 bg-neutral-950/40 text-center text-xs text-neutral-400">
              No dry days scheduled for open states on this date.
            </div>
          )}

          {hasConfirmedOrReported && expectedDays.length > 0 && (
            <div className="mt-5 pt-4 border-t border-neutral-800/70">
              <h3 className="text-xs sm:text-sm font-bold text-amber-300 mb-1">
                Expected, not yet announced ({expectedDays.length})
              </h3>
              <p className="text-xs text-neutral-300 mb-3">
                Expected, not yet announced: {formatCappedNames(expectedDays)}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {expectedDays.map(({ state, entry }) => {
                  const stateMeta = getStateBySlug(state.slug);
                  return (
                    <div
                      key={state.slug}
                      className="p-3.5 rounded-xl border border-neutral-800 bg-neutral-950 flex flex-col justify-between gap-2.5"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <Link
                            href={`/india/${state.slug}`}
                            className="text-sm font-semibold text-white hover:text-amber-400 transition-colors"
                          >
                            {state.name}
                          </Link>
                          <span className="block text-xs text-neutral-500">
                            {stateMeta?.region ?? 'India'} Region
                          </span>
                        </div>
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border bg-amber-950/80 text-amber-300 border-amber-800/60">
                          Expected, not yet announced
                        </span>
                      </div>
                      <div className="pt-2 border-t border-neutral-800/60 text-xs text-neutral-400">
                        <span className="font-medium text-neutral-300 block truncate">
                          {entry.occasion}
                        </span>
                        {entry.note && (
                          <span className="block text-[10px] text-neutral-400 mt-0.5">
                            {entry.note}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {prohibitionStates.length > 0 && (
            <div className="mt-4 pt-3 border-t border-neutral-800/60">
              <div className="text-xs text-neutral-400">
                <span className="font-semibold text-neutral-300 flex items-center gap-1.5 mb-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                  Statutory Prohibition States (Also dry on this and every date):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {prohibitionStates.map((st) => (
                    <Link
                      key={st.slug}
                      href={`/india/${st.slug}`}
                      className="px-2.5 py-1 rounded-lg bg-neutral-800/80 hover:bg-neutral-700 text-neutral-300 text-xs transition-colors min-h-[36px] inline-flex items-center"
                    >
                      {st.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        <AdSlot id={`date-top-${rawSlug}`} />

        <Disclaimer />

        <section className="my-6 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-5">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
            <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <MapPin className="h-4 w-4 text-amber-400" />
              <span>Check State Trackers &amp; Theka Status</span>
            </h2>
            <Link
              href="/states"
              className="text-xs text-amber-400 hover:underline"
            >
              All 36 States &rarr;
            </Link>
          </div>
          <p className="mt-2.5 text-xs text-neutral-300 leading-relaxed">
            Need local timings, retail theka open/closed status, or municipal orders for your city on {formattedDate}? Select your state tracker:
          </p>
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-2">
            {popularStates.map((st) => (
              <Link
                key={st.slug}
                href={`/india/${st.slug}`}
                className="p-2.5 rounded-xl border border-neutral-800 bg-neutral-950/80 hover:border-amber-500/40 hover:bg-neutral-800/40 transition-colors text-center block"
              >
                <span className="text-xs font-semibold text-white block truncate">
                  {st.name}
                </span>
                <span className="text-[10px] text-amber-400/90 font-mono mt-0.5 block">
                  View Tracker &rarr;
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-neutral-800/60 text-xs text-neutral-400 flex flex-wrap items-center justify-between gap-2">
            <span>Planning ahead for festivals or holidays?</span>
            <Link
              href="/guides"
              className="text-amber-400 hover:text-white font-medium underline"
            >
              Browse State &amp; Festival Dry Day Guides &rarr;
            </Link>
          </div>
        </section>

        <section className="my-6 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-5 space-y-3">
          <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2 border-b border-neutral-800 pb-3">
            <Scale className="h-4 w-4 text-amber-400" />
            <span>Excise &amp; Legal Scope on {formattedDate}</span>
          </h2>
          <div className="text-xs text-neutral-300 leading-relaxed space-y-2">
            <p>
              {isAllIndia
                ? `On ${formattedDate}, nationwide prohibition of liquor sales applies across Indian states and union territories in observance of ${primaryReason}. Licensed retail wine shops (thekas), bars, pubs, clubs, and hotel lounges suspend alcohol service for the notified calendar window.`
                : eventDryDays.length > 0
                ? `Because alcohol regulation falls under the State List (Entry 8, List II) of the Constitution of India, dry-day entries on ${formattedDate} (${primaryReason}) apply specifically to ${eventDryDays.map((s) => s.state.name).join(', ')}. In open jurisdictions not listed above, retail wine shops and licensed commercial bars follow their standard state excise hours.`
                : `No nationwide dry day is listed for ${formattedDate}. Outside permanent prohibition states (${prohibitionStates.map((s) => s.name).join(', ')}), licensed retail liquor shops, pubs, and restaurants operate during standard state excise timings unless a localized District Magistrate or Section 135C election order is issued.`}
            </p>
            <p className="text-neutral-400">
              <strong className="text-neutral-200">Establishments Covered &amp; Local Overrides:</strong> Whenever a statutory dry day is in effect in an affected jurisdiction, closures cover government and private retail stores, beer/wine shops, bars, and registered clubs. Additionally, District Collectors and Police Commissioners retain power under local excise acts and Section 135C of the Representation of the People Act, 1951 to declare short-notice localized dry zones during civic polls, processions, or law-and-order advisories.
            </p>
          </div>
        </section>

        <section className="my-6 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-5">
          <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2 mb-3">
            <QuestionIcon className="h-4 w-4 text-amber-400" />
            <span>Frequently Asked Questions &bull; {formattedDate}</span>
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

        {allUniqueDates.length > 0 && (
          <section className="my-6 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-5">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                <Calendar className="h-4 w-4 text-amber-400" />
                <span>Recorded Dry Dates</span>
              </h2>
              <Link href="/" className="text-xs text-amber-400 hover:underline">
                Today Live Status &rarr;
              </Link>
            </div>
            <p className="mt-2.5 text-xs text-neutral-300 leading-relaxed">
              Check state-wise wine shop, theka, and bar status for other recorded dates:
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {allUniqueDates.map((d) => {
                const dSlug = dateToSlug(d);
                const isCurrent = d === dateIST;
                return (
                  <Link
                    key={d}
                    href={`/dry-days/${dSlug}`}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-mono transition-colors min-h-[36px] inline-flex items-center ${
                      isCurrent
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:border-neutral-700 hover:text-white'
                    }`}
                  >
                    {formatDateDisplay(d, { showDayOfWeek: false, fullMonth: false })}
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        <div className="my-6 pt-4 border-t border-neutral-800/80 flex items-center justify-between text-xs text-neutral-400">
          <Link href="/" className="text-amber-400 hover:underline min-h-[44px] flex items-center">
            &larr; Return to Today Status
          </Link>
          <Link href="/states" className="hover:text-white transition-colors min-h-[44px] flex items-center">
            Browse All 36 States &rarr;
          </Link>
        </div>

        <AdSlot id={`date-bottom-${rawSlug}`} />
      </div>
    </>
  );
}
