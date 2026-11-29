import type { StateData } from '../types';

export default {
  slug: "kerala",
  name: "Kerala",
  regime: "open",
  lastVerified: "2026-11-29",
  dryDays: [
    {
      date: "2026-12-01",
      occasion: "1st day of every English calendar month",
      scope: "statewide",
      status: "expected",
      note: "Carried over from old database, source pending",
    },
  ],
} satisfies StateData;
