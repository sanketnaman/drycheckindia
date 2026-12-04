import type { StateData } from '../types';

/**
 * Karnataka state-specific dry days for 2027. The state notifies its dry-day
 * list each excise year; the 2027 notification is not out yet, so these follow
 * Karnataka's standing annual pattern and the DoPT 2027 holiday calendar.
 */
export default {
  slug: "karnataka",
  name: "Karnataka",
  regime: "open",
  lastVerified: "2026-12-04",
  dryDays: [
    { date: "2027-01-14", occasion: "Makar Sankranti", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Karnataka excise notification pending." },
    { date: "2027-03-06", occasion: "Maha Shivratri", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Karnataka excise notification pending." },
    { date: "2027-03-10", occasion: "Eid ul-Fitr", scope: "statewide", status: "expected", note: "Moon-dependent" },
    { date: "2027-03-23", occasion: "Holi", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Karnataka excise notification pending." },
    { date: "2027-03-26", occasion: "Good Friday", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Karnataka excise notification pending." },
    { date: "2027-04-07", occasion: "Ugadi", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Karnataka excise notification pending." },
    { date: "2027-04-14", occasion: "Dr B R Ambedkar Jayanti", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Karnataka excise notification pending." },
    { date: "2027-04-15", occasion: "Ram Navami", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Karnataka excise notification pending." },
    { date: "2027-04-19", occasion: "Mahavir Jayanti", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Karnataka excise notification pending." },
    { date: "2027-05-17", occasion: "Bakrid (Eid al-Adha)", scope: "statewide", status: "expected", note: "Moon-dependent" },
    { date: "2027-05-20", occasion: "Buddha Purnima", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Karnataka excise notification pending." },
    { date: "2027-06-16", occasion: "Muharram", scope: "statewide", status: "expected", note: "Moon-dependent" },
    { date: "2027-08-25", occasion: "Janmashtami", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Karnataka excise notification pending." },
    { date: "2027-09-04", occasion: "Ganesh Chaturthi", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Karnataka excise notification pending." },
    { date: "2027-10-09", occasion: "Dussehra (Vijayadashami)", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Karnataka excise notification pending." },
    { date: "2027-10-29", occasion: "Diwali (Deepavali)", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Karnataka excise notification pending." },
    { date: "2027-11-01", occasion: "Kannada Rajyotsava", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Karnataka excise notification pending." },
    { date: "2027-11-14", occasion: "Guru Nanak Jayanti", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Karnataka excise notification pending." },
  ],
} satisfies StateData;