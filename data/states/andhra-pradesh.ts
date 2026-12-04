import type { StateData } from '../types';

/**
 * Andhra Pradesh observes the three national dry days plus Makar Sankranti
 * statewide. Local collectors can add closures around Sankranti, elections or
 * public-order situations.
 */
export default {
  slug: "andhra-pradesh",
  name: "Andhra Pradesh",
  regime: "open",
  lastVerified: "2026-12-04",
  dryDays: [
    {
      date: "2027-01-14",
      occasion: "Makar Sankranti",
      scope: "statewide",
      status: "expected",
      note: "2027 date per DoPT holiday calendar; AP excise notification pending.",
    },
  ],
} satisfies StateData;