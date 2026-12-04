import type { StateData } from '../types';

/**
 * The Assam Excise Department lists three national days plus the Janmotsava
 * of Sri Sri Sankardeva as standing dry days. District administrations add
 * election and festival closures.
 */
export default {
  slug: "assam",
  name: "Assam",
  regime: "open",
  lastVerified: "2026-12-04",
  dryDays: [
    {
      date: "2027-10-10",
      occasion: "Srimanta Sankardeva Janmotsav",
      scope: "statewide",
      status: "expected",
      note: "Assam Excise lists Sankardeva Janmotsava as an annual dry day; 2027 tithi date.",
    },
  ],
} satisfies StateData;