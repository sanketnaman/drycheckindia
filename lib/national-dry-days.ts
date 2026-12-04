/**
 * National dry days observed across India (Republic Day, Independence Day,
 * Gandhi Jayanti). These are `expected` (not yet officially announced) for
 * the following year and are shared by every non-prohibition state/UT.
 *
 * Centralized here so the 3 entries are not duplicated in every
 * `data/states/*.ts` file (which made state pages look like templates to
 * Google). Injected into each non-prohibition state's `dryDays` at load time
 * in `data/index.ts`.
 */
import type { DryDay } from '@/data/types';

export const NATIONAL_DRY_DAYS: DryDay[] = [
  {
    date: '2027-01-26',
    occasion: 'Republic Day',
    scope: 'statewide',
    status: 'expected',
    note: 'National holiday, usually observed as a dry day. 2027 order not yet published.',
  },
  {
    date: '2027-08-15',
    occasion: 'Independence Day',
    scope: 'statewide',
    status: 'expected',
    note: 'National holiday, usually observed as a dry day. 2027 order not yet published.',
  },
  {
    date: '2027-10-02',
    occasion: 'Gandhi Jayanti',
    scope: 'statewide',
    status: 'expected',
    note: 'National holiday, usually observed as a dry day. 2027 order not yet published.',
  },
];