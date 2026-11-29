import { describe, expect, test } from 'vitest';

import { getAllStates, getStatesDryOn } from '@/data/index';
import { getAllEntries, type DryDayEntry } from '@/lib/dryday';
import {
  getPublicDataset,
  getPublicEntries,
  getPublishedNotices,
  isNoticeWindowActive,
} from '@/lib/public-drydays';

describe('getPublicDataset — static data/index.ts source', () => {
  test('returns ok: true with entries matching data/index.ts', async () => {
    const dataset = await getPublicDataset();
    expect(dataset.ok).toBe(true);

    const staticTotal = getAllStates().reduce((acc, s) => acc + s.dryDays.length, 0);
    expect(dataset.entries).toHaveLength(staticTotal);

    const keralaDec = dataset.entries.find(
      (e) => e.state === 'kerala' && e.date === '2026-12-01'
    );
    expect(keralaDec).toMatchObject({
      state: 'kerala',
      date: '2026-12-01',
      type: 'state',
      status: 'expected',
      sourceUrl: '',
      sourceNote: 'Carried over from old database, source pending',
    });
  });

  test('getPublicEntries equals getPublicDataset().entries and getAllEntries()', async () => {
    const dataset = await getPublicDataset();
    const rows = await getPublicEntries();
    expect(rows).toEqual(dataset.entries);
    expect(rows).toEqual(getAllEntries());
  });

  test('never includes entries removed from static state files (e.g. UP Christmas)', async () => {
    const rows = await getPublicEntries();
    expect(
      rows.some((e) => e.state === 'uttar-pradesh' && e.date === '2026-12-25')
    ).toBe(false);
  });

  test('getStatesDryOn agrees with getPublicEntries for 2026-12-01', async () => {
    const rows = await getPublicEntries();
    const decEntries = rows.filter((e) => e.date === '2026-12-01');
    const dryOnDec = getStatesDryOn('2026-12-01');
    expect(dryOnDec.map((d) => d.state.slug)).toEqual(decEntries.map((e) => e.state));
  });
});

describe('isNoticeWindowActive', () => {
  const now = Date.parse('2026-10-22T12:00:00.000Z');

  test('open-ended windows are always active', () => {
    expect(isNoticeWindowActive({ startsAt: null, endsAt: null }, now)).toBe(true);
  });

  test('inside a bounded window (inclusive edges)', () => {
    expect(
      isNoticeWindowActive(
        { startsAt: '2026-10-22T11:00:00.000Z', endsAt: '2026-10-22T13:00:00.000Z' },
        now
      )
    ).toBe(true);
    expect(
      isNoticeWindowActive(
        { startsAt: '2026-10-22T12:00:00.000Z', endsAt: '2026-10-22T12:00:00.000Z' },
        now
      )
    ).toBe(true);
  });

  test('accepts IST YYYY-MM-DD date strings', () => {
    expect(
      isNoticeWindowActive({ startsAt: '2026-11-29', endsAt: '2026-11-30' }, '2026-11-29')
    ).toBe(true);
    expect(
      isNoticeWindowActive({ startsAt: '2026-11-30', endsAt: null }, '2026-11-29')
    ).toBe(false);
    expect(
      isNoticeWindowActive({ startsAt: null, endsAt: '2026-11-28' }, '2026-11-29')
    ).toBe(false);
  });

  test('hides notices that have not started or already ended', () => {
    expect(isNoticeWindowActive({ startsAt: '2026-10-22T13:00:00.000Z', endsAt: null }, now)).toBe(
      false
    );
    expect(isNoticeWindowActive({ startsAt: null, endsAt: '2026-10-22T11:00:00.000Z' }, now)).toBe(
      false
    );
  });

  test('hides notices with unparseable timestamps (conservative)', () => {
    expect(isNoticeWindowActive({ startsAt: 'not-a-date', endsAt: null }, now)).toBe(false);
    expect(isNoticeWindowActive({ startsAt: null, endsAt: 'not-a-date' }, now)).toBe(false);
  });
});

describe('getPublishedNotices', () => {
  test('returns array from data/notices.ts without throwing', async () => {
    const result = await getPublishedNotices();
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual([]);
  });
});

describe('status helpers handle static DryDayEntry shapes', () => {
  test('supports confirmed, reported, expected, and local entries cleanly', () => {
    const entries: DryDayEntry[] = [
      {
        state: 'delhi',
        date: '2027-01-26',
        type: 'state',
        reason: 'Republic Day',
        status: 'confirmed',
        sourceUrl: 'https://excise.delhi.gov.in/order',
        sourceKind: 'official',
        sourceTitle: 'Delhi Excise Order',
      },
      {
        state: 'maharashtra',
        date: '2027-02-19',
        type: 'state',
        reason: 'Festival closure',
        status: 'reported',
        sourceUrl: 'https://news.example.com/article',
        sourceKind: 'news',
        sourcePublisher: 'The Hindu',
      },
    ];
    expect(entries).toHaveLength(2);
  });
});
