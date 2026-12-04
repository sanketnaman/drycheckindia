import type { StateData } from '../types';

const BEVCO = {
  kind: "official" as const,
  title: "Kerala State Beverages Corporation — outlet closure days",
  url: "https://bevco.in/customerzone",
};

const MONTHLY_FIRST_DATES = [
  "2027-01-01",
  "2027-02-01",
  "2027-03-01",
  "2027-04-01",
  "2027-05-01",
  "2027-06-01",
  "2027-07-01",
  "2027-08-01",
  "2027-09-01",
  "2027-10-01",
  "2027-11-01",
];

export default {
  slug: "kerala",
  name: "Kerala",
  regime: "open",
  lastVerified: "2026-12-04",
  dryDays: [
    {
      date: "2026-12-01",
      occasion: "Monthly dry day (1st of the month)",
      scope: "statewide",
      status: "expected",
      note: "Statutory monthly closure; date carried from the BEVCO calendar.",
    },
    ...MONTHLY_FIRST_DATES.map((date) => ({
      date,
      occasion: "Monthly dry day (1st of the month)",
      scope: "statewide" as const,
      status: "confirmed" as const,
      source: BEVCO,
    })),
    {
      date: "2027-01-30",
      occasion: "Gandhi commemoration day",
      scope: "statewide",
      status: "confirmed",
      source: BEVCO,
    },
    {
      date: "2027-03-26",
      occasion: "Good Friday",
      scope: "statewide",
      status: "confirmed",
      source: BEVCO,
    },
    {
      date: "2027-06-26",
      occasion: "International Day against Drug Abuse and Illicit Trafficking",
      scope: "statewide",
      status: "confirmed",
      source: BEVCO,
    },
  ],
} satisfies StateData;