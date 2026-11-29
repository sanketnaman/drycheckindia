import Link from 'next/link';
import {
  DryDayEntry,
  dateToSlug,
  getEntryStatusLabel,
  getTodayIST,
} from '@/lib/dryday';
import { Calendar, ExternalLink, ChevronDown } from 'lucide-react';

interface StateCalendarProps {
  stateName: string;
  stateSlug: string;
  entries: DryDayEntry[];
  prohibition?: boolean;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function getNext12MonthsIST(): Array<{ key: string; label: string; shortMonth: string }> {
  const [startYear, startMonth] = getTodayIST().split('-').map(Number);
  const months: Array<{ key: string; label: string; shortMonth: string }> = [];

  for (let i = 0; i < 12; i += 1) {
    const dt = new Date(Date.UTC(startYear, startMonth - 1 + i, 1));
    const y = dt.getUTCFullYear();
    const m = dt.getUTCMonth();
    const key = `${y}-${String(m + 1).padStart(2, '0')}`;
    const name = MONTH_NAMES[m] ?? '';
    months.push({
      key,
      label: `${name} ${y}`,
      shortMonth: name.slice(0, 3),
    });
  }

  return months;
}

export default function StateCalendar({
  stateName,
  entries,
  prohibition,
}: StateCalendarProps) {
  const months = getNext12MonthsIST();

  const entriesByMonth = new Map<string, DryDayEntry[]>();
  for (const m of months) {
    entriesByMonth.set(m.key, []);
  }

  for (const entry of entries) {
    const monthKey = entry.date.slice(0, 7);
    const list = entriesByMonth.get(monthKey);
    if (list) {
      list.push(entry);
    }
  }

  const firstPopulatedIdx = months.findIndex(
    (m) => (entriesByMonth.get(m.key) ?? []).length > 0
  );

  return (
    <section className="my-6 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-6">
      <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-amber-400" />
          <h2 className="text-base sm:text-lg font-bold text-white">
            Next 12 Months Calendar &bull; {stateName}
          </h2>
        </div>
        <span className="text-xs font-mono text-neutral-400">
          {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
        </span>
      </div>

      {prohibition ? (
        <div className="mt-4 rounded-xl border border-rose-900/60 bg-rose-950/20 p-5 text-center text-sm text-rose-200">
          <p className="font-semibold text-base mb-1">Statewide Statutory Prohibition</p>
          <p className="text-xs text-rose-300">
            In {stateName}, the sale and retail consumption of alcohol is prohibited year-round under statutory state legislation. Every day is a dry day.
          </p>
        </div>
      ) : entries.length === 0 ? (
        <div className="mt-4 rounded-xl border border-neutral-800/80 bg-neutral-950/60 p-5 text-center text-xs sm:text-sm text-neutral-300">
          The dry day list for this state is being verified against official orders.
        </div>
      ) : (
        <div className="mt-4 space-y-2">
          {months.map((month, idx) => {
            const monthEntries = entriesByMonth.get(month.key) || [];
            if (monthEntries.length === 0) {
              return (
                <details
                  key={month.key}
                  className="group rounded-xl border border-neutral-800/80 bg-neutral-950 overflow-hidden"
                >
                  <summary className="list-none cursor-pointer w-full flex items-center justify-between p-3.5 sm:px-4 text-left hover:bg-neutral-900 transition-colors min-h-[44px]">
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-bold text-white">{month.label}</span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-neutral-900 text-neutral-500">
                        0 dry days
                      </span>
                    </div>
                    <ChevronDown className="h-4 w-4 text-neutral-400 transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="p-3 sm:p-4 pt-1 border-t border-neutral-800/60 bg-neutral-950/40">
                    <div className="py-3 text-center text-xs text-neutral-400">
                      No dry days listed for {month.label} in {stateName}.
                    </div>
                  </div>
                </details>
              );
            }

            return (
              <details
                key={month.key}
                open={idx === firstPopulatedIdx}
                className="group rounded-xl border border-neutral-800/80 bg-neutral-950 overflow-hidden"
              >
                <summary className="list-none cursor-pointer w-full flex items-center justify-between p-3.5 sm:px-4 text-left hover:bg-neutral-900 transition-colors min-h-[44px]">
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-bold text-white">{month.label}</span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 font-semibold">
                      {monthEntries.length} {monthEntries.length === 1 ? 'dry day' : 'dry days'}
                    </span>
                  </div>

                  <ChevronDown className="h-4 w-4 text-neutral-400 transition-transform group-open:rotate-180" />
                </summary>

                <div className="p-3 sm:p-4 pt-1 border-t border-neutral-800/60 bg-neutral-950/40">
                  <div className="space-y-2">
                    {monthEntries.map((entry, eIdx) => {
                      const dateSlug = dateToSlug(entry.date);
                      const isConfirmed = entry.status === 'confirmed';
                      const isReported = entry.status === 'reported';
                      const isExpected = entry.status === 'expected' || entry.status === 'pending';
                      const statusLabel = getEntryStatusLabel(entry.status);
                      const [yr, , dy] = entry.date.split('-');
                      const displayDate = `${Number(dy)} ${month.shortMonth} ${yr}`;

                      return (
                        <div
                          key={`${entry.date}-${eIdx}`}
                          className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg border border-neutral-800/80 bg-neutral-900/80 gap-2"
                        >
                          <div className="flex items-start sm:items-center gap-3">
                            <span className="text-xs font-mono px-2 py-1 rounded bg-neutral-950 text-amber-400 font-bold shrink-0">
                              {displayDate}
                            </span>
                            <div>
                              <Link
                                href={`/dry-days/${dateSlug}`}
                                className="text-xs sm:text-sm font-semibold text-white hover:text-amber-400 transition-colors"
                              >
                                {entry.reason}
                              </Link>
                              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-400 mt-0.5">
                                <span>
                                  {entry.type === 'local'
                                    ? `Partial${entry.locality ? `: ${entry.locality}` : ''}`
                                    : 'Statewide'}
                                </span>
                                {entry.hours && (
                                  <>
                                    <span>&bull;</span>
                                    <span>{entry.hours}</span>
                                  </>
                                )}
                                <span>&bull;</span>
                                {isConfirmed ? (
                                  <span className="text-rose-400 font-medium">{statusLabel}</span>
                                ) : isReported ? (
                                  <span className="text-rose-300 font-medium">
                                    {statusLabel}
                                    {entry.sourcePublisher ? ` (${entry.sourcePublisher})` : ''}
                                  </span>
                                ) : (
                                  <span className="text-amber-400 font-medium">{statusLabel}</span>
                                )}
                              </div>
                              {isExpected && entry.sourceNote && (
                                <p className="text-[11px] text-neutral-400 mt-1">{entry.sourceNote}</p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-3 justify-end pt-1 sm:pt-0 text-xs">
                            {!isExpected && entry.sourceUrl ? (
                              <a
                                href={entry.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-amber-400 hover:underline min-h-[36px]"
                              >
                                <span>
                                  {isReported && entry.sourcePublisher
                                    ? entry.sourcePublisher
                                    : 'Source'}
                                </span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            ) : null}
                            <Link
                              href={`/dry-days/${dateSlug}`}
                              className="text-neutral-400 hover:text-white transition-colors min-h-[36px] flex items-center"
                            >
                              Details &rarr;
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </details>
            );
          })}
        </div>
      )}
    </section>
  );
}
