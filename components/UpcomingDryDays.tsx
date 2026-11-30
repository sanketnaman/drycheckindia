import Link from 'next/link';
import { CalendarDays, ChevronRight, Globe } from 'lucide-react';
import { DryDayEntry, getEntryStatusLabel, getStateBySlug, isDatePageIndexable } from '@/lib/dryday';

interface GroupedDryDay {
  date: string;
  slug: string;
  displayDate: string;
  entries: DryDayEntry[];
  statesCount: number;
  isNational: boolean;
}

interface UpcomingDryDaysProps {
  groups: GroupedDryDay[];
  datasetEmpty?: boolean;
}

function uniqueStateNames(entries: DryDayEntry[]): string[] {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const entry of entries) {
    if (seen.has(entry.state)) continue;
    seen.add(entry.state);
    names.push(getStateBySlug(entry.state)?.name ?? entry.state);
  }
  return names;
}

function StateSummaryLine({
  prefix,
  names,
  targetHref,
}: {
  prefix: string;
  names: string[];
  targetHref: string;
}) {
  const visible = names.slice(0, 8);
  const extraCount = names.length - visible.length;
  return (
    <span className="block">
      {prefix}: {visible.join(', ')}
      {extraCount > 0 && (
        <>
          {' '}
          <Link
            href={targetHref}
            className="text-amber-400 hover:underline font-medium"
          >
            +{extraCount} more
          </Link>
        </>
      )}
    </span>
  );
}

export default function UpcomingDryDays({
  groups,
  datasetEmpty = false,
}: UpcomingDryDaysProps) {
  return (
    <section className="my-6 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-neutral-800 gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-amber-400" />
            <span>Upcoming Dry Days Across India</span>
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Official orders, news reports, and expected dates ahead
          </p>
        </div>
        <span className="text-xs font-mono text-neutral-400">
          {datasetEmpty && groups.length === 0
            ? 'Schedule updating'
            : `Showing ${groups.length} ${groups.length === 1 ? 'date' : 'dates'}`}
        </span>
      </div>

      {groups.length === 0 ? (
        <div className="mt-3 p-5 rounded-xl border border-neutral-800 bg-neutral-950/40 text-center text-xs text-neutral-400">
          No upcoming dry days recorded in this window yet.
        </div>
      ) : (
        <div className="mt-3 space-y-2.5">
          {groups.map((group) => {
            const primaryEntry = group.entries[0];
            const isNational = group.isNational;
            const confirmedOrReported = group.entries.filter(
              (e) => e.status === 'confirmed' || e.status === 'reported'
            );
            const expectedOnly = group.entries.filter(
              (e) => e.status === 'expected' || e.status === 'pending'
            );
            const confirmedNames = uniqueStateNames(confirmedOrReported);
            const expectedNames = uniqueStateNames(expectedOnly);
            const allExpected = confirmedNames.length === 0 && expectedNames.length > 0;
            const primaryStatusLabel = primaryEntry
              ? getEntryStatusLabel(primaryEntry.status)
              : 'Official order';
            const uniqueStatesForDate = uniqueStateNames(group.entries);
            const targetHref = isDatePageIndexable(group.date)
              ? `/dry-days/${group.slug}`
              : uniqueStatesForDate.length === 1
                ? `/india/${group.entries[0].state}`
                : '/states';

            return (
              <div
                key={group.date}
                className="group flex flex-col md:flex-row md:items-center justify-between p-3.5 rounded-xl border border-neutral-800 bg-neutral-950/60 hover:border-neutral-700 hover:bg-neutral-950 transition-all gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="flex flex-col items-center justify-center h-12 w-14 rounded-lg bg-neutral-900 border border-neutral-800 text-center shrink-0">
                    <span className="text-[10px] font-mono uppercase text-amber-400">
                      {group.displayDate.split(',')[0]}
                    </span>
                    <span className="text-base font-bold text-white">
                      {group.date.split('-')[2]}
                    </span>
                  </div>

                  <div className="flex flex-col">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-white group-hover:text-amber-400 transition-colors">
                        {primaryEntry?.reason}
                      </h3>
                      {isNational && !allExpected ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-rose-950/80 text-rose-300 border border-rose-800/60">
                          <Globe className="h-2.5 w-2.5" />
                          Pan-India National Holiday
                        </span>
                      ) : expectedOnly.length > 0 && allExpected ? (
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-amber-950/80 text-amber-300 border border-amber-800/60">
                          {primaryStatusLabel}
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-300 border border-neutral-700">
                          {primaryStatusLabel}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-neutral-400 mt-1 space-y-0.5">
                      <span className="block">{group.displayDate}</span>
                      {isNational ? (
                        <span className="block">
                          {allExpected
                            ? 'Expected in All 36 States & UTs (not yet announced)'
                            : 'Dry day in All 36 States & UTs'}
                        </span>
                      ) : confirmedNames.length > 0 ? (
                        <>
                          <StateSummaryLine
                            prefix={`Dry day in ${confirmedNames.length} ${confirmedNames.length === 1 ? 'state' : 'states'}`}
                            names={confirmedNames}
                            targetHref={targetHref}
                          />
                          {expectedNames.length > 0 && (
                            <StateSummaryLine
                              prefix={`Expected, not yet announced (${expectedNames.length})`}
                              names={expectedNames}
                              targetHref={targetHref}
                            />
                          )}
                        </>
                      ) : (
                        <StateSummaryLine
                          prefix={`Expected in ${expectedNames.length} ${expectedNames.length === 1 ? 'state' : 'states'} (not yet announced)`}
                          names={expectedNames}
                          targetHref={targetHref}
                        />
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end pt-2 md:pt-0 border-t md:border-t-0 border-neutral-800/60">
                  <Link
                    href={targetHref}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-amber-400 hover:text-white bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition-colors min-h-[44px]"
                  >
                    <span>View all states</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
