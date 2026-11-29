import type { StateData } from '../types';

export default {
  slug: "kerala",
  name: "Kerala",
  regime: "open",
  lastVerified: "2026-11-29",
  dryDays: [
    {
      date: "2026-12-01",
      occasion: "Monthly dry day (1st of the month)",
      scope: "statewide",
      status: "expected",
      note: "Carried over from old database, source pending",
    },
  ],
} satisfies StateData;
