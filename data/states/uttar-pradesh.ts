import type { StateData } from '../types';

const NEWS24 = {
  kind: "news" as const,
  title: "News24 — Dry days in Delhi-NCR and Uttar Pradesh",
  url: "https://news24online.com/india/liquor-shops-in-delhi-ncr-up-to-remain-closed-on-these-days-in-october-november-december-check-full-list-of-dry-days/942312",
  publisher: "News24",
};

/**
 * Uttar Pradesh dry days. UP retail rules fix Republic Day, Ambedkar Jayanti,
 * Independence Day and Gandhi Jayanti (national ones are injected), with
 * additional collector-notified days such as Holi, Dussehra and Diwali.
 */
export default {
  slug: "uttar-pradesh",
  name: "Uttar Pradesh",
  regime: "open",
  lastVerified: "2026-12-04",
  dryDays: [
    {
      date: "2026-12-25",
      occasion: "Christmas",
      scope: "statewide",
      status: "reported",
      source: NEWS24,
    },
    { date: "2027-03-23", occasion: "Holi", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; UP excise notification pending." },
    { date: "2027-04-14", occasion: "Dr B R Ambedkar Jayanti", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; UP excise notification pending." },
    { date: "2027-10-09", occasion: "Dussehra (Vijayadashami)", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; UP excise notification pending." },
    { date: "2027-10-29", occasion: "Diwali", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; UP excise notification pending." },
    { date: "2027-11-14", occasion: "Guru Nanak Jayanti", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; UP excise notification pending." },
  ],
} satisfies StateData;