import type { StateData } from '../types';

/**
 * Rajasthan Excise Department lists five statewide dry days: Republic Day,
 * Shahid Diwas (30 Jan), Independence Day, Gandhi Jayanti and Mahavir Jayanti.
 * The national three are injected automatically; the two state-specific days
 * are listed here for 2027.
 */
export default {
  slug: "rajasthan",
  name: "Rajasthan",
  regime: "open",
  lastVerified: "2026-12-04",
  dryDays: [
    {
      date: "2027-01-30",
      occasion: "Shahid Diwas (Martyrs' Day)",
      scope: "statewide",
      status: "expected",
      note: "Rajasthan Excise statewide dry day; 2027 notification pending.",
    },
    {
      date: "2027-04-19",
      occasion: "Mahavir Jayanti",
      scope: "statewide",
      status: "expected",
      note: "Rajasthan Excise statewide dry day; date varies each year.",
    },
  ],
} satisfies StateData;