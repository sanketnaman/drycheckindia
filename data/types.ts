export type SourceKind = 'official' | 'news';
export type Source = {
  kind: SourceKind;
  title: string;
  ref?: string;
  issuedOn?: string; // YYYY-MM-DD
  publisher?: string;
  url: string;
  published?: string;
  orderNo?: string;
};
export type DryDay = {
  date: string; // YYYY-MM-DD
  occasion: string;
  scope: 'statewide' | 'partial';
  areas?: string[];
  hours?: string;
  status: 'confirmed' | 'reported' | 'expected';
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
