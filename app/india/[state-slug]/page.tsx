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
  formatEntrySourceLine,
  getNextDryDays,
  formatDateDisplay,
  dateToSlug,
  PARTIAL_PROHIBITION_LABEL,
  getStateExciseTimings,
  getStatePageTitle,
  getStateDescription,
  STATE_H1_ALIASES,
  type PublicStatus,
} from '@/lib/dryday';
import { getPublicDataset } from '@/lib/public-drydays';
import { getPublishedGuidesByState, isPastEventGuide } from '@/lib/guides';
import { getStateExciseProfile } from '@/lib/state-excise-profiles';
import { EDITOR_NAME, EDITOR_ROLE } from '@/lib/site-config';
import { getState as getStaticState, getUpcoming } from '@/data/index';

const VERIFIED_EXCISE_PORTALS: Record<string, { url: string; domain: string }> = {
  delhi: { url: 'https://excise.delhi.gov.in/', domain: 'excise.delhi.gov.in' },
  maharashtra: { url: 'https://stateexcise.maharashtra.gov.in/1035/Home', domain: 'stateexcise.maharashtra.gov.in' },
  haryana: { url: 'https://haryanatax.gov.in/', domain: 'haryanatax.gov.in' },
  kerala: { url: 'https://keralaexcise.gov.in/', domain: 'keralaexcise.gov.in' },
  nagaland: { url: 'https://excise.nagaland.gov.in/', domain: 'excise.nagaland.gov.in' },
  mizoram: { url: 'https://excise.mizoram.gov.in/', domain: 'excise.mizoram.gov.in' },
  'madhya-pradesh': { url: 'https://excise.mp.gov.in/', domain: 'excise.mp.gov.in' },
  odisha: { url: 'https://excise.odisha.gov.in/', domain: 'excise.odisha.gov.in' },
  chhattisgarh: { url: 'https://excise.cg.nic.in/', domain: 'excise.cg.nic.in' },
  assam: { url: 'https://excise.assam.gov.in/', domain: 'excise.assam.gov.in' },
  uttarakhand: { url: 'https://excise.uk.gov.in/', domain: 'excise.uk.gov.in' },
};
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

  const publishedGuides = getPublishedGuidesByState(state.slug).filter(
    (g) => !isPastEventGuide(g.slug)
  );
  const exciseProfile = getStateExciseProfile(state.slug);

  const dataset = await getPublicDataset();
  const entries = dataset.entries;
  const todayIST = getTodayIST();
  const tomorrowIST = getTomorrowIST();

  const staticState = getStaticState(state.slug);
  const upcomingForSummary = staticState ? getUpcoming(staticState, todayIST, 1000) : [];
  const upcomingTotal = upcomingForSummary.length;
  const confirmedCount = upcomingForSummary.filter((d) => d.status === 'confirmed').length;
  const reportedCount = upcomingForSummary.filter((d) => d.status === 'reported').length;
  const expectedCount = upcomingForSummary.filter((d) => d.status === 'expected').length;
  const countParts: string[] = [];
  if (confirmedCount > 0) countParts.push(`${confirmedCount} from official orders`);
  if (reportedCount > 0) countParts.push(`${reportedCount} from news reports`);
  if (expectedCount > 0) countParts.push(`${expectedCount} expected but not yet announced`);
  const dryDaysSummaryLine =
    upcomingTotal === 0
      ? `No upcoming dry days are listed for ${state.name} yet.`
      : `We currently list ${upcomingTotal} upcoming dry days for ${state.name}: ${countParts.join(', ')}. Dates are in the calendar above.`;

  const nationalNote = state.regime === 'prohibition'
    ? `National holidays (26 January, 15 August, 2 October) are dry in ${state.name} as everywhere else, though prohibition already closes every outlet year-round. Section 135C of the Representation of the People Act, 1951 adds a 48-hour pre-poll dry window in ${state.name} constituencies during elections.`
    : upcomingTotal === 0
    ? `For ${state.name}, the three national holidays (26 January, 15 August, 2 October) are the only standing dry days in this window — no additional statewide date has been notified yet. Section 135C of the Representation of the People Act, 1951 adds a 48-hour pre-poll dry window in ${state.name} constituencies during elections.`
    : `For ${state.name}, the three national holidays (26 January, 15 August, 2 October) sit alongside the ${upcomingTotal} state dates listed above${expectedCount > 0 ? `, ${expectedCount} of which are still awaiting an official notification` : ''}. Section 135C of the Representation of the People Act, 1951 adds a 48-hour pre-poll dry window in ${state.name} constituencies during elections.`;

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

  const todaySourceLabel =
    todayEntry?.status === 'reported' ? 'News report' : 'Official order';
  const secondaryLine = isProhibition
    ? `${state.name}: prohibition state, liquor sale is banned`
    : todayStatus === 'dry'
    ? `${state.name}: dry day today (${todaySourceLabel}: ${todayEntry?.reason ?? 'Notified dry day'})`
    : todayStatus === 'maybe'
    ? `${state.name}: likely dry day (not yet announced): ${todayEntry?.reason ?? 'Expected dry day'}`
    : `${state.name}: no dry day listed for today`;

  const next30Days = isProhibition ? [] : getNextDryDays(state.slug, todayIST, 30, entries);

  const allEntries = entries.filter(
    (e) => e.state === state.slug || e.state === 'all'
  );

  const timingInfo = getStateExciseTimings(state.slug);

  const pageSources = Array.from(
    new Map(
      allEntries
        .filter((e) => Boolean(e.sourceUrl))
        .map((e) => [
          e.sourceUrl,
          {
            url: e.sourceUrl,
            label: formatEntrySourceLine(e) || e.sourceTitle || 'Official source',
          },
        ] as const)
    ).values()
  );
  const officialPortal = exciseProfile?.officialPortal
    ? { url: exciseProfile.officialPortal, label: exciseProfile.regulatoryAuthority }
    : VERIFIED_EXCISE_PORTALS[state.slug]
    ? {
        url: VERIFIED_EXCISE_PORTALS[state.slug].url,
        label: VERIFIED_EXCISE_PORTALS[state.slug].domain,
      }
    : null;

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
            ? `Yes, ${state.name} enforces year-round prohibition. Every day is a dry day.`
            : todayStatus === 'dry'
            ? `Yes, today (${formattedToday}) is a dry day in ${state.name}${todayEntry ? ` (${getEntryStatusLabel(todayEntry.status)}: ${todayEntry.reason})` : ''}.`
            : todayStatus === 'maybe'
            ? `Likely dry day (not yet announced) in ${state.name}.`
            : `No, ${formattedToday} is not a scheduled dry day in ${state.name}; licensed retail vendors operate on their normal ${state.name} schedule${timingInfo ? ` (${timingInfo.retailHours})` : ''}.`,
        },
      },
      {
        '@type': 'Question',
        name: `Are wine shops and thekas open today in ${state.name}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: isProhibition
            ? `No, ${state.name} is a prohibition state. Wine shops and thekas remain closed.`
            : todayStatus === 'dry'
            ? `No, retail wine shops and thekas in ${state.name} are closed today (${formattedToday}).`
            : todayStatus === 'maybe'
            ? `Likely dry day (not yet announced) in ${state.name}; confirm with your local shop or state excise department.`
            : `Yes, licensed retail wine shops and thekas in ${state.name} operate today (${formattedToday})${timingInfo ? ` during typical excise hours (${timingInfo.retailHours})` : ''}.`,
        },
      },
      ...bespokeFaqItems,
      {
        '@type': 'Question',
        name: `Kya aaj ${state.name} me theka ya wine shop khula hai? (Is wine shop open today?)`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: isProhibition
            ? `Nahi, ${state.name} ek prohibition (sharab-bandi) state hai. Yahan theke aur wine shops hamesha band rehte hain.`
            : todayStatus === 'dry'
            ? `Nahi, aaj (${formattedToday}) ${state.name} me dry day hone ke karan retail theke aur wine shops band hain.`
            : todayStatus === 'maybe'
            ? `Aaj (${formattedToday}) ${state.name} me likely dry day hai (order abhi announce nahi hua hai).`
            : `Haan, aaj (${formattedToday}) ${state.name} me koi dry day nahi hai, isliye sabhi licensed theke aur wine shops${timingInfo ? ` (${timingInfo.retailHours})` : ''} khule hain.`,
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
            ? `Kal (${formattedTomorrow}) ${state.name} me likely dry day hai (order abhi announce nahi hua hai).`
            : `Nahi, kal (${formattedTomorrow}) ${state.name} me koi dry day schedule nahi hai, isliye sabhi retail wine shops regular timings par khule rahenge.`,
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
                ? 'Year-round prohibition in effect. Retail liquor stores do not operate.'
                : todayStatus === 'dry' && todayEntry
                ? `${todayEntry.reason} — ${getEntryStatusLabel(todayEntry.status)}${todayEntry.status === 'reported' && todayEntry.sourcePublisher ? ` (${todayEntry.sourcePublisher})` : ''}.`
                : todayStatus === 'dry'
                ? 'Liquor retail shops and bars are closed under state excise rules.'
                : todayStatus === 'maybe'
                ? `Likely dry day (not yet announced)${todayEntry?.reason ? ` — ${todayEntry.reason}` : ''}.`
                : 'No scheduled dry day for this date.'}
            </p>
            {!isProhibition && todayStatus === 'dry' && todayEntry?.sourceUrl && (
              <a
                href={todayEntry.sourceUrl}
                target="_blank"
                rel="noopener"
                className="mt-2 inline-flex items-center gap-1 text-[11px] text-amber-400 hover:underline"
              >
                <span>
                  {formatEntrySourceLine(todayEntry) ||
                    (todayEntry.status === 'reported' && todayEntry.sourcePublisher
                      ? todayEntry.sourcePublisher
                      : 'View source')}
                </span>
                <ExternalLink className="h-3 w-3 shrink-0" />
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
                ? 'Year-round prohibition remains actively enforced.'
                : tomorrowStatus === 'dry' && tomorrowEntry
                ? `${tomorrowEntry.reason} — ${getEntryStatusLabel(tomorrowEntry.status)}${tomorrowEntry.status === 'reported' && tomorrowEntry.sourcePublisher ? ` (${tomorrowEntry.sourcePublisher})` : ''}.`
                : tomorrowStatus === 'dry'
                ? 'Dry day closure scheduled for tomorrow.'
                : tomorrowStatus === 'maybe'
                ? `Likely dry day (not yet announced)${tomorrowEntry?.reason ? ` — ${tomorrowEntry.reason}` : ''}.`
                : `No dry day order is scheduled in ${state.name} for tomorrow.`}
            </p>
            {!isProhibition && tomorrowStatus === 'dry' && tomorrowEntry?.sourceUrl && (
              <a
                href={tomorrowEntry.sourceUrl}
                target="_blank"
                rel="noopener"
                className="mt-2 inline-flex items-center gap-1 text-[11px] text-amber-400 hover:underline"
              >
                <span>
                  {formatEntrySourceLine(tomorrowEntry) ||
                    (tomorrowEntry.status === 'reported' && tomorrowEntry.sourcePublisher
                      ? tomorrowEntry.sourcePublisher
                      : 'View source')}
                </span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            )}
          </div>
        </div>

        <AdSlot id={`state-top-${state.slug}`} />

        {/* Retail Theka & Bar Operating Hours Card (only for states with explicit timing entries) */}
        {!isProhibition && timingInfo && (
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
                <span className="text-neutral-400 block text-[11]">Legal Drinking Age</span>
                <span className="font-semibold text-white mt-1 block text-xs sm:text-sm">
                  {timingInfo.legalAge} years
                </span>
              </div>
            </div>

            <p className="mt-2.5 text-[11px] text-neutral-400">
              Typical hours, may vary by district. Check locally.
            </p>
            {timingInfo.notes && (
              <p className="mt-1.5 text-[11px] text-neutral-400 italic">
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
                          {!isExpected && entry.sourceUrl ? (
                            <a
                              href={entry.sourceUrl}
                              target="_blank"
                              rel="noopener"
                              className="inline-flex items-center gap-1 text-[11px] text-amber-400 hover:underline mt-1"
                            >
                              <span>
                                {formatEntrySourceLine(entry) ||
                                  (isReported && entry.sourcePublisher
                                    ? entry.sourcePublisher
                                    : 'Source')}
                              </span>
                              <ExternalLink className="h-3 w-3 shrink-0" />
                            </a>
                          ) : null}
                        </div>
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

        <Disclaimer contextName={state.name} />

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
                Excise framework, licensing categories, border transit, and delivery rules compiled from state excise rules.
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
                <p className="text-xs text-neutral-400 bg-neutral-950/60 border border-neutral-800/80 rounded-lg px-3 py-2">
                  Compiled from {state.name}&apos;s excise rules and published department reports
                  {exciseProfile.retailModel ? `, currently under the ${exciseProfile.retailModel} model` : ''}
                  . Licensing conditions can change at short notice, so confirm with the {state.name} excise department.
                </p>
                {/* 1. Statutory Summary & Governance */}
                <div>
                  <h3 className="text-xs font-mono uppercase tracking-wider text-amber-400 mb-1.5 flex items-center gap-1.5 font-semibold">
                    <FileText className="h-3.5 w-3.5" />
                    <span>Governance &amp; Administration</span>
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

                {VERIFIED_EXCISE_PORTALS[state.slug] && (
                  <p className="text-xs text-neutral-300">
                    State excise department website:{' '}
                    <a
                      href={VERIFIED_EXCISE_PORTALS[state.slug].url}
                      target="_blank"
                      rel="noopener"
                      className="text-amber-400 underline hover:text-white"
                    >
                      {VERIFIED_EXCISE_PORTALS[state.slug].domain}
                    </a>
                  </p>
                )}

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

                {/* 6. Typical Dry Days & Election Rules */}
                <div>
                  <h3 className="text-xs font-mono uppercase tracking-wider text-amber-400 mb-1.5 flex items-center gap-1.5 font-semibold">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Typical Dry Days &amp; Election Rules</span>
                  </h3>
                  {!isProhibition && <p>{dryDaysSummaryLine}</p>}
                  <p className={`${!isProhibition ? 'mt-1.5 text-neutral-400 text-xs' : ''}`}>
                    {nationalNote}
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
              <>
                <p>
                  {state.name} is under alcohol prohibition. The possession, sale, transport, and consumption of liquor is prohibited by law.
                </p>
                <p className="text-neutral-400 text-xs">{nationalNote}</p>
              </>
            ) : (
              <>
                <p>{dryDaysSummaryLine}</p>
                <p className="text-neutral-400 text-xs">{nationalNote}</p>
              </>
            )}
            {state.slug === 'kerala' && (
              <p className="text-xs text-neutral-300 pt-1">
                For detailed legal analysis of election-related alcohol closures in Kerala, read our guide:{' '}
                <Link
                  href="/guides/kerala-dry-days-2026"
                  className="text-amber-400 underline font-medium hover:text-white"
                >
                  Learn more about Kerala&apos;s 2026 election dry-day order, including the dates and restrictions
                </Link>
                .
              </p>
            )}
            {state.slug === 'uttar-pradesh' && (
              <p className="text-xs text-neutral-300 pt-1">
                For detailed rules, shop operating hours, and interstate limits, read our guide:{' '}
                <Link
                  href="/guides/uttar-pradesh-dry-days-2026"
                  className="text-amber-400 underline font-medium hover:text-white"
                >
                  Uttar Pradesh Dry Days 2026: Dates, Rules &amp; Liquor Timings
                </Link>
                .
              </p>
            )}
            {state.slug === 'delhi' && (
              <p className="text-xs text-neutral-300 pt-1">
                For detailed rules, 10 PM government vend timings, and Gurugram/Noida border transit limits, read our guide:{' '}
                <Link
                  href="/guides/delhi-dry-days-2026"
                  className="text-amber-400 underline font-medium hover:text-white"
                >
                  Delhi Dry Days 2026: Calendar, Theka Timings &amp; NCR Rules
                </Link>
                .
              </p>
            )}
            {state.slug === 'maharashtra' && (
              <p className="text-xs text-neutral-300 pt-1">
                For detailed Mumbai and Pune rules and Wardha/Gadchiroli prohibition rules, read our guide:{' '}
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
                For detailed rules, Bengaluru pub timings, and CL-2 retail hours, read our guide:{' '}
                <Link
                  href="/guides/karnataka-dry-days-2026"
                  className="text-amber-400 underline font-medium hover:text-white"
                >
                  Karnataka Dry Days 2026: Bengaluru Timings &amp; Rules
                </Link>
                .
              </p>
            )}
            {state.slug === 'rajasthan' && (
              <p className="text-xs text-neutral-300 pt-1">
                For detailed rules on the 8 PM wine shop curfew, Jaipur/Jodhpur dates, and Mount Abu tourist limits, read our guide:{' '}
                <Link
                  href="/guides/rajasthan-dry-days-2026"
                  className="text-amber-400 underline font-medium hover:text-white"
                >
                  Rajasthan Dry Days 2026: Dates, 8 PM Theka Rules &amp; City List
                </Link>
                .
              </p>
            )}
            {state.slug === 'gujarat' && (
              <p className="text-xs text-neutral-300 pt-1">
                For legal details on Gujarat visitor liquor permits, GIFT City dining rules, and national prohibition laws, read our guide:{' '}
                <Link
                  href="/guides/dry-states-in-india-2026"
                  className="text-amber-400 underline font-medium hover:text-white"
                >
                  Dry States in India 2026: Prohibition States vs Open States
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
                  Dry States in India 2026: Prohibition States vs Open States
                </Link>
                .
              </p>
            )}
            {state.slug === 'west-bengal' && (
              <p className="text-xs text-neutral-300 pt-1">
                For detailed rules on Kolkata retail shop timings and holiday rules, read our guide:{' '}
                <Link
                  href="/guides/west-bengal-dry-days-2026"
                  className="text-amber-400 underline font-medium hover:text-white"
                >
                  West Bengal Dry Days 2026: Calendar, Kolkata Rules &amp; Guidelines
                </Link>
                .
              </p>
            )}
            {state.slug === 'goa' && (
              <p className="text-xs text-neutral-300 pt-1">
                For detailed rules on Goa excise permits, beach shack closing hours, and the 2-bottle border transit limit, read our guide:{' '}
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
                  Punjab Dry Days 2026: Vend Timings, Calendar &amp; Chandigarh Border Rules
                </Link>
                .
              </p>
            )}
            {todayIST <= '2027-01-01' && (
              <p className="text-xs text-neutral-400 pt-2 border-t border-neutral-800/60 mt-3">
                Also worth reading for {state.name} readers:{' '}
                <Link
                  href="/guides/christmas-2026-dry-day"
                  className="text-amber-400 underline font-medium hover:text-white"
                >
                  Is Christmas 2026 a Dry Day in India? (25 December Rules)
                </Link>{' '}
                &middot;{' '}
                <Link
                  href="/guides/new-year-2027-dry-day"
                  className="text-amber-400 underline font-medium hover:text-white"
                >
                  Is New Year 2027 a Dry Day? 31 Dec &amp; 1 Jan Rules in India
                </Link>
              </p>
            )}
          </div>
        </section>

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

        {/* Sources & editorial byline (E-E-A-T) */}
        <section className="my-6 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-5">
          <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2 mb-2">
            <BookOpen className="h-4 w-4 text-amber-400" />
            <span>Sources for this page</span>
          </h2>
          <p className="text-xs text-neutral-400 mb-3">
            Dry-day dates for {state.name} come from official excise orders, published department
            calendars and news reports, with {upcomingTotal} {upcomingTotal === 1 ? 'date' : 'dates'}{' '}
            currently listed{expectedCount > 0 ? ` and ${expectedCount} still awaiting an official notification` : ''}
            {' '}— always confirm with the {state.name} excise department before you travel or plan an
            event.
          </p>
          <ul className="space-y-1.5 text-xs text-neutral-300">
            {officialPortal && (
              <li className="flex items-start gap-2">
                <span className="text-amber-400 shrink-0">&bull;</span>
                <a
                  href={officialPortal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-400 underline hover:text-white inline-flex items-center gap-1"
                >
                  <span>{officialPortal.label}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              </li>
            )}
            {pageSources.map((source) => (
              <li key={source.url} className="flex items-start gap-2">
                <span className="text-amber-400 shrink-0">&bull;</span>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-400 underline hover:text-white inline-flex items-center gap-1"
                >
                  <span>{source.label}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              </li>
            ))}
            {!officialPortal && pageSources.length === 0 && (
              <li className="text-neutral-400">
                National dry days for {state.name} follow the Government of India gazetted holiday
                list; {state.name}-specific dates will be linked here as official notifications are
                published.
              </li>
            )}
          </ul>

          <div className="mt-4 pt-3 border-t border-neutral-800/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[11px] text-neutral-400">
            <p>
              Reviewed by{' '}
              <Link href="/about" className="text-amber-400 underline hover:text-white">
                {EDITOR_NAME}
              </Link>
              , {EDITOR_ROLE}. Last verified:{' '}
              <strong className="text-neutral-200">{state.lastVerified}</strong>.
            </p>
            <Link href="/about" className="text-amber-400 underline hover:text-white">
              How we compile and verify {state.name}&apos;s dry days &rarr;
            </Link>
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
