import type { StateData } from '../types';

const FESTIVAL_NOTE =
  "L-15 hotels may serve residents; L-16 to L-29, P-10, P-13 close only on 15 Aug and 2 Oct.";

const ORDER_APR_2026 = {
  kind: "official" as const,
  title: "Delhi Excise Department order",
  ref: "Order No. 181-198",
  issuedOn: "2026-04-24",
  url: "https://excise.delhi.gov.in/sites/default/files/Excise/circulars-orders/dry_day_26.pdf",
};

const ORDER_MAY_2026 = {
  kind: "official" as const,
  title: "Delhi Excise Department order",
  ref: "Order No. 389-406",
  issuedOn: "2026-05-26",
  url: "https://excise.delhi.gov.in/sites/default/files/Excise/circulars-orders/dry_day_28_05_26.pdf",
};

const ORDER_SEP_2026 = {
  kind: "official" as const,
  title: "Delhi Excise Department order",
  ref: "Order No. 1046-1063",
  issuedOn: "2026-09-24",
  url: "https://excise.delhi.gov.in/sites/default/files/Excise/circulars-orders/dry_day_notice_eng.pdf",
};

const CIRCULAR_OCT_2026 = {
  kind: "official" as const,
  title: "Delhi Excise Department circular",
  ref: "Circular No. F.Exc-M011/139/2026/1166-78",
  issuedOn: "2026-10-08",
  url: "https://excise.delhi.gov.in/sites/default/files/Excise/circulars-orders/vends_closure_9th_and_10th_october.pdf",
};

export default {
  slug: "delhi",
  name: "Delhi (NCT)",
  regime: "open",
  lastVerified: "2026-12-01",
  dryDays: [
    {
      date: "2026-05-01",
      occasion: "Buddha Purnima",
      scope: "statewide",
      status: "confirmed",
      source: ORDER_APR_2026,
      note: FESTIVAL_NOTE,
    },
    {
      date: "2026-05-28",
      occasion: "Id-ul-Zuha (Bakrid)",
      scope: "statewide",
      status: "confirmed",
      source: ORDER_MAY_2026,
      note: "Shifted from 27 May by order 389-406",
    },
    {
      date: "2026-06-26",
      occasion: "Muharram",
      scope: "statewide",
      status: "confirmed",
      source: ORDER_APR_2026,
      note: FESTIVAL_NOTE,
    },
    {
      date: "2026-08-15",
      occasion: "Independence Day",
      scope: "statewide",
      status: "confirmed",
      source: ORDER_APR_2026,
      note: FESTIVAL_NOTE,
    },
    {
      date: "2026-09-04",
      occasion: "Janmashtami",
      scope: "statewide",
      status: "confirmed",
      source: ORDER_APR_2026,
      note: FESTIVAL_NOTE,
    },
    {
      date: "2026-10-02",
      occasion: "Gandhi Jayanti",
      scope: "statewide",
      status: "confirmed",
      source: ORDER_SEP_2026,
      note: FESTIVAL_NOTE,
    },
    {
      date: "2026-10-09",
      occasion: "Closure of retail liquor vends (public order)",
      scope: "statewide",
      status: "confirmed",
      source: CIRCULAR_OCT_2026,
      note: "Retail vends with licences in Form L6, L6 & L6FG, L8, L10 and L8 & L14 only, on Delhi Police inputs",
    },
    {
      date: "2026-10-10",
      occasion: "Closure of retail liquor vends (public order)",
      scope: "statewide",
      status: "confirmed",
      source: CIRCULAR_OCT_2026,
      note: "Retail vends with licences in Form L6, L6 & L6FG, L8, L10 and L8 & L14 only, on Delhi Police inputs",
    },
    {
      date: "2026-11-08",
      occasion: "Diwali",
      scope: "statewide",
      status: "confirmed",
      source: ORDER_SEP_2026,
      note: FESTIVAL_NOTE,
    },
    {
      date: "2026-11-24",
      occasion: "Guru Nanak Jayanti",
      scope: "statewide",
      status: "confirmed",
      source: ORDER_SEP_2026,
      note: FESTIVAL_NOTE,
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
