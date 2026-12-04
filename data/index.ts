import type { DryDay, StateData } from './types';
import { NATIONAL_DRY_DAYS } from '@/lib/national-dry-days';

import andamanAndNicobarIslands from './states/andaman-and-nicobar-islands';
import andhraPradesh from './states/andhra-pradesh';
import arunachalPradesh from './states/arunachal-pradesh';
import assam from './states/assam';
import bihar from './states/bihar';
import chandigarh from './states/chandigarh';
import chhattisgarh from './states/chhattisgarh';
import dadraAndNagarHaveliAndDamanAndDiu from './states/dadra-and-nagar-haveli-and-daman-and-diu';
import delhi from './states/delhi';
import goa from './states/goa';
import gujarat from './states/gujarat';
import haryana from './states/haryana';
import himachalPradesh from './states/himachal-pradesh';
import jammuAndKashmir from './states/jammu-and-kashmir';
import jharkhand from './states/jharkhand';
import karnataka from './states/karnataka';
import kerala from './states/kerala';
import ladakh from './states/ladakh';
import lakshadweep from './states/lakshadweep';
import madhyaPradesh from './states/madhya-pradesh';
import maharashtra from './states/maharashtra';
import manipur from './states/manipur';
import meghalaya from './states/meghalaya';
import mizoram from './states/mizoram';
import nagaland from './states/nagaland';
import odisha from './states/odisha';
import puducherry from './states/puducherry';
import punjab from './states/punjab';
import rajasthan from './states/rajasthan';
import sikkim from './states/sikkim';
import tamilNadu from './states/tamil-nadu';
import telangana from './states/telangana';
import tripura from './states/tripura';
import uttarPradesh from './states/uttar-pradesh';
import uttarakhand from './states/uttarakhand';
import westBengal from './states/west-bengal';

const ALL_STATES: StateData[] = [
  andamanAndNicobarIslands,
  andhraPradesh,
  arunachalPradesh,
  assam,
  bihar,
  chandigarh,
  chhattisgarh,
  dadraAndNagarHaveliAndDamanAndDiu,
  delhi,
  goa,
  gujarat,
  haryana,
  himachalPradesh,
  jammuAndKashmir,
  jharkhand,
  karnataka,
  kerala,
  ladakh,
  lakshadweep,
  madhyaPradesh,
  maharashtra,
  manipur,
  meghalaya,
  mizoram,
  nagaland,
  odisha,
  puducherry,
  punjab,
  rajasthan,
  sikkim,
  tamilNadu,
  telangana,
  tripura,
  uttarPradesh,
  uttarakhand,
  westBengal,
].map((s) => ({
  ...s,
  dryDays:
    s.regime === 'prohibition'
      ? s.dryDays
      : [...s.dryDays, ...NATIONAL_DRY_DAYS],
}));

const SORTED_STATES: StateData[] = [...ALL_STATES].sort((a, b) =>
  a.name.localeCompare(b.name)
);

const STATE_BY_SLUG = new Map<string, StateData>(
  ALL_STATES.map((s) => [s.slug.toLowerCase(), s])
);

/** Returns all states/UTs sorted alphabetically by display name. */
export function getAllStates(): StateData[] {
  return [...SORTED_STATES];
}

/** Looks up a state/UT by its URL slug (case-insensitive). */
export function getState(slug: string): StateData | undefined {
  return STATE_BY_SLUG.get(slug.toLowerCase());
}

const IST_DATE_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
});

/** Returns today's calendar date in IST (Asia/Kolkata) as YYYY-MM-DD. */
export function todayIST(): string {
  return IST_DATE_FORMATTER.format(new Date());
}

/** Adds `n` calendar days to a YYYY-MM-DD date string without local timezone drift. */
export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  const year = dt.getUTCFullYear();
  const month = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const day = String(dt.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Evaluates dry-day status for a state on a given YYYY-MM-DD date. */
export function getStatusForDate(
  state: StateData,
  date: string
): { isDry: boolean; entry?: DryDay; regime: StateData['regime'] } {
  const entry = state.dryDays.find((d) => d.date === date);
  if (state.regime === 'prohibition') {
    return { isDry: true, ...(entry ? { entry } : {}), regime: state.regime };
  }
  return {
    isDry: Boolean(entry),
    ...(entry ? { entry } : {}),
    regime: state.regime,
  };
}

/** Returns up to `n` upcoming dry-day entries for `state` on or after `fromDate`. */
export function getUpcoming(state: StateData, fromDate: string, n: number): DryDay[] {
  if (n <= 0) return [];
  return state.dryDays
    .filter((d) => d.date >= fromDate)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, n);
}

/** Returns dry-day entries for `state` with `fromDate <= date < addDays(fromDate, days)`, sorted by date. */
export function getDryDaysInRange(
  state: StateData,
  fromDate: string,
  days: number
): DryDay[] {
  if (days <= 0) return [];
  const endExclusive = addDays(fromDate, days);
  return state.dryDays
    .filter((d) => d.date >= fromDate && d.date < endExclusive)
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Returns all states (sorted by name) that have a dry-day entry on `date`. */
export function getStatesDryOn(date: string): { state: StateData; entry: DryDay }[] {
  const results: { state: StateData; entry: DryDay }[] = [];
  for (const state of SORTED_STATES) {
    const entry = state.dryDays.find((d) => d.date === date);
    if (entry) {
      results.push({ state, entry });
    }
  }
  return results;
}
