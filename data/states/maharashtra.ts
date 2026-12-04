import type { StateData } from '../types';

const BOMBAY_TIMES = {
  kind: "news" as const,
  title: "Bombay Times — Dry Days in December 2026 (Maharashtra)",
  url: "https://www.bombaytimes.com/festivals/dry-days-in-december-2026-in-maharashtra-check-dates-when-liquor-shops-will-remain-closed-across-the-state/21553",
  publisher: "Bombay Times",
};

/**
 * Maharashtra's statewide dry days. The eight standing days under the
 * Maharashtra Prohibition Act are fixed each year; 2027 dates follow the
 * DoPT 2027 holiday calendar and the state's standing list.
 */
export default {
  slug: "maharashtra",
  name: "Maharashtra",
  regime: "open",
  lastVerified: "2026-12-04",
  dryDays: [
    {
      date: "2026-12-06",
      occasion: "Mahaparinirvan Diwas (Dr B R Ambedkar death anniversary)",
      scope: "statewide",
      status: "reported",
      source: BOMBAY_TIMES,
    },
    {
      date: "2026-12-25",
      occasion: "Christmas",
      scope: "statewide",
      status: "reported",
      source: BOMBAY_TIMES,
    },
    { date: "2027-01-30", occasion: "Martyrs' Day (Shaheed Diwas)", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Maharashtra excise notification pending." },
    { date: "2027-04-14", occasion: "Dr B R Ambedkar Jayanti", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Maharashtra excise notification pending." },
    { date: "2027-05-01", occasion: "Maharashtra Day", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Maharashtra excise notification pending." },
    { date: "2027-07-14", occasion: "Ashadhi Ekadashi (Pandharpur Yatra)", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Maharashtra excise notification pending." },
    { date: "2027-09-04", occasion: "Ganesh Chaturthi", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Maharashtra excise notification pending." },
    { date: "2027-09-14", occasion: "Anant Chaturdashi (Ganesh Visarjan)", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Maharashtra excise notification pending." },
    { date: "2027-10-29", occasion: "Diwali", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Maharashtra excise notification pending." },
    { date: "2027-11-10", occasion: "Kartiki Ekadashi", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Maharashtra excise notification pending." },
    { date: "2027-11-14", occasion: "Guru Nanak Jayanti", scope: "statewide", status: "expected", note: "2027 date per DoPT holiday calendar; Maharashtra excise notification pending." },
  ],
} satisfies StateData;