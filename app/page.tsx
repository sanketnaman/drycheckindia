import { Metadata } from 'next';
import HeroAnswer from '@/components/HeroAnswer';
import LocationBanner from '@/components/LocationBanner';
import DryStateList from '@/components/DryStateList';
import UpcomingDryDays from '@/components/UpcomingDryDays';
import FeaturedGuides from '@/components/FeaturedGuides';
import StateDirectory from '@/components/StateDirectory';
import AdSlot from '@/components/AdSlot';
import JsonLd from '@/components/JsonLd';
import {
  getTodayIST,
  getTomorrowIST,
  getNationwideStatus,
  getDryStatesOn,
  getUpcomingDryDaysGrouped,
  getStatusHeadline,
  getStatusEnglish,
  formatDateDisplay,
  isDatePageIndexable,
  dateToSlug,
  SITE_URL,
  type PublicStatus,
} from '@/lib/dryday';
import { getPublicDataset } from '@/lib/public-drydays';

export const dynamic = 'force-dynamic'; // Dynamic render for accurate midnight IST rollover without KV writes

export const metadata: Metadata = {
  title: { absolute: 'Is Today a Dry Day in India? State-wise Check | DryCheck India' },
  description:
    'Aaj sookha hai ya nahi, ek nazar mein. Check whether today or tomorrow is a dry day across Indian states and UTs in IST.',
  alternates: {
    canonical: 'https://drycheck.in',
  },
  openGraph: {
    title: 'Is Today a Dry Day in India? State-wise Check | DryCheck India',
    description:
      'Instant check for alcohol store openings, dry dates, and state excise notices across all 36 Indian states and union territories.',
    url: 'https://drycheck.in',
    type: 'website',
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
    title: 'Is Today a Dry Day in India? State-wise Check | DryCheck India',
    description:
      'Instant check for alcohol store openings, dry dates, and state excise notices across all 36 Indian states and union territories.',
  },
};

export default async function HomePage() {
  const dataset = await getPublicDataset();
  const entries = dataset.entries;
  const datasetEmpty = entries.length === 0;
  const todayIST = getTodayIST();
  const tomorrowIST = getTomorrowIST();

  const todayNationwide = getNationwideStatus(todayIST, entries);
  const tomorrowNationwide = getNationwideStatus(tomorrowIST, entries);

  const heroStatus: PublicStatus = todayNationwide.status;
  const partialDry = heroStatus === 'maybe' && todayNationwide.dryCount > 0;
  const heroAnswer = partialDry
    ? 'Aaj kuch rajyon mein theka band hai.'
    : getStatusHeadline(heroStatus, todayIST);
  const heroEnglishAnswer = partialDry
    ? `Wine shops closed in ${todayNationwide.dryCount} of ${todayNationwide.totalStates} states; the rest trade normally`
    : getStatusEnglish(heroStatus);
  const heroSubtext = partialDry
    ? `Closed by excise order in ${todayNationwide.dryCount} ${todayNationwide.dryCount === 1 ? 'state' : 'states'}`
    : undefined;

  const secondaryLine = datasetEmpty
    ? 'No dry-day entries scheduled yet. Check individual state calendars for updates.'
    : heroStatus === 'dry'
    ? 'Pan-India dry day today across all states and union territories'
    : todayNationwide.dryCount > 0 && todayNationwide.maybeCount > 0
    ? `Dry day today in ${todayNationwide.dryCount} ${todayNationwide.dryCount === 1 ? 'state' : 'states'} (plus ${todayNationwide.maybeCount} likely)`
    : todayNationwide.dryCount > 0
    ? `Dry day today in ${todayNationwide.dryCount} ${todayNationwide.dryCount === 1 ? 'state' : 'states'}`
    : todayNationwide.maybeCount > 0
    ? `Likely dry day today in ${todayNationwide.maybeCount} ${todayNationwide.maybeCount === 1 ? 'state' : 'states'} (not yet announced)`
    : 'No dry day listed for today in any state';

  const dryStatesToday = getDryStatesOn(todayIST, entries);
  const dryStatesTomorrow = getDryStatesOn(tomorrowIST, entries);

  const upcoming4Weeks = getUpcomingDryDaysGrouped(todayIST, 90, entries);

  const formattedToday = formatDateDisplay(todayIST, { showDayOfWeek: true });
  const formattedTomorrow = formatDateDisplay(tomorrowIST, { showDayOfWeek: true });

  const listEmptyMessage = 'No dry days scheduled for this date';

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'DryCheck India',
    alternateName: ['DryCheck India', 'DryCheck'],
    url: 'https://drycheck.in',
    description:
      'Aaj sookha hai ya nahi, ek nazar mein. Instant check for dry days today and tomorrow across all 36 Indian states and union territories.',
  };

  return (
    <>
      <JsonLd data={websiteSchema} />

      <div className="mx-auto w-full max-w-4xl px-3 sm:px-6 pt-1 pb-12">
        <LocationBanner entries={entries} />

        <HeroAnswer
          headline="Is today a dry day?"
          answer={heroAnswer}
          englishAnswer={heroEnglishAnswer}
          statusType={heroStatus}
          subtext={heroSubtext}
          secondaryLine={secondaryLine}
          todayDateIST={todayIST}
          tomorrowDateIST={tomorrowIST}
          contextTitle="All India Status"
        />

        <DryStateList
          title="Dry Today In:"
          dateDisplay={formattedToday}
          dateSlug={isDatePageIndexable(todayIST, todayIST) ? dateToSlug(todayIST) : undefined}
          items={dryStatesToday}
          datasetEmpty={datasetEmpty}
          emptyMessage={listEmptyMessage}
        />

        <DryStateList
          title="Dry Tomorrow In:"
          dateDisplay={formattedTomorrow}
          dateSlug={isDatePageIndexable(tomorrowIST, todayIST) ? dateToSlug(tomorrowIST) : undefined}
          items={dryStatesTomorrow}
          datasetEmpty={datasetEmpty}
          emptyMessage={listEmptyMessage}
          isTomorrow
        />

        <AdSlot id="home-top" />

        <UpcomingDryDays
          groups={upcoming4Weeks}
          datasetEmpty={datasetEmpty}
        />

        <FeaturedGuides />

        <StateDirectory />

        <AdSlot id="home-bottom" />
      </div>
    </>
  );
}
