export type Correction = {
  id: string;
  date: string; // YYYY-MM-DD
  state: string;
  summary: string;
  sourceUrl?: string;
};

export const corrections: Correction[] = [];
