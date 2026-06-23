import type { PaymentMethod, WithdrawalStatus } from '@/types';

export function PaymentBadge({ method }: { method: PaymentMethod }) {
  if (method === 'cash') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-surface px-2.5 py-1 text-xs font-bold text-body">
        Cash
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-bold text-primary">
      BandZahlen
    </span>
  );
}

const withdrawalStyles: Record<WithdrawalStatus, { dot: string; chip: string; label: string }> = {
  'in progress': {
    dot: 'bg-amber-500',
    chip: 'bg-amber-50 text-amber-700 border-amber-200',
    label: 'In progress',
  },
  completed: {
    dot: 'bg-success',
    chip: 'bg-green-50 text-success border-green-200',
    label: 'Completed',
  },
  rejected: {
    dot: 'bg-error',
    chip: 'bg-red-50 text-error border-red-200',
    label: 'Rejected',
  },
};

export function WithdrawalStatusBadge({ status }: { status: WithdrawalStatus }) {
  const s = withdrawalStyles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-bold ${s.chip}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}
