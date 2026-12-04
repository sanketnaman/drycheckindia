import type { StateData } from '../types';

/**
 * Tamil Nadu TASMAC dry days for 2027. All state-run TASMAC retail outlets and
 * attached bars close on these dates. The 2027 TASMAC holiday list is not out
 * yet, so dates follow the 2026 TASMAC pattern and the DoPT 2027 calendar.
 */
export default {
  slug: "tamil-nadu",
  name: "Tamil Nadu",
  regime: "open",
  lastVerified: "2026-12-04",
  dryDays: [
    {
      date: "2027-01-15",
      occasion: "Thiruvalluvar Day",
      scope: "statewide",
      status: "expected",
      note: "2027 TASMAC dry day; state notification pending.",
    },
    {
      date: "2027-03-10",
      occasion: "Eid ul-Fitr (Ramzan)",
      scope: "statewide",
      status: "expected",
      note: "Moon-dependent; 2027 TASMAC notification pending.",
    },
    {
      date: "2027-03-26",
      occasion: "Good Friday",
      scope: "statewide",
      status: "expected",
      note: "2027 TASMAC dry day; state notification pending.",
    },
    {
      date: "2027-04-01",
      occasion: "Annual closing of accounts",
      scope: "statewide",
      status: "expected",
      note: "2027 TASMAC dry day; state notification pending.",
    },
    {
      date: "2027-04-14",
      occasion: "Tamil New Year / Dr B R Ambedkar Jayanti",
      scope: "statewide",
      status: "expected",
      note: "2027 TASMAC dry day; state notification pending.",
    },
    {
      date: "2027-04-19",
      occasion: "Mahavir Jayanti",
      scope: "statewide",
      status: "expected",
      note: "2027 TASMAC dry day; state notification pending.",
    },
    {
      date: "2027-05-01",
      occasion: "May Day",
      scope: "statewide",
      status: "expected",
      note: "2027 TASMAC dry day; state notification pending.",
    },
    {
      date: "2027-05-17",
      occasion: "Bakrid (Eid al-Adha)",
      scope: "statewide",
      status: "expected",
      note: "Moon-dependent; 2027 TASMAC notification pending.",
    },
    {
      date: "2027-06-16",
      occasion: "Muharram",
      scope: "statewide",
      status: "expected",
      note: "Moon-dependent; 2027 TASMAC notification pending.",
    },
    {
      date: "2027-10-29",
      occasion: "Diwali",
      scope: "statewide",
      status: "expected",
      note: "2027 TASMAC dry day; state notification pending.",
    },
  ],
} satisfies StateData;