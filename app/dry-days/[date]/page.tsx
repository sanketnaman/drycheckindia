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
  formatSourceLine,
  isDatePageIndexable,
  getStateExciseTimings,
} from '@/lib/dryday';
import { getPublicDataset, getPublicEntries } from '@/lib/public-drydays';
import { buildDateBrief, list, ordinal, prettyDate } from '@/lib/date-brief';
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
  // Only indexable dates are worth linking to; past entries are noindex.
  const indexableDates = allUniqueDates.filter((d) => isDatePageIndexable(d));
  const indexableIndex = indexableDates.indexOf(dateIST);
  const previousIndexableDate = indexableIndex > 0 ? indexableDates[indexableIndex - 1] : undefined;
  const nextIndexableDate =
    indexableIndex >= 0 ? indexableDates[indexableIndex + 1] : undefined;

  const closureRows = eventDryDays.map(({ state, entry }) => ({
    slug: state.slug,
    name: state.name,
    statewide: entry.scope === 'statewide',
    areas: entry.areas ?? [],
    status: entry.status,
    hours: getStateExciseTimings(state.slug)?.retailHours,
  }));
  const statewideCount = closureRows.filter((row) => row.statewide).length;
  const partialRows = closureRows.filter((row) => !row.statewide);

  const monthPrefix = dateIST.slice(0, 7);
  const monthDates = Array.from(new Set(entries.map((e) => e.date)))
    .filter((d) => d.startsWith(monthPrefix))
    .sort()
    .map((d) => {
      const dayEntries = getStatesDryOn(d).filter(
        ({ state }) => state.regime !== 'prohibition'
      );
      return {
        date: d,
        short: formatDateDisplay(d, { showDayOfWeek: false, fullMonth: false }),
        stateCount: dayEntries.length,
        occasions: Array.from(new Set(dayEntries.map(({ entry }) => entry.occasion))).slice(0, 3),
      };
    });

  const openSamples = popularStateSlugs
    .filter((slug) => !eventDryDays.some(({ state }) => state.slug === slug))
    .map((slug) => {
      const info = getStateBySlug(slug);
      const hours = getStateExciseTimings(slug)?.retailHours;
      return info && hours ? { name: info.name, hours } : null;
    })
    .filter((item): item is { name: string; hours: string } => Boolean(item))
    .slice(0, 3);

  const regionOf = (slug: string) => getStateBySlug(slug)?.region ?? 'India';

  const briefEntries = eventDryDays.map(({ state, entry }) => ({
    stateName: state.name,
    region: regionOf(state.slug),
    occasion: entry.occasion,
    status: entry.status,
  }));

  const regionTotals = allStaticStates.reduce<Record<string, number>>((acc, s) => {
    if (s.regime === 'prohibition') return acc;
    const region = regionOf(s.slug);
    acc[region] = (acc[region] ?? 0) + 1;
    return acc;
  }, {});

  const dryCountByDate = allUniqueDates.map((d) => ({
    date: d,
    count: getStatesDryOn(d).filter(({ state }) => state.regime !== 'prohibition').length,
  }));

  const brief = buildDateBrief({
    dateIST,
    entries: briefEntries,
    totalOpen: nonProhibitionCount,
    prohibitionNames: prohibitionStates.map((s) => s.name),
    dryCountByDate,
    regionTotals,
  });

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

  const closedList = brief.dryNames.length ? list(brief.dryNames, 8) : '';
  const openCount = nonProhibitionCount - brief.dryCount;
  const regionBreakdown = brief.regions
    .filter((row) => row.dry > 0)
    .map((row) => `${row.region} ${row.dry}`)
    .join(', ');
  const comparisonLine =
    brief.rank && brief.peak
      ? `It is the ${ordinal(brief.rank)} widest of the ${brief.recordedDates} dates DryCheck records${
          brief.peak.date !== dateIST
            ? `, behind ${prettyDate(brief.peak.date)} with ${brief.peak.count}`
            : ''
        }.`
      : '';
  const prohibitionSentence = `${prohibitionStates.map((s) => s.name).join(', ')} stay closed year-round, including on ${formattedDate}.`;

  const openStateNames = allStaticStates
    .filter((s) => s.regime !== 'prohibition')
    .filter((s) => !eventDryDays.some(({ state }) => state.slug === s.slug))
    .map((s) => s.name);

  const monthLabel = brief.pretty.split(' ').slice(1).join(' ');
  const nearestLabel = brief.nearest ? prettyDate(brief.nearest.date) : null;
  const daysToNearest = brief.nearest
    ? Math.round(
        Math.abs(
          new Date(`${brief.nearest.date}T12:00:00Z`).getTime() -
            new Date(`${dateIST}T12:00:00Z`).getTime()
        ) /
          86400000
      )
    : 0;

  const firstEntry = eventDryDays[0];
  const firstAreas =
    firstEntry && firstEntry.entry.scope !== 'statewide' ? firstEntry.entry.areas ?? [] : [];
  const firstHours = firstEntry
    ? getStateExciseTimings(firstEntry.state.slug)?.retailHours
    : undefined;

  const faqItems: Array<{ q: string; a: string }> = [
    {
      q: `Is ${formattedDate} a dry day in India?`,
      a:
        brief.dryCount > 0
          ? `Yes, partly. ${formattedDate} carries a dry day listing in ${brief.dryCount} of the ${nonProhibitionCount} open states and UTs — ${closedList} — for ${primaryReason}. ${comparisonLine} By region: ${regionBreakdown}.${
              brief.expectedCount > 0
                ? ` ${brief.expectedCount} of those listings are still awaiting an excise notification.`
                : ''
            } ${prohibitionSentence}`
          : `No. Every one of the ${nonProhibitionCount} states and UTs that permit alcohol retail trades normally on ${formattedDate}, so no date-specific closure applies. ${comparisonLine} ${prohibitionSentence}`,
    },
  ];

  if (firstEntry) {
    faqItems.push({
      q: `Is ${firstEntry.state.name} dry on ${formattedDate}?`,
      a: `Yes. ${firstEntry.entry.occasion} is listed for ${firstEntry.state.name} on ${formattedDate}${
        firstAreas.length > 0
          ? `, limited to ${firstAreas.join(', ')}`
          : ' across the whole state'
      }, marked ${getEntryStatusLabel(firstEntry.entry.status).toLowerCase()}${
        firstHours
          ? `, and outside this closure on ${formattedDate} ${firstEntry.state.name} retail normally runs ${firstHours}`
          : ''
      }.`,
    });
  } else {
    faqItems.push({
      q: `Why is ${formattedDate} not a dry day?`,
      a: brief.peak
        ? `Because no state excise order covers this date. The widest closure on record is ${prettyDate(brief.peak.date)} with ${brief.peak.count} states listed, and the recorded calendar holds ${brief.recordedDates} dates in total.`
        : 'Because no state excise order covers this date, and no closures are recorded in this window yet.',
    });
  }

  faqItems.push({
    q: `Can I buy alcohol anywhere in India on ${formattedDate}?`,
    a: `On ${formattedDate}, ${openStateNames.length} of the ${nonProhibitionCount} open jurisdictions are not listed: ${list(openStateNames, 10)}, while ${prohibitionStates
      .map((s) => s.name)
      .join(', ')} are closed year-round that day too.`,
  });

  if (brief.nearest && nearestLabel) {
    faqItems.push({
      q: `Is ${nearestLabel} a dry day too?`,
      a: `${nearestLabel} is ${daysToNearest} ${daysToNearest === 1 ? 'day' : 'days'} from ${formattedDate} and has ${brief.nearest.count} ${brief.nearest.count === 1 ? 'state' : 'states'} listed, compared with ${brief.dryCount} here.`,
    });
  }

  faqItems.push({
    q: `Which other dry days fall in ${monthLabel}?`,
    a:
      monthDates.length > 1
        ? `${monthDates.length} dates in ${monthLabel} carry an open-state closure: ${monthDates
            .map(
              (item) =>
                `${item.short} (${item.stateCount} ${item.stateCount === 1 ? 'state' : 'states'}${
                  item.occasions.length > 0 ? `, ${item.occasions.join(' and ')}` : ''
                })`
            )
            .join('; ')}.`
        : `${formattedDate} is the only date in ${monthLabel} with an open-state closure on record.`,
  });

  faqItems.push({
    q: `Kya ${formattedDate} ko India me theka ya wine shop khuli hai? (Theka status today)`,
    a:
      brief.dryCount > 0
        ? `${formattedDate} ko ${brief.dryCount} rajyon me dry day hai (${closedList}), jabki baaki ${openCount} open states me theke apne nirdharit samay par khulte hain — isliye border ke paar jaakar check karna zaroori hai.`
        : `${formattedDate} ko kisi bhi open state me dry day nahi hai — sabhi ${nonProhibitionCount} rajyon me wine shop aur theka normal timings par khulta hai.`,
  });

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question' as const,
      name: item.q,
      acceptedAnswer: { '@type': 'Answer' as const, text: item.a },
    })),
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
          <h2 className="text-sm sm:text-base font-bold text-white border-b border-neutral-800 pb-3">
            What happens on {formattedDate}
          </h2>

          <div className="mt-3 space-y-2.5 text-xs sm:text-sm text-neutral-300 leading-relaxed">
            {brief.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <dl className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5 border-t border-neutral-800 pt-3">
            {brief.facts.map((fact) => (
              <div
                key={fact.label}
                className="rounded-xl border border-neutral-800 bg-neutral-950/60 px-3 py-2"
              >
                <dt className="text-[10px] uppercase tracking-wider text-neutral-500">
                  {fact.label}
                </dt>
                <dd className="mt-0.5 text-xs sm:text-sm font-semibold text-neutral-100">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>

          {brief.regions.length > 0 && (
            <div className="mt-4 border-t border-neutral-800 pt-3">
              <h3 className="text-xs sm:text-sm font-bold text-white">Closures by region</h3>
              <table className="mt-2 w-full text-xs">
                <thead>
                  <tr className="text-left text-neutral-500">
                    <th className="pb-1.5 font-medium">Region</th>
                    <th className="pb-1.5 text-right font-medium">Dry</th>
                    <th className="pb-1.5 text-right font-medium">Open / not listed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800">
                  {brief.regions.map((row) => (
                    <tr key={row.region}>
                      <td className="py-1.5 text-neutral-300">{row.region}</td>
                      <td
                        className={`py-1.5 text-right font-mono ${
                          row.dry > 0 ? 'text-rose-300' : 'text-neutral-500'
                        }`}
                      >
                        {row.dry}
                      </td>
                      <td className="py-1.5 text-right font-mono text-neutral-400">
                        {row.open}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {monthDates.length > 0 && (
            <div className="mt-4 border-t border-neutral-800 pt-3">
              <h3 className="text-xs sm:text-sm font-bold text-white">
                {monthDates.length === 1
                  ? `The only recorded dry date in ${brief.pretty.split(' ').slice(1).join(' ')}`
                  : `The rest of ${brief.pretty.split(' ').slice(1).join(' ')}`}
              </h3>
              <p className="mt-1.5 text-xs text-neutral-400 leading-relaxed">
                {monthDates.length === 1
                  ? `${formattedDate} is the only date in this month with an open-state closure on record, so the surrounding days run on standard excise hours.`
                  : `${monthDates.length} dates in this month carry an open-state closure:`}{' '}
                {monthDates.length > 1 &&
                  monthDates.map((item, index) => (
                    <span key={item.date}>
                      {index > 0 ? '; ' : ''}
                      <Link
                        href={`/dry-days/${dateToSlug(item.date)}`}
                        className={
                          item.date === dateIST
                            ? 'text-amber-300 font-medium'
                            : 'text-amber-400 underline hover:text-white'
                        }
                      >
                        {item.short}
                      </Link>
                      {' '}
                      ({item.stateCount} {item.stateCount === 1 ? 'state' : 'states'}
                      {item.occasions.length > 0 ? ` — ${item.occasions.join(', ')}` : ''})
                    </span>
                  ))}
                .
              </p>
            </div>
          )}
        </section>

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
                      </div>
                      {!isExpected && entry.source?.url ? (
                        <a
                          href={entry.source.url}
                          target="_blank"
                          rel="noopener"
                          className="inline-flex items-center gap-1 text-[11px] text-amber-400 hover:underline shrink-0 min-h-[36px]"
                        >
                          <span>
                            {formatSourceLine(entry.source) ||
                              (isReported && entry.source.publisher
                                ? entry.source.publisher
                                : 'Source')}
                          </span>
                          <ExternalLink className="h-3 w-3 shrink-0" />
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
            {brief.dryCount > 0
              ? `Open a tracker for the shop hours that sit around ${formattedDate}: ${brief.dryCount} of these states are listed as dry and the rest trade normally.`
              : `No state here is closed by order on ${formattedDate}, so open a tracker for local shop hours and licensing details:`}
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
            <span>Closure Detail on {formattedDate}</span>
          </h2>

          {closureRows.length > 0 ? (
            <>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                {closureRows.length === 1 ? 'The single listing on' : `Of the ${closureRows.length} listings on`}{' '}
                {formattedDate}, {statewideCount}{' '}
                {statewideCount === 1 ? 'closes licences across the whole state' : 'close licences across a whole state'}
                {partialRows.length > 0
                  ? ` and ${partialRows.length} ${partialRows.length === 1 ? 'is locality-specific' : 'are locality-specific'} (${partialRows
                      .map((row) =>
                        row.areas.length > 0
                          ? `${row.name}: ${row.areas.join(', ')}`
                          : row.name
                      )
                      .join('; ')})`
                  : ', with none limited to a district, town or municipal ward'}.
              </p>

              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-left text-neutral-500">
                      <th className="pb-2 font-medium">State / UT</th>
                      <th className="pb-2 font-medium">Closure scope</th>
                      <th className="pb-2 font-medium">Normal retail hours</th>
                      <th className="pb-2 text-right font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800">
                    {closureRows.map((row) => (
                      <tr key={row.slug}>
                        <td className="py-2 pr-3">
                          <Link
                            href={`/india/${row.slug}`}
                            className="text-neutral-100 hover:text-amber-400"
                          >
                            {row.name}
                          </Link>
                        </td>
                        <td className="py-2 pr-3 text-neutral-400">
                          {row.statewide
                            ? 'Statewide'
                            : row.areas.length > 0
                              ? row.areas.join(', ')
                              : 'Partial'}
                        </td>
                        <td className="py-2 pr-3 text-neutral-400">
                          {row.hours ?? 'Not published'}
                        </td>
                        <td className="py-2 text-right text-neutral-400">
                          {getEntryStatusLabel(row.status)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              No licence closure is notified on {formattedDate}, so there is no affected
              state to list. Every open state and UT keeps its usual retail hours, and the
              four prohibition states stay closed as they do all year.
            </p>
          )}

          <p className="mt-3 border-t border-neutral-800 pt-3 text-xs leading-relaxed text-neutral-400">
            {openSamples.length > 0
              ? `Elsewhere, hours are unchanged for the remaining ${openCount} open jurisdictions — ${openSamples
                  .map((item) => `${item.name} (${item.hours})`)
                  .join(', ')}.`
              : `Hours are unchanged in the ${openCount} open jurisdictions that are not listed for this date.`}{' '}
            Short-notice district orders can still be added on {formattedDate}.{' '}
            <Link href="/about" className="text-amber-400 underline hover:text-white">
              How dry days are notified &rarr;
            </Link>
          </p>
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
              The other {allUniqueDates.length - 1} recorded dates, for comparison:
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {allUniqueDates.map((d) => {
                const dSlug = dateToSlug(d);
                const isCurrent = d === dateIST;
                const label = formatDateDisplay(d, { showDayOfWeek: false, fullMonth: false });
                const chipClass = `px-3 py-1.5 rounded-lg border text-xs font-mono min-h-[36px] inline-flex items-center ${
                  isCurrent
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold'
                    : 'bg-neutral-950 border-neutral-800 text-neutral-500'
                }`;
                // Past dates are noindex, so they stay readable text rather than crawlable links.
                return isDatePageIndexable(d) ? (
                  <Link
                    key={d}
                    href={`/dry-days/${dSlug}`}
                    className={`${chipClass} transition-colors hover:border-neutral-700 hover:text-white`}
                  >
                    {label}
                  </Link>
                ) : (
                  <span key={d} className={chipClass}>
                    {label}
                  </span>
                );
              })}
            </div>
            {(previousIndexableDate || nextIndexableDate) && (
              <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                {previousIndexableDate ? (
                  <Link
                    href={`/dry-days/${dateToSlug(previousIndexableDate)}`}
                    className="text-amber-400 hover:underline"
                  >
                    &larr;{' '}
                    {formatDateDisplay(previousIndexableDate, {
                      showDayOfWeek: false,
                      fullMonth: false,
                    })}
                  </Link>
                ) : (
                  <span />
                )}
                {nextIndexableDate ? (
                  <Link
                    href={`/dry-days/${dateToSlug(nextIndexableDate)}`}
                    className="text-amber-400 hover:underline"
                  >
                    {formatDateDisplay(nextIndexableDate, {
                      showDayOfWeek: false,
                      fullMonth: false,
                    })}{' '}
                    &rarr;
                  </Link>
                ) : (
                  <span />
                )}
              </div>
            )}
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
