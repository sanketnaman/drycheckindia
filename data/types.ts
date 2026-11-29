export type Source = { title: string; orderNo?: string; issued?: string; url: string };
export type DryDay = {
  date: string; // YYYY-MM-DD
  occasion: string;
  scope: 'statewide' | 'partial';
  areas?: string[];
  hours?: string;
  status: 'confirmed' | 'reported';
  source?: Source;
  note?: string;
};
export type StateData = {
  slug: string;
  name: string;
  regime: 'open' | 'prohibition' | 'partial-prohibition';
  lastVerified: string; // YYYY-MM-DD
  dryDays: DryDay[];
  timings?: { label: string; value: string; sourceUrl?: string }[];
  rules?: { title: string; body: string; sourceUrl?: string }[];
  faqs?: { q: string; a: string }[];
};
