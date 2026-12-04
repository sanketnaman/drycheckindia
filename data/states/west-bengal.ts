import type { StateData } from '../types';

/**
 * West Bengal state-specific dry days for 2027. Beyond the three national
 * days, the Excise Directorate closes liquor shops on major festival dates;
 * 2027 dates follow the DoPT 2027 holiday calendar. Poll/counting days are
 * added separately when notified.
 */
export default {
  slug: "west-bengal",
  name: "West Bengal",
  regime: "open",
  lastVerified: "2026-12-04",
  dryDays: [
    { date: "2027-01-14", occasion: "Makar Sankranti", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; West Bengal excise notification pending." },
    { date: "2027-03-06", occasion: "Maha Shivratri", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; West Bengal excise notification pending." },
    { date: "2027-03-23", occasion: "Holi", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; West Bengal excise notification pending." },
    { date: "2027-03-26", occasion: "Good Friday", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; West Bengal excise notification pending." },
    { date: "2027-04-14", occasion: "Dr B R Ambedkar Jayanti", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; West Bengal excise notification pending." },
    { date: "2027-04-15", occasion: "Ram Navami", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; West Bengal excise notification pending." },
    { date: "2027-04-19", occasion: "Mahavir Jayanti", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; West Bengal excise notification pending." },
    { date: "2027-05-17", occasion: "Bakrid (Eid al-Adha)", scope: "statewide", status: "expected", note: "Moon-dependent" },
    { date: "2027-05-20", occasion: "Buddha Purnima", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; West Bengal excise notification pending." },
    { date: "2027-06-16", occasion: "Muharram", scope: "statewide", status: "expected", note: "Moon-dependent" },
    { date: "2027-08-25", occasion: "Janmashtami", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; West Bengal excise notification pending." },
    { date: "2027-10-09", occasion: "Dussehra (Vijayadashami)", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; West Bengal excise notification pending." },
  ],
} satisfies StateData;