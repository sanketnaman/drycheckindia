/**
 * Domain helpers for dry-day status computation and state display metadata.
 *
 * All dry-day dates, statuses, and regimes come exclusively from `data/index.ts`.
 * `data/dry-days.json` is retained solely for non-date state metadata (region,
 * nearby links, statutory notes).
 */
import dryDayMetaRaw from '@/data/dry-days.json';
import {
  addDays,
  getAllStates as getStaticAllStates,
  getState as getStaticState,
  getStatesDryOn,
  todayIST,
} from '@/data/index';
import type { DryDay, SourceKind, StateData } from '@/data/types';

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://drycheck.in';

export interface StateInfo {
  slug: string;
  name: string;
  region: string;
  regime: StateData['regime'];
  prohibition?: boolean;
  prohibitionNote?: string;
  note?: string;
  lastVerified: string;
  nearby?: string[];
}

export type DryDayType = 'national' | 'festival' | 'election' | 'state' | 'local';
export type DryDayStatus = 'confirmed' | 'pending' | 'reported' | 'expected';

export interface DryDayEntry {
  state: string; // state slug or 'all'
  date: string; // YYYY-MM-DD
  type: DryDayType;
  reason: string;
  status: DryDayStatus;
  sourceUrl: string;
  sourceKind?: SourceKind;
  sourceTitle?: string;
  sourceRef?: string;
  sourceIssuedOn?: string;
  sourcePublisher?: string;
  sourceOrderNo?: string;
  sourcePublished?: string;
  sourceNote?: string;
  /** Locality scope for type='local' records. */
  locality?: string;
  hours?: string;
}

export interface DryDaysData {
  states: Array<{
    slug: string;
    name: string;
    region: string;
    prohibition?: boolean | null;
    prohibitionNote?: string;
    note?: string;
    lastVerified?: string | null;
    nearby?: string[];
  }>;
}

const metaData = dryDayMetaRaw as DryDaysData;
const META_BY_SLUG = new Map(metaData.states.map((s) => [s.slug.toLowerCase(), s]));

function toStateInfo(stateData: StateData): StateInfo {
  const meta = META_BY_SLUG.get(stateData.slug.toLowerCase());
  const isProhibition = stateData.regime === 'prohibition';
  return {
    slug: stateData.slug,
    name: stateData.name,
    region: meta?.region ?? 'India',
    regime: stateData.regime,
    ...(isProhibition ? { prohibition: true } : {}),
    ...(meta?.prohibitionNote ? { prohibitionNote: meta.prohibitionNote } : {}),
    ...(meta?.note ? { note: meta.note } : {}),
    lastVerified: stateData.lastVerified,
    ...(meta?.nearby ? { nearby: meta.nearby } : {}),
  };
}

function mapDryDayToEntry(slug: string, day: DryDay): DryDayEntry {
  return {
    state: slug,
    date: day.date,
    type: day.scope === 'partial' ? 'local' : 'state',
    reason: day.occasion,
    status: day.status,
    sourceUrl: day.source?.url ?? '',
    sourceKind: day.source?.kind,
    sourceTitle: day.source?.title,
    sourceRef: day.source?.ref ?? day.source?.orderNo,
    sourceIssuedOn: day.source?.issuedOn ?? day.source?.published,
    sourcePublisher: day.source?.publisher,
    sourceOrderNo: day.source?.orderNo,
    sourcePublished: day.source?.published,
    locality: day.areas && day.areas.length > 0 ? day.areas.join(', ') : undefined,
    hours: day.hours,
  };
}

/** Formats "Source: {title}{, ref}{, dated DD.MM.YYYY}" from source metadata. */
export function formatSourceLine(
  source?: {
    title?: string;
    ref?: string;
    orderNo?: string;
    issuedOn?: string;
    published?: string;
  } | null
): string | null {
  if (!source?.title) return null;
  const parts = [source.title];
  const ref = source.ref ?? source.orderNo;
  if (ref) parts.push(ref);
  const issuedOn = source.issuedOn ?? source.published;
  if (issuedOn && /^\d{4}-\d{2}-\d{2}$/.test(issuedOn)) {
    const [y, m, d] = issuedOn.split('-');
    parts.push(`dated ${d}.${m}.${y}`);
  }
  return `Source: ${parts.join(', ')}`;
}

/** Formats "Source: {title}{, ref}{, dated DD.MM.YYYY}" from a DryDayEntry. */
export function formatEntrySourceLine(
  entry: Pick<
    DryDayEntry,
    'sourceTitle' | 'sourceRef' | 'sourceOrderNo' | 'sourceIssuedOn' | 'sourcePublished'
  >
): string | null {
  return formatSourceLine({
    title: entry.sourceTitle,
    ref: entry.sourceRef,
    orderNo: entry.sourceOrderNo,
    issuedOn: entry.sourceIssuedOn,
    published: entry.sourcePublished,
  });
}

/**
 * Local restrictions (police-limits, municipal orders, etc.) are never
 * treated as statewide.
 */
export function isStatewideApplicable(entry: DryDayEntry): boolean {
  return entry.type !== 'local';
}

function getStatewideEntriesOn(
  stateSlug: string,
  dateIST: string,
  entries: DryDayEntry[]
): DryDayEntry[] {
  return entries.filter(
    (e) =>
      (e.state === stateSlug || e.state === 'all') &&
      e.date === dateIST &&
      isStatewideApplicable(e)
  );
}

const MONTH_NAMES_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MONTH_NAMES_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const WEEKDAY_NAMES_LONG = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

const WEEKDAY_NAMES_SHORT = [
  'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat',
];

const MONTH_NAMES = MONTH_NAMES_LONG.map((m) => m.toLowerCase());

/** Returns current date in Asia/Kolkata (IST) as 'YYYY-MM-DD'. */
export function getTodayIST(): string {
  return todayIST();
}

/** Adds offset days to an IST YYYY-MM-DD string. */
export function getDateFromOffsetIST(offsetDays: number, baseDateStr?: string): string {
  return addDays(baseDateStr || todayIST(), offsetDays);
}

export function getTomorrowIST(): string {
  return addDays(todayIST(), 1);
}

export function getAllStates(): StateInfo[] {
  return getStaticAllStates().map(toStateInfo);
}

export function getStateBySlug(slug: string): StateInfo | undefined {
  const found = getStaticState(slug);
  return found ? toStateInfo(found) : undefined;
}

/** Returns all dry-day entries across all states from `data/index.ts`. */
export function getAllEntries(): DryDayEntry[] {
  const out: DryDayEntry[] = [];
  for (const state of getStaticAllStates()) {
    for (const day of state.dryDays) {
      out.push(mapDryDayToEntry(state.slug, day));
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

/** Converts YYYY-MM-DD to a human-readable slug like '2-october-2026'. */
export function dateToSlug(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const year = parts[0];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  const monthName = MONTH_NAMES[monthIdx] || 'unknown';
  return `${day}-${monthName}-${year}`;
}

/** True only for a real calendar date inside the range this site covers. */
function isRealCalendarDate(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (year < 2000 || year > 2100) return false;
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

/** Converts slug like '2-october-2026' or '2026-10-02' back to 'YYYY-MM-DD'. Returns null for impossible dates so the route can 404. */
export function slugToDate(slug: string): string | null {
  if (!slug) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(slug)) {
    const [y, m, d] = slug.split('-').map(Number);
    return isRealCalendarDate(y, m, d) ? slug : null;
  }
  const parts = slug.toLowerCase().split('-');
  if (parts.length === 3) {
    const day = parseInt(parts[0], 10);
    const monthName = parts[1];
    const year = parseInt(parts[2], 10);
    const monthIdx = MONTH_NAMES.indexOf(monthName);
    if (!isNaN(day) && monthIdx !== -1 && !isNaN(year) && isRealCalendarDate(year, monthIdx + 1, day)) {
      const padM = String(monthIdx + 1).padStart(2, '0');
      const padD = String(day).padStart(2, '0');
      return `${year}-${padM}-${padD}`;
    }
  }
  return null;
}

/** Formats YYYY-MM-DD deterministically. */
export function formatDateDisplay(
  dateStr: string,
  options?: { showDayOfWeek?: boolean; fullMonth?: boolean; shortFormat?: boolean }
): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3) return dateStr;
  const y = parts[0];
  const m = parts[1];
  const d = parts[2];

  const dt = new Date(Date.UTC(y, m - 1, d));
  const dayOfWeekIdx = dt.getUTCDay();

  if (options?.shortFormat) {
    const month = MONTH_NAMES_LONG[m - 1] || '';
    const weekday = WEEKDAY_NAMES_LONG[dayOfWeekIdx] || '';
    return `${d} ${month}, ${weekday}`;
  }

  const showDayOfWeek = options?.showDayOfWeek !== false;
  const fullMonth = options?.fullMonth ?? true;

  const monthStr = fullMonth ? (MONTH_NAMES_LONG[m - 1] || '') : (MONTH_NAMES_SHORT[m - 1] || '');
  const dayOfWeekStr = showDayOfWeek ? `${WEEKDAY_NAMES_SHORT[dayOfWeekIdx]}, ` : '';

  return `${dayOfWeekStr}${d} ${monthStr} ${y}`;
}

export type PublicStatus = 'dry' | 'not_dry' | 'maybe' | 'unavailable';

const DRY_ELIGIBLE_STATUSES: ReadonlySet<DryDayStatus> = new Set(['confirmed', 'reported']);

/**
 * Returns dry status for a specific state on a specific date:
 * - prohibition regime -> 'dry'
 * - confirmed or reported statewide entry -> 'dry'
 * - expected statewide entry -> 'maybe' ("Likely dry day (not yet announced)")
 * - no eligible statewide entry -> 'not_dry'
 * - unknown state slug -> 'unavailable'
 */
export function getStatus(
  stateSlug: string,
  dateIST: string,
  entries?: DryDayEntry[]
): PublicStatus {
  const state = getStateBySlug(stateSlug);
  if (!state) {
    return 'unavailable';
  }
  if (state.regime === 'prohibition' || state.prohibition === true) {
    return 'dry';
  }

  const source = entries ?? getAllEntries();
  const statewide = getStatewideEntriesOn(state.slug, dateIST, source);

  if (statewide.some((e) => DRY_ELIGIBLE_STATUSES.has(e.status))) {
    return 'dry';
  }
  if (statewide.some((e) => e.status === 'expected')) {
    return 'maybe';
  }

  return 'not_dry';
}

interface StateHeadlineCopy {
  dry: string;
  not_dry: string;
}

export const REGIONAL_HEADLINES: Record<string, StateHeadlineCopy> = {
  'tamil-nadu': {
    dry: 'Aam, Wine Shop moodappattullathu',
    not_dry: 'Illai, Wine Shop moodappadavillai',
  },
  'karnataka': {
    dry: 'Houdu, Wine Shop mucchalaagide',
    not_dry: 'illa, Wine Shop mucchilla',
  },
  'maharashtra': {
    dry: 'Hoy, Wine Shop band aahe',
    not_dry: 'Nahi, Wine Shop band nahiye',
  },
  'kerala': {
    dry: 'Athe, Wine Shop adachirikkunnu',
    not_dry: 'Illa, Wine Shop adachittilla',
  },
  'andhra-pradesh': {
    dry: 'Avunu, Wine Shop moosiveyabadindi',
    not_dry: 'Ledu, Wine Shop moosiledu',
  },
  'telangana': {
    dry: 'Avunu, Wine Shop moosiveyabadindi',
    not_dry: 'Ledu, Wine Shop moosiledu',
  },
};

export function getStatusHeadline(
  status: PublicStatus,
  dateIST: string,
  todayISTOrStateSlug?: string,
  stateSlug?: string
): string {
  let today = todayIST();
  let slug = stateSlug;

  if (todayISTOrStateSlug) {
    if (todayISTOrStateSlug.includes('-') && /^\d{4}-\d{2}-\d{2}$/.test(todayISTOrStateSlug)) {
      today = todayISTOrStateSlug;
    } else {
      slug = todayISTOrStateSlug;
    }
  }

  if (slug && REGIONAL_HEADLINES[slug]) {
    const regional = REGIONAL_HEADLINES[slug];
    if (status === 'dry') return regional.dry;
    if (status === 'not_dry') return regional.not_dry;
    if (status === 'maybe') return 'Likely dry day (not yet announced)';
  }

  switch (status) {
    case 'dry':
      return dateIST === today
        ? 'Haan, aaj theka band hai.'
        : 'Haan, is din theka band hai.';
    case 'maybe':
      return 'Likely dry day (not yet announced)';
    case 'unavailable':
      return "Choose your state to check today's status";
    default:
      return 'Nahi, theka band nahi hai.';
  }
}

export function getStatusEnglish(
  status: PublicStatus,
  isProhibition?: boolean
): string {
  if (isProhibition) {
    return 'Total alcohol prohibition in effect';
  }
  switch (status) {
    case 'dry':
      return 'Yes, Wine Shops are closed';
    case 'not_dry':
      return 'No, Wine Shops are open';
    case 'maybe':
      return 'Likely dry day (not yet announced)';
    case 'unavailable':
      return "Choose your state to check today's status";
  }
}

/** Human-readable source label for a DryDay status. */
export function getEntryStatusLabel(status: DryDayStatus): string {
  switch (status) {
    case 'confirmed':
      return 'Official order';
    case 'reported':
      return 'News report';
    case 'expected':
    case 'pending':
      return 'Expected, not yet announced';
  }
}

export const PARTIAL_PROHIBITION_LABEL =
  'Partial prohibition: sale allowed only in licensed areas or outlets';

/** Get active statewide entries for a specific state on a date. */
export function getEntriesForStateOnDate(
  stateSlug: string,
  dateIST: string,
  entries?: DryDayEntry[]
): DryDayEntry[] {
  return getStatewideEntriesOn(stateSlug, dateIST, entries ?? getAllEntries());
}

/** Nationwide aggregate status for a date. */
export function getNationwideStatus(
  dateIST: string,
  entries?: DryDayEntry[]
): {
  status: 'dry' | 'not_dry' | 'maybe';
  label: 'Yes' | 'No' | 'Maybe';
  dryCount: number;
  maybeCount: number;
  totalStates: number;
} {
  const source = entries ?? getAllEntries();
  const allStates = getAllStates();
  const nonProhibitionStates = allStates.filter((s) => !s.prohibition);
  const dryStates = nonProhibitionStates.filter((s) => getStatus(s.slug, dateIST, source) === 'dry');
  const maybeStates = nonProhibitionStates.filter(
    (s) => getStatus(s.slug, dateIST, source) === 'maybe'
  );

  const nationalHoliday = source.find(
    (e) =>
      e.state === 'all' &&
      e.date === dateIST &&
      DRY_ELIGIBLE_STATUSES.has(e.status) &&
      isStatewideApplicable(e)
  );

  if (
    nationalHoliday ||
    (nonProhibitionStates.length > 0 && dryStates.length === nonProhibitionStates.length)
  ) {
    return {
      status: 'dry',
      label: 'Yes',
      dryCount: allStates.length,
      maybeCount: 0,
      totalStates: allStates.length,
    };
  }

  if (dryStates.length > 0 || maybeStates.length > 0) {
    return {
      status: 'maybe',
      label: 'Maybe',
      dryCount: dryStates.length,
      maybeCount: maybeStates.length,
      totalStates: allStates.length,
    };
  }

  return {
    status: 'not_dry',
    label: 'No',
    dryCount: 0,
    maybeCount: 0,
    totalStates: allStates.length,
  };
}

/**
 * Returns states with a statewide dry-day entry (or prohibition regime) on `dateIST`.
 * Confirmed and reported entries map to status `'dry'`; expected entries map to `'maybe'`.
 */
export function getDryStatesOn(
  dateIST: string,
  entries?: DryDayEntry[]
): {
  state: StateInfo;
  entry?: DryDayEntry;
  status: 'dry' | 'maybe';
  isProhibition?: boolean;
}[] {
  const source = entries ?? getAllEntries();
  const result: {
    state: StateInfo;
    entry?: DryDayEntry;
    status: 'dry' | 'maybe';
    isProhibition?: boolean;
  }[] = [];

  for (const state of getAllStates()) {
    if (state.prohibition) {
      result.push({
        state,
        status: 'dry',
        isProhibition: true,
      });
      continue;
    }

    const stateEntries = getStatewideEntriesOn(state.slug, dateIST, source);
    const confirmed = stateEntries.find((e) => e.status === 'confirmed');
    const reported = stateEntries.find((e) => e.status === 'reported');
    const expected = stateEntries.find((e) => e.status === 'expected');

    if (confirmed) {
      result.push({ state, entry: confirmed, status: 'dry', isProhibition: false });
    } else if (reported) {
      result.push({ state, entry: reported, status: 'dry', isProhibition: false });
    } else if (expected) {
      result.push({ state, entry: expected, status: 'maybe', isProhibition: false });
    }
  }

  return result;
}

/**
 * Get dry days for a state or nationwide ('all') within `days` from `fromDateIST`.
 * Local entries are included for display but never affect statewide getStatus().
 */
export function getNextDryDays(
  stateSlug: string,
  fromDateIST: string,
  days: number,
  entries?: DryDayEntry[]
): DryDayEntry[] {
  const endDate = getDateFromOffsetIST(days, fromDateIST);
  const source = entries ?? getAllEntries();

  const matched = source.filter((e) => {
    const isStateMatch = stateSlug === 'all' || e.state === stateSlug || e.state === 'all';
    return isStateMatch && e.date >= fromDateIST && e.date <= endDate;
  });

  return matched.sort((a, b) => a.date.localeCompare(b.date));
}

/** Group upcoming dry days across India for next N days by date. */
export function getUpcomingDryDaysGrouped(
  fromDateIST: string,
  days: number,
  entries?: DryDayEntry[]
): {
  date: string;
  slug: string;
  displayDate: string;
  entries: DryDayEntry[];
  statesCount: number;
  isNational: boolean;
}[] {
  const groupedSource = getNextDryDays('all', fromDateIST, days, entries);
  const allStatesCount = getAllStates().length;
  const map = new Map<string, DryDayEntry[]>();

  for (const entry of groupedSource) {
    const existing = map.get(entry.date) || [];
    existing.push(entry);
    map.set(entry.date, existing);
  }

  const result: {
    date: string;
    slug: string;
    displayDate: string;
    entries: DryDayEntry[];
    statesCount: number;
    isNational: boolean;
  }[] = [];

  const sortedDates = Array.from(map.keys()).sort();
  for (const date of sortedDates) {
    const dateEntries = map.get(date)!;
    const isNational = dateEntries.some((e) => e.state === 'all' || e.type === 'national');
    const stateCount = isNational
      ? allStatesCount
      : new Set(dateEntries.map((e) => e.state)).size;

    result.push({
      date,
      slug: dateToSlug(date),
      displayDate: formatDateDisplay(date, { showDayOfWeek: true }),
      entries: dateEntries,
      statesCount: stateCount,
      isNational,
    });
  }

  return result;
}

/**
 * Returns true when `/dry-days/<date>` should be indexed: `dateIST` is today or
 * in the future (IST) and at least one non-prohibition state has a confirmed or
 * reported dry-day entry on that date.
 */
export function isDatePageIndexable(
  dateIST: string,
  referenceTodayIST = todayIST()
): boolean {
  if (dateIST < referenceTodayIST) {
    return false;
  }
  return getStatesDryOn(dateIST).some(
    ({ state, entry }) =>
      state.regime !== 'prohibition' &&
      (entry.status === 'confirmed' || entry.status === 'reported')
  );
}

export interface StateTimingInfo {
  retailHours: string;
  barHours: string;
  legalAge: number;
  notes?: string;
}

export const STATE_EXCISE_TIMINGS: Record<string, StateTimingInfo> = {
  'uttar-pradesh': {
    retailHours: '10:00 AM – 10:00 PM',
    barHours: '10:00 AM – 1:00 AM (Star hotels up to 4:00 AM)',
    legalAge: 21,
    notes: 'Alcohol transport into UP from Delhi or Haryana is strictly prohibited without special transit permit.',
  },
  'delhi': {
    retailHours: '10:00 AM – 10:00 PM',
    barHours: '11:00 AM – 1:00 AM (Select luxury venues up to 3:00 AM)',
    legalAge: 21,
    notes: 'Retail sales managed by Delhi government corporations (DTTDC, DSIIDC, DCCWS, DSCSC).',
  },
  'maharashtra': {
    retailHours: '10:00 AM – 10:30 PM (Country liquor 10 AM – 10 PM)',
    barHours: '11:00 AM – 1:30 AM (Varies by municipal corporation permit)',
    legalAge: 25,
    notes: 'FL-I/FL-II permits required under Bombay Prohibition Act. Wardha and Gadchiroli are total dry districts.',
  },
  'karnataka': {
    retailHours: '10:00 AM – 10:30 PM (CL-2 retail outlets)',
    barHours: '10:00 AM – 11:30 PM (Clubs and pubs up to 1:00 AM on weekends)',
    legalAge: 21,
    notes: 'Excise governed under Karnataka Excise Act, 1965.',
  },
  'tamil-nadu': {
    retailHours: '12:00 PM (Noon) – 10:00 PM (TASMAC outlets)',
    barHours: '11:00 AM – 11:00 PM (FL-3 hotel bars)',
    legalAge: 21,
    notes: 'All retail liquor sales exclusively monopolized by state-run TASMAC.',
  },
  'kerala': {
    retailHours: '10:00 AM – 9:00 PM (BEVCO & Consumerfed stores)',
    barHours: '11:00 AM – 11:00 PM (FL-3 bars)',
    legalAge: 23,
    notes: 'Kerala has traditionally closed liquor outlets on the 1st of each month; check the calendar for listed dates.',
  },
  'rajasthan': {
    retailHours: '10:00 AM – 8:00 PM (Strict early closure)',
    barHours: '11:00 AM – 11:00 PM (Heritage hotel bars up to 12:00 AM)',
    legalAge: 21,
    notes: 'Retail wine shops close strictly at 8:00 PM under Rajasthan Excise Department rules.',
  },
  'haryana': {
    retailHours: '8:00 AM – 12:00 Midnight (Select Gurugram zones have 24-hour retail permits)',
    barHours: '9:00 AM – 1:00 AM (Gurugram cyber hubs extend to 3:00 AM or 24/7 with special fee)',
    legalAge: 21,
    notes: 'Haryana allows extended operating hours and microbreweries in Gurugram and Faridabad.',
  },
  'west-bengal': {
    retailHours: '12:00 PM (Noon) – 10:00 PM',
    barHours: '12:00 PM – 12:00 Midnight',
    legalAge: 21,
    notes: 'Excise regulated by West Bengal State Beverages Corporation (BEVCO).',
  },
  'goa': {
    retailHours: '9:00 AM – 11:00 PM',
    barHours: '9:00 AM – 1:00 AM (Select coastal bars up to 4:00 AM)',
    legalAge: 18,
    notes: 'Goa enforces among the lowest excise duties in India with legal drinking age 18.',
  },
};

export function getStateExciseTimings(stateSlug: string): StateTimingInfo | undefined {
  return STATE_EXCISE_TIMINGS[stateSlug];
}

export const STATE_TITLE_ALIASES: Record<string, string> = {
  'uttar-pradesh': 'UP',
  'madhya-pradesh': 'MP',
  'tamil-nadu': 'Tamil Nadu',
  'puducherry': 'Puducherry (Pondicherry)',
  'jammu-and-kashmir': 'J&K',
  'andhra-pradesh': 'Andhra Pradesh',
  'west-bengal': 'West Bengal',
  'dadra-and-nagar-haveli-and-daman-and-diu': 'Daman & Diu',
  'andaman-and-nicobar-islands': 'Andaman & Nicobar',
  'himachal-pradesh': 'Himachal',
  'arunachal-pradesh': 'Arunachal',
  'chhattisgarh': 'Chhattisgarh',
};

export function getTitleStateName(slug: string, fallbackName: string): string {
  return STATE_TITLE_ALIASES[slug] ?? fallbackName;
}

export const STATE_H1_ALIASES: Record<string, string> = {
  'uttar-pradesh': ' (UP)',
  'madhya-pradesh': ' (MP)',
  'puducherry': ' (Pondicherry)',
  'jammu-and-kashmir': ' (J&K)',
  'andaman-and-nicobar-islands': ' (Andaman & Nicobar)',
  'himachal-pradesh': ' (Himachal)',
  'arunachal-pradesh': ' (Arunachal)',
};

export const STATE_DESCRIPTION_ALIASES: Record<string, string> = {
  'uttar-pradesh': ' (UP)',
  'madhya-pradesh': ' (MP)',
  'tamil-nadu': ' (Tamilnadu)',
  'puducherry': ' (Pondicherry)',
  'jammu-and-kashmir': ' (J&K)',
  'andaman-and-nicobar-islands': ' (Andaman & Nicobar)',
};

export function formatDayMonthDisplay(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3) return dateStr;
  const m = parts[1];
  const d = parts[2];
  const monthStr = MONTH_NAMES_SHORT[m - 1] || '';
  return `${d} ${monthStr}`;
}

export function getStatePageTitle(slug: string, stateName: string, _dateStr?: string): string {
  const short = getTitleStateName(slug, stateName);
  let title = `Is Today a Dry Day in ${short}? Theka Status & Rules`;
  if (title.length > 55) {
    title = `Is Today a Dry Day in ${short}? Theka Status`;
  }
  if (title.length > 55) {
    title = `Is Today a Dry Day in ${short}?`;
  }
  return title;
}

export function getStateDescription(stateName: string, stateSlug: string): string {
  const alias = STATE_DESCRIPTION_ALIASES[stateSlug] || '';
  let desc = `Is today a dry day in ${stateName}${alias}? Live status for today and tomorrow, wine shop / theka and bar open or closed, plus the 2026 dry day list.`;
  if (desc.length > 155) {
    desc = `Is today a dry day in ${stateName}? Live status for today and tomorrow, wine shop / theka and bar open or closed, plus the 2026 dry day list.`;
  }
  if (desc.length > 155) {
    desc = `Is today a dry day in ${stateName}? Live status, wine shop / theka and bar open or closed, plus the 2026 dry day list.`;
  }
  return desc;
}
