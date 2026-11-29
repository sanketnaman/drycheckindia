import type { StateData } from '../types';

export default {
  slug: "lakshadweep",
  name: "Lakshadweep",
  regime: "partial-prohibition", // TODO: verify regime
  lastVerified: "2026-11-29",
  dryDays: [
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
