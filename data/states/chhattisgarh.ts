import type { StateData } from '../types';

/**
 * Chhattisgarh declares Guru Ghasidas Jayanti and Janmashtami as statewide dry
 * days in addition to the three national days. District collectors can add
 * local closures.
 */
export default {
  slug: "chhattisgarh",
  name: "Chhattisgarh",
  regime: "open",
  lastVerified: "2026-12-04",
  dryDays: [
    {
      date: "2026-12-18",
      occasion: "Guru Ghasidas Jayanti",
      scope: "statewide",
      status: "expected",
      note: "Statewide dry day in Chhattisgarh; confirm the latest district order.",
    },
    {
      date: "2027-08-25",
      occasion: "Janmashtami",
      scope: "statewide",
      status: "expected",
      note: "Statewide dry day declared for Janmashtami; 2027 notification pending.",
    },
  ],
} satisfies StateData;