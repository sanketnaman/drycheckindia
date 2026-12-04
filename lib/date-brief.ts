/**
 * Builds the date-specific "What happens on this date" brief for /dry-days pages.
 *
 * Everything here is derived from the recorded dry-day data, so each date gets
 * its own numbers, occasion clusters, regional split, ranking and neighbours
 * instead of a shared template paragraph.
 */

export interface BriefEntry {
  stateName: string;
  region: string;
  occasion: string;
  status: string;
}

export interface DateBriefArgs {
  dateIST: string;
  /** Open-regime entries only (prohibition states are handled separately). */
  entries: BriefEntry[];
  /** Number of states/UTs that permit alcohol retail. */
  totalOpen: number;
  prohibitionNames: string[];
  /** Dry-day counts for every recorded date, including this one. */
  dryCountByDate: Array<{ date: string; count: number }>;
  /** Open states/UTs per region, for the region table totals. */
  regionTotals: Record<string, number>;
}

export interface RegionRow {
  region: string;
  dry: number;
  open: number;
}

export interface DateBrief {
  weekday: string;
  pretty: string;
  dryCount: number;
  confirmedCount: number;
  expectedCount: number;
  dryNames: string[];
  busiestRegion: string | null;
  rank: number | null;
  recordedDates: number;
  peak: { date: string; count: number } | null;
  nearest: { date: string; count: number } | null;
  paragraphs: string[];
  regions: RegionRow[];
  facts: Array<{ label: string; value: string }>;
}

const REGION_ORDER = [
  'North',
  'South',
  'East',
  'West',
  'Central',
  'North East',
  'Union Territory',
];

const DATE_FMT = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const WEEKDAY_FMT = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'UTC',
  weekday: 'long',
});

const asUtc = (dateIST: string) => new Date(`${dateIST}T12:00:00Z`);

export function prettyDate(dateIST: string): string {
  return DATE_FMT.format(asUtc(dateIST));
}

export function weekdayOf(dateIST: string): string {
  return WEEKDAY_FMT.format(asUtc(dateIST));
}

export function list(names: string[], max = 6): string {
  if (names.length <= max) return names.join(', ');
  return `${names.slice(0, max).join(', ')} and ${names.length - max} more`;
}

export function ordinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  const suffix = ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th';
  return `${n}${suffix}`;
}

export function buildDateBrief({
  dateIST,
  entries,
  totalOpen,
  prohibitionNames,
  dryCountByDate,
  regionTotals,
}: DateBriefArgs): DateBrief {
  const date = asUtc(dateIST);
  const weekday = weekdayOf(dateIST);
  const pretty = prettyDate(dateIST);

  const dryCount = entries.length;
  const dryNames = entries.map((e) => e.stateName);
  const confirmedCount = entries.filter(
    (e) => e.status === 'confirmed' || e.status === 'reported'
  ).length;
  const expectedCount = dryCount - confirmedCount;

  const isWeekend = weekday === 'Saturday' || weekday === 'Sunday';
  const dayOfMonth = date.getUTCDate();
  const lastDay = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)
  ).getUTCDate();

  const uniqueProhibitionNames = [...new Set(prohibitionNames)];
  const prohibitionList = list(uniqueProhibitionNames, 4);

  const paragraphs: string[] = [];

  // 1. Headline reading of the date itself.
  const opener = `${weekday}, ${pretty} ${isWeekend ? 'falls on a weekend' : 'is a weekday'}.`;
  if (dryCount === 0) {
    paragraphs.push(
      `${opener} None of the ${totalOpen} states and union territories that permit alcohol retail has a date-specific dry day on this date, so licensed wine shops, bars and restaurants follow their normal excise hours. ${prohibitionList} remain closed year-round as on every other date.`
    );
  } else {
    paragraphs.push(
      `${opener} ${dryCount} of the ${totalOpen} states and union territories that permit alcohol retail list a dry day on ${pretty}: ${confirmedCount} backed by a confirmed or reported excise order${expectedCount > 0 ? `, and ${expectedCount} expected but not yet notified` : ''}. The listings cover ${list(dryNames)}, while ${prohibitionList} stay closed year-round regardless of this date.`
    );
  }

  // 2. Occasion clusters — what is actually driving the closures.
  const byOccasion = new Map<string, number>();
  for (const entry of entries) {
    byOccasion.set(entry.occasion, (byOccasion.get(entry.occasion) ?? 0) + 1);
  }
  const clusters = [...byOccasion.entries()].sort((a, b) => b[1] - a[1]);

  if (clusters.length === 1) {
    paragraphs.push(
      `Every closure on ${pretty} traces to a single observance: ${clusters[0][0]}, listed in ${clusters[0][1]} ${clusters[0][1] === 1 ? 'state' : 'states'}.`
    );
  } else if (clusters.length > 1) {
    const [first, second] = clusters;
    const firstNames = entries
      .filter((e) => e.occasion === first[0])
      .map((e) => e.stateName);
    const secondNames = entries
      .filter((e) => e.occasion === second[0])
      .map((e) => e.stateName);

    paragraphs.push(
      `The largest cluster on ${pretty} is ${first[0]}, which accounts for ${first[1]} of the ${dryCount} listings (${list(firstNames, 5)}). ${second[0]} adds ${second[1]} more (${list(secondNames, 5)})${clusters.length > 2 ? `, and ${clusters.length - 2} further observances cover the rest` : ''}.`
    );
  }

  // 3. Regional split.
  const regionMap = new Map<string, number>();
  for (const entry of entries) {
    regionMap.set(entry.region, (regionMap.get(entry.region) ?? 0) + 1);
  }
  const regions: RegionRow[] = REGION_ORDER.filter(
    (r) => (regionTotals[r] ?? 0) > 0 || (regionMap.get(r) ?? 0) > 0
  ).map((region) => {
    const dry = regionMap.get(region) ?? 0;
    const total = regionTotals[region] ?? dry;
    return { region, dry, open: Math.max(total - dry, 0) };
  });

  const busiestRegions = [...regions].sort((a, b) => b.dry - a.dry).filter((r) => r.dry > 0);
  const busiestRegion = dryCount > 0 ? busiestRegions[0].region : null;

  if (dryCount > 0) {
    const quiet = regions.filter((r) => r.dry === 0).map((r) => r.region);
    paragraphs.push(
      `${busiestRegions[0].region} leads on ${pretty} with ${busiestRegions[0].dry} ${busiestRegions[0].dry === 1 ? 'closure' : 'closures'}${busiestRegions[1] ? `, followed by ${busiestRegions.slice(1, 3).map((r) => `${r.region} with ${r.dry}`).join(' and ')}` : ''}${
        quiet.length > 0
          ? `, while no open state or UT in ${list(quiet, 4)} is listed for this date and trading there continues under local excise hours.`
          : ', and every region has at least one state or UT listed for this date.'
      }`
    );
  }

  // 4. How this date compares to the rest of the recorded calendar.
  const counts = [...dryCountByDate].sort((a, b) => b.count - a.count);
  const recordedDates = counts.length;
  const rank = dryCount > 0 ? counts.findIndex((c) => c.date === dateIST) + 1 || null : null;
  const peak = counts.length > 0 ? counts[0] : null;
  const nearestRow =
    counts
      .filter((c) => c.date !== dateIST)
      .sort(
        (a, b) =>
          Math.abs(asUtc(a.date).getTime() - date.getTime()) -
          Math.abs(asUtc(b.date).getTime() - date.getTime())
      )[0] ?? null;
  const nearest = nearestRow ? { date: nearestRow.date, count: nearestRow.count } : null;

  if (dryCount > 0 && peak && nearest && counts.length > 1) {
    paragraphs.push(
      `Across the ${recordedDates} dates DryCheck currently records, this is the ${ordinal(rank ?? 1)} widest set of closures${peak.date !== dateIST ? ` — the peak is ${prettyDate(peak.date)} with ${peak.count}` : ' and the peak of the recorded calendar'}. The nearest recorded date, ${prettyDate(nearest.date)}, has ${nearest.count} ${nearest.count === 1 ? 'state' : 'states'} listed.`
    );
  } else if (dryCount === 0 && peak) {
    paragraphs.push(
      `Of the ${recordedDates} dates DryCheck records, ${counts.filter((c) => c.count === 0).length} carry no open-state closure at all, and this is one of them. The widest recorded date is ${prettyDate(peak.date)} with ${peak.count} states listed.`
    );
  }

  const facts: Array<{ label: string; value: string }> = [
    {
      label: 'Weekday',
      value: `${weekday}${isWeekend ? ' (weekend)' : ''}`,
    },
    {
      label: 'Position in month',
      value:
        dayOfMonth === 1
          ? 'First day of the month'
          : dayOfMonth === lastDay
            ? 'Last day of the month'
            : `Day ${dayOfMonth} of ${lastDay}`,
    },
    {
      label: 'Open states with a dry day',
      value: `${dryCount} of ${totalOpen}`,
    },
    {
      label: 'Expected, not yet notified',
      value: `${expectedCount}`,
    },
    {
      label: 'Busiest region',
      value: busiestRegion ?? 'None listed',
    },
    {
      label: 'Prohibition states always dry',
      value: `${uniqueProhibitionNames.length}`,
    },
  ];

  return {
    weekday,
    pretty,
    dryCount,
    confirmedCount,
    expectedCount,
    dryNames,
    busiestRegion,
    rank,
    recordedDates,
    peak: peak ? { date: peak.date, count: peak.count } : null,
    nearest,
    paragraphs,
    regions: regions.filter((r) => r.dry > 0 || r.open > 0),
    facts,
  };
}
