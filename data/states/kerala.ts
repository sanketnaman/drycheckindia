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
    {
      date: "2027-01-26",
      occasion: "Republic Day",
      scope: "statewide",
      status: "expected",
      note: "National holiday, usually observed as a dry day. 2027 order not yet published.",
    },
    {
      date: "2027-08-15",
      occasion: "Independence Day",
      scope: "statewide",
      status: "expected",
      note: "National holiday, usually observed as a dry day. 2027 order not yet published.",
    },
    {
      date: "2027-10-02",
      occasion: "Gandhi Jayanti",
      scope: "statewide",
      status: "expected",
      note: "National holiday, usually observed as a dry day. 2027 order not yet published.",
    },
  ],
} satisfies StateData;
