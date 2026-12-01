/**
 * Public read layer for dry days and public notices, backed by the static
 * TypeScript dataset in `data/index.ts` and `data/notices.ts`.
 */
import { getAllStates, todayIST } from '@/data/index';
import { notices, type NoticeSeverity } from '@/data/notices';
import type { DryDayEntry } from '@/lib/dryday';

export type PublicDataset = { ok: true; entries: DryDayEntry[] };

export interface PublicNotice {
  id: string;
  title: string;
  body: string;
  severity: NoticeSeverity;
  state: string | null;
  startsAt: string | null;
  endsAt: string | null;
}

/**
 * Active notice window check. Accepts either an IST date string (`YYYY-MM-DD`,
 * compared against date bounds) or a millisecond epoch timestamp.
 * A present-but-unparseable bound hides the notice conservatively.
 */
export function isNoticeWindowActive(
  notice: Pick<PublicNotice, 'startsAt' | 'endsAt'>,
  nowOrDate: number | string = todayIST()
): boolean {
  const nowMs =
    typeof nowOrDate === 'number'
      ? nowOrDate
      : Date.parse(`${nowOrDate}T12:00:00+05:30`);

  if (Number.isNaN(nowMs)) return false;

  if (notice.startsAt) {
    const start = /^\d{4}-\d{2}-\d{2}$/.test(notice.startsAt)
      ? Date.parse(`${notice.startsAt}T00:00:00+05:30`)
      : Date.parse(notice.startsAt);
    if (Number.isNaN(start) || nowMs < start) return false;
  }
  if (notice.endsAt) {
    const end = /^\d{4}-\d{2}-\d{2}$/.test(notice.endsAt)
      ? Date.parse(`${notice.endsAt}T23:59:59.999+05:30`)
      : Date.parse(notice.endsAt);
    if (Number.isNaN(end) || nowMs > end) return false;
  }
  return true;
}

let cachedPublicDataset: PublicDataset | null = null;

/**
 * Returns all dry-day entries from the static `data/states/*.ts` dataset.
 * Never throws and makes no network/database calls.
 */
export async function getPublicDataset(): Promise<PublicDataset> {
  if (cachedPublicDataset) {
    return cachedPublicDataset;
  }

  const entries: DryDayEntry[] = [];

  for (const state of getAllStates()) {
    for (const day of state.dryDays) {
      entries.push({
        state: state.slug,
        date: day.date,
        type: day.scope === 'partial' ? 'local' : 'state',
        reason: day.occasion,
        status: day.status,
        sourceUrl: day.source?.url ?? '',
        sourceKind: day.source?.kind,
        sourceTitle: day.source?.title,
        sourceRef: day.source?.ref ?? day.source?.orderNo,
        sourceIssuedOn: day.source?.issuedOn ?? day.source?.published,
        sourcePublisher: day.source?.publisher,
        sourceOrderNo: day.source?.orderNo,
        sourcePublished: day.source?.published,
        sourceNote: day.note,
        locality: day.areas && day.areas.length > 0 ? day.areas.join(', ') : undefined,
        hours: day.hours,
      });
    }
  }

  entries.sort((a, b) => a.date.localeCompare(b.date));
  cachedPublicDataset = { ok: true, entries };
  return cachedPublicDataset;
}

/** Convenience wrapper returning the entries array directly. */
export async function getPublicEntries(): Promise<DryDayEntry[]> {
  return (await getPublicDataset()).entries;
}

/**
 * Returns active public notices from `data/notices.ts` filtered against `todayIST()`.
 * Never throws.
 */
export async function getPublishedNotices(): Promise<PublicNotice[]> {
  try {
    const today = todayIST();
    return notices
      .map((n) => ({
        id: n.id,
        title: n.title,
        body: n.body,
        severity: n.severity,
        state: n.state ?? null,
        startsAt: n.startsAt ?? null,
        endsAt: n.endsAt ?? null,
      }))
      .filter((notice) => isNoticeWindowActive(notice, today));
  } catch {
    return [];
  }
}
