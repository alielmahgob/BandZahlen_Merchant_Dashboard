import type { DateFilter, PaymentFilter } from '@/types';
import { DATE_FILTER_LABELS } from '@/features/shared/utils/date';
import { CalendarIcon } from '@/features/shared/components/icons';

interface FiltersProps {
  dateFilter: DateFilter;
  onDateFilter: (f: DateFilter) => void;
  customStart: string;
  customEnd: string;
  onCustomStart: (v: string) => void;
  onCustomEnd: (v: string) => void;
  paymentFilter: PaymentFilter;
  onPaymentFilter: (f: PaymentFilter) => void;
}

const DATE_OPTIONS: DateFilter[] = ['today', '7days', 'month', 'custom'];
const PAYMENT_OPTIONS: { value: PaymentFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'cash', label: 'Cash' },
  { value: 'bandzahlen', label: 'BandZahlen' },
];

function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-xl border border-brand-border bg-surface p-1">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={[
            'rounded-lg px-3.5 py-2 text-sm font-bold transition-all',
            value === opt.value
              ? 'bg-white text-primary shadow-card'
              : 'text-body hover:text-primary',
          ].join(' ')}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export function Filters({
  dateFilter,
  onDateFilter,
  customStart,
  customEnd,
  onCustomStart,
  onCustomEnd,
  paymentFilter,
  onPaymentFilter,
}: FiltersProps) {
  return (
    <div className="rounded-2xl border border-brand-border bg-white p-4 shadow-card">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted">
            <CalendarIcon width={14} height={14} /> Period
          </p>
          <Segmented
            options={DATE_OPTIONS.map((v) => ({ value: v, label: DATE_FILTER_LABELS[v] }))}
            value={dateFilter}
            onChange={onDateFilter}
          />
        </div>

        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Payment method</p>
          <Segmented options={PAYMENT_OPTIONS} value={paymentFilter} onChange={onPaymentFilter} />
        </div>
      </div>

      {dateFilter === 'custom' && (
        <div className="mt-4 flex flex-col gap-3 border-t border-brand-border pt-4 sm:flex-row sm:items-end">
          <label className="flex flex-col gap-1 text-xs font-bold text-body">
            From
            <input
              type="date"
              value={customStart}
              max={customEnd || undefined}
              onChange={(e) => onCustomStart(e.target.value)}
              className="rounded-xl border border-brand-border bg-surface px-3 py-2 text-sm font-semibold text-navy focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-bold text-body">
            To
            <input
              type="date"
              value={customEnd}
              min={customStart || undefined}
              onChange={(e) => onCustomEnd(e.target.value)}
              className="rounded-xl border border-brand-border bg-surface px-3 py-2 text-sm font-semibold text-navy focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </label>
        </div>
      )}
    </div>
  );
}
