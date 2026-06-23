import type { DateFilter } from '@/types';

export interface DateRange {
  start: number; // epoch ms (inclusive)
  end: number; // epoch ms (inclusive)
}

function startOfDay(d: Date): number {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy.getTime();
}

function endOfDay(d: Date): number {
  const copy = new Date(d);
  copy.setHours(23, 59, 59, 999);
  return copy.getTime();
}

/**
 * Resolve a date filter to a concrete range. `customStart` / `customEnd` are
 * `yyyy-mm-dd` strings (from <input type="date">); only used for "custom".
 */
export function resolveRange(
  filter: DateFilter,
  customStart?: string,
  customEnd?: string,
  now: number = Date.now(),
): DateRange {
  const today = new Date(now);

  switch (filter) {
    case 'today':
      return { start: startOfDay(today), end: endOfDay(today) };

    case '7days': {
      const from = new Date(today);
      from.setDate(from.getDate() - 6); // last 7 days, inclusive of today
      return { start: startOfDay(from), end: endOfDay(today) };
    }

    case 'month': {
      const from = new Date(today.getFullYear(), today.getMonth(), 1);
      return { start: startOfDay(from), end: endOfDay(today) };
    }

    case 'custom': {
      const start = customStart ? startOfDay(new Date(customStart)) : startOfDay(today);
      const end = customEnd ? endOfDay(new Date(customEnd)) : endOfDay(today);
      // Guard against an inverted range.
      return start <= end ? { start, end } : { start: end, end: start };
    }
  }
}

export function isWithinRange(iso: string, range: DateRange): boolean {
  const t = new Date(iso).getTime();
  return t >= range.start && t <= range.end;
}

/** `yyyy-mm-dd` for a given date — handy for <input type="date"> defaults. */
export function toInputDate(date: Date): string {
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, '0');
  const d = `${date.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DATE_FILTER_LABELS: Record<DateFilter, string> = {
  today: 'Today',
  '7days': 'Last 7 days',
  month: 'This month',
  custom: 'Custom range',
};
