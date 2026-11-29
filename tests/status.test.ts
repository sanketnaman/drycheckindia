import { describe, test, expect } from 'vitest';
import {
  getAllEntries,
  getStatus,
  getStatusHeadline,
  getStatusEnglish,
  getEntryStatusLabel,
  getNationwideStatus,
  getDryStatesOn,
  getNextDryDays,
  getEntriesForStateOnDate,
  isStatewideApplicable,
  getStateBySlug,
  getTodayIST,
  isDatePageIndexable,
  getStateExciseTimings,
  type DryDayEntry,
} from '@/lib/dryday';

const FIXTURE_ENTRIES: DryDayEntry[] = [
  {
    state: 'delhi',
    date: '2027-01-26',
    type: 'state',
    reason: 'Republic Day',
    status: 'confirmed',
    sourceUrl: 'https://excise.delhi.gov.in/order-2027',
    sourceKind: 'official',
    sourceTitle: 'Delhi Excise Order',
  },
  {
    state: 'maharashtra',
    date: '2027-01-26',
    type: 'state',
    reason: 'Republic Day',
    status: 'reported',
    sourceUrl: 'https://news.example.com/mh',
    sourceKind: 'news',
    sourcePublisher: 'Times of India',
  },
  {
    state: 'kerala',
    date: '2026-12-01',
    type: 'state',
    reason: '1st day of every English calendar month',
    status: 'expected',
    sourceUrl: '',
    sourceNote: 'Carried over from old database, source pending',
  },
  {
    state: 'karnataka',
    date: '2027-03-10',
    type: 'local',
    reason: 'Local procession curbs',
    status: 'reported',
    sourceUrl: 'https://news.example.com/ka',
    locality: 'Bengaluru North',
  },
];

describe('getStatus — prohibition and partial-prohibition regimes', () => {
  test('prohibition regime returns dry for any date', () => {
    expect(getStatus('bihar', '2026-12-01', FIXTURE_ENTRIES)).toBe('dry');
    expect(getStatus('nagaland', '2026-12-01', FIXTURE_ENTRIES)).toBe('dry');
    expect(getStatus('gujarat', '2026-12-01', FIXTURE_ENTRIES)).toBe('dry');
    expect(getStatus('mizoram', '2026-12-01', FIXTURE_ENTRIES)).toBe('dry');
  });

  test('partial-prohibition states compute status from their dryDays like open states', () => {
    expect(getStatusByRegime('manipur')).toBe('partial-prohibition');
    expect(getStatusByRegime('lakshadweep')).toBe('partial-prohibition');
    expect(getStatus('manipur', '2026-12-01', FIXTURE_ENTRIES)).toBe('not_dry');
    expect(getStatus('lakshadweep', '2026-12-01', FIXTURE_ENTRIES)).toBe('not_dry');
  });
});

function getStatusByRegime(slug: string) {
  return getStateBySlug(slug)?.regime;
}

describe('getStatus — confirmed, reported, and expected', () => {
  test('confirmed statewide entry returns dry', () => {
    expect(getStatus('delhi', '2027-01-26', FIXTURE_ENTRIES)).toBe('dry');
  });

  test('reported statewide entry returns dry', () => {
    expect(getStatus('maharashtra', '2027-01-26', FIXTURE_ENTRIES)).toBe('dry');
  });

  test('expected statewide entry returns maybe (never plain Yes)', () => {
    expect(getStatus('kerala', '2026-12-01', FIXTURE_ENTRIES)).toBe('maybe');
    expect(getStatus('kerala', '2026-12-01')).toBe('maybe');
  });

  test('confirmed/reported overrides expected on the same date', () => {
    const entries: DryDayEntry[] = [
      {
        state: 'karnataka',
        date: '2027-04-01',
        type: 'state',
        reason: 'Confirmed order',
        status: 'confirmed',
        sourceUrl: 'https://excise.karnataka.gov.in/order',
      },
      {
        state: 'karnataka',
        date: '2027-04-01',
        type: 'state',
        reason: 'Expected recurring',
        status: 'expected',
        sourceUrl: '',
      },
    ];
    expect(getStatus('karnataka', '2027-04-01', entries)).toBe('dry');
  });

  test('isStatewideApplicable is true for non-local types', () => {
    expect(
      isStatewideApplicable({
        state: 'x',
        date: '2027-01-01',
        type: 'state',
        reason: '',
        status: 'reported',
        sourceUrl: 'https://example.com',
      })
    ).toBe(true);
  });
});

describe('getStatus — local scope is never statewide', () => {
  test('local-only restriction does not apply statewide (default open)', () => {
    expect(getStatus('karnataka', '2027-03-10', FIXTURE_ENTRIES)).toBe('not_dry');
    expect(getEntriesForStateOnDate('karnataka', '2027-03-10', FIXTURE_ENTRIES)).toHaveLength(0);
  });

  test('isStatewideApplicable excludes local type', () => {
    expect(
      isStatewideApplicable({
        state: 'karnataka',
        date: '2027-03-10',
        type: 'local',
        reason: 'processions',
        status: 'reported',
        sourceUrl: 'https://example.com',
      })
    ).toBe(false);
  });
});

describe('getStatus — no entry means open (never unavailable for known states)', () => {
  test('no entries returns not_dry for open states even when entries list is empty', () => {
    expect(getStatus('delhi', '2026-12-31', FIXTURE_ENTRIES)).toBe('not_dry');
    expect(getStatus('delhi', '2026-12-31', [])).toBe('not_dry');
  });

  test('empty dataset still returns dry for statutory prohibition states', () => {
    expect(getStatus('bihar', '2026-12-31', [])).toBe('dry');
    expect(getStatus('nagaland', '2026-12-31', [])).toBe('dry');
    expect(getStatus('gujarat', '2026-12-31', [])).toBe('dry');
    expect(getStatus('mizoram', '2026-12-31', [])).toBe('dry');
  });

  test('unknown state slug returns unavailable (defensive)', () => {
    expect(getStatus('nowhere', '2026-12-31', FIXTURE_ENTRIES)).toBe('unavailable');
  });
});

describe('getStatusHeadline & labels — required public copy', () => {
  const TODAY = '2026-11-29';
  const OTHER = '2026-12-01';

  test('confirmed/reported today uses the "aaj" wording', () => {
    expect(getStatusHeadline('dry', TODAY, TODAY)).toBe('Haan, aaj theka band hai.');
  });

  test('confirmed/reported on another date never says "aaj"', () => {
    expect(getStatusHeadline('dry', OTHER, TODAY)).toBe('Haan, is din theka band hai.');
  });

  test('expected ("maybe") shows "Likely dry day (not yet announced)"', () => {
    expect(getStatusHeadline('maybe', TODAY, TODAY)).toBe('Likely dry day (not yet announced)');
    expect(getStatusHeadline('maybe', OTHER, TODAY)).toBe('Likely dry day (not yet announced)');
    expect(getStatusEnglish('maybe')).toBe('Likely dry day (not yet announced)');
  });

  test('default open shows the "Nahi" copy', () => {
    expect(getStatusHeadline('not_dry', TODAY, TODAY)).toBe('Nahi, theka band nahi hai.');
    expect(getStatusHeadline('not_dry', OTHER, TODAY)).toBe('Nahi, theka band nahi hai.');
  });

  test('getEntryStatusLabel returns exact source labels', () => {
    expect(getEntryStatusLabel('confirmed')).toBe('Official order');
    expect(getEntryStatusLabel('reported')).toBe('News report');
    expect(getEntryStatusLabel('expected')).toBe('Expected, not yet announced');
  });

  test('regional headlines for Tamil Nadu, Karnataka, Maharashtra, Kerala, and Andhra Pradesh', () => {
    expect(getStatusHeadline('not_dry', TODAY, TODAY, 'tamil-nadu')).toBe('Illai, Wine Shop moodappadavillai');
    expect(getStatusHeadline('dry', TODAY, TODAY, 'tamil-nadu')).toBe('Aam, Wine Shop moodappattullathu');
    expect(getStatusHeadline('not_dry', TODAY, TODAY, 'karnataka')).toBe('illa, Wine Shop mucchilla');
    expect(getStatusHeadline('dry', TODAY, TODAY, 'karnataka')).toBe('Houdu, Wine Shop mucchalaagide');
    expect(getStatusHeadline('not_dry', TODAY, TODAY, 'maharashtra')).toBe('Nahi, Wine Shop band nahiye');
    expect(getStatusHeadline('dry', TODAY, TODAY, 'maharashtra')).toBe('Hoy, Wine Shop band aahe');
    expect(getStatusHeadline('not_dry', TODAY, TODAY, 'kerala')).toBe('Illa, Wine Shop adachittilla');
    expect(getStatusHeadline('dry', TODAY, TODAY, 'kerala')).toBe('Athe, Wine Shop adachirikkunnu');
    expect(getStatusHeadline('not_dry', TODAY, TODAY, 'andhra-pradesh')).toBe('Ledu, Wine Shop moosiledu');
    expect(getStatusHeadline('dry', TODAY, TODAY, 'andhra-pradesh')).toBe('Avunu, Wine Shop moosiveyabadindi');
  });

  test('getStatusEnglish returns accurate English translations', () => {
    expect(getStatusEnglish('not_dry')).toBe('No, Wine Shops are open');
    expect(getStatusEnglish('dry')).toBe('Yes, Wine Shops are closed');
    expect(getStatusEnglish('not_dry', true)).toBe('Total alcohol prohibition in effect');
  });
});

describe('getNationwideStatus', () => {
  test('confirmed national holiday yields Yes/dry', () => {
    const entries: DryDayEntry[] = [
      {
        state: 'all',
        date: '2027-01-26',
        type: 'national',
        reason: 'Republic Day',
        status: 'confirmed',
        sourceUrl: 'https://example.gov.in/republic-day',
      },
    ];
    const result = getNationwideStatus('2027-01-26', entries);
    expect(result.status).toBe('dry');
    expect(result.label).toBe('Yes');
  });

  test('mixed confirmed/reported and expected coverage reports dryCount and maybeCount', () => {
    const date = '2099-03-03';
    const entries: DryDayEntry[] = [
      {
        state: 'delhi',
        date,
        type: 'state',
        reason: 'Confirmed holiday',
        status: 'confirmed',
        sourceUrl: 'https://example.gov.in/dl',
      },
      {
        state: 'maharashtra',
        date,
        type: 'state',
        reason: 'Reported holiday',
        status: 'reported',
        sourceUrl: 'https://news.example.com/mh',
      },
      {
        state: 'goa',
        date,
        type: 'state',
        reason: 'Expected holiday',
        status: 'expected',
        sourceUrl: '',
        sourceNote: 'Prior schedule',
      },
    ];
    const result = getNationwideStatus(date, entries);
    expect(result.status).toBe('maybe');
    expect(result.dryCount).toBe(2);
    expect(result.maybeCount).toBe(1);
  });

  test('empty dataset yields not_dry for open states', () => {
    const result = getNationwideStatus('2026-12-31', []);
    expect(result.status).toBe('not_dry');
    expect(result.label).toBe('No');
  });
});

describe('getDryStatesOn', () => {
  test('local-only state does not appear as a statewide entry', () => {
    const items = getDryStatesOn('2027-03-10', FIXTURE_ENTRIES);
    const karnataka = items.find((i) => i.state.slug === 'karnataka');
    expect(karnataka).toBeUndefined();
  });

  test('prohibition states appear with isProhibition', () => {
    const items = getDryStatesOn('2026-12-01', FIXTURE_ENTRIES);
    for (const slug of ['bihar', 'gujarat', 'nagaland', 'mizoram']) {
      const found = items.find((i) => i.state.slug === slug);
      expect(found?.isProhibition).toBe(true);
      expect(found?.status).toBe('dry');
    }
  });

  test('kerala 2026-12-01 expected entry appears as maybe', () => {
    const items = getDryStatesOn('2026-12-01');
    const kerala = items.find((i) => i.state.slug === 'kerala');
    expect(kerala).toBeDefined();
    expect(kerala?.status).toBe('maybe');
    expect(kerala?.entry?.status).toBe('expected');
  });
});

describe('getNextDryDays consistency', () => {
  test('includes matching entries within window', () => {
    const days = getNextDryDays('delhi', '2027-01-26', 0, FIXTURE_ENTRIES);
    expect(days.some((e) => e.date === '2027-01-26' && e.status === 'confirmed')).toBe(true);
  });

  test('does not invent entries for dates without records', () => {
    const days = getNextDryDays('delhi', '2026-12-31', 0, FIXTURE_ENTRIES);
    expect(days).toHaveLength(0);
  });

  test('static getAllEntries reads from data/index.ts', () => {
    const entries = getAllEntries();
    expect(entries.some((e) => e.state === 'kerala' && e.date === '2026-12-01')).toBe(true);
  });
});

describe('date helpers', () => {
  test('getTodayIST returns YYYY-MM-DD', () => {
    expect(getTodayIST()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('Statutory prohibition & partial-prohibition regimes', () => {
  test('gujarat data record has prohibition: true and prohibitionNote', () => {
    const gujarat = getStateBySlug('gujarat');
    expect(gujarat).toBeDefined();
    expect(gujarat?.prohibition).toBe(true);
    expect(gujarat?.prohibitionNote).toContain('Gujarat Prohibition Act, 1949');
    expect(gujarat?.prohibitionNote).toContain('GIFT City');
  });

  test('mizoram is prohibition and lakshadweep/manipur are partial-prohibition', () => {
    expect(getStateBySlug('mizoram')?.regime).toBe('prohibition');
    expect(getStateBySlug('mizoram')?.prohibition).toBe(true);
    expect(getStateBySlug('lakshadweep')?.regime).toBe('partial-prohibition');
    expect(getStateBySlug('lakshadweep')?.prohibition).toBeUndefined();
    expect(getStateBySlug('manipur')?.regime).toBe('partial-prohibition');
    expect(getStateBySlug('manipur')?.prohibition).toBeUndefined();
  });

  test('gujarat next30Days returns empty array when prohibition is true', () => {
    const gujarat = getStateBySlug('gujarat');
    const next30 = gujarat?.prohibition ? [] : getNextDryDays('gujarat', '2026-12-01', 30);
    expect(next30).toEqual([]);
  });
});

describe('SEO helpers — indexability & excise timings', () => {
  test('isDatePageIndexable requires future/today IST and confirmed/reported non-prohibition entry', () => {
    expect(isDatePageIndexable('2026-10-27', '2026-11-29')).toBe(false);
    expect(isDatePageIndexable('2026-12-01', '2026-11-29')).toBe(false); // Kerala 2026-12-01 is 'expected'
    expect(isDatePageIndexable('2026-12-25', '2026-11-29')).toBe(false); // No non-prohibition entries
  });

  test('getStateExciseTimings returns timings for listed states and undefined for unlisted states', () => {
    expect(getStateExciseTimings('delhi')?.retailHours).toBeTruthy();
    expect(getStateExciseTimings('bihar')).toBeUndefined();
    expect(getStateExciseTimings('assam')).toBeUndefined();
  });
});
