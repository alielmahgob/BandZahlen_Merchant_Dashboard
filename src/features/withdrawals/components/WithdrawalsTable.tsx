import type { WithdrawalRequest } from '@/types';
import { formatDateTime, formatCurrency } from '@/features/shared/utils/format';
import { WithdrawalStatusBadge } from '@/features/shared/components/Badges';
import { EmptyState } from '@/features/shared/components/EmptyState';
import { EyeIcon, BankIcon } from '@/features/shared/components/icons';

interface WithdrawalsTableProps {
  withdrawals: WithdrawalRequest[];
  onView: (request: WithdrawalRequest) => void;
}

export function WithdrawalsTable({ withdrawals, onView }: WithdrawalsTableProps) {
  if (withdrawals.length === 0) {
    return (
      <div className="rounded-2xl border border-brand-border bg-white p-4 shadow-card">
        <EmptyState
          icon={<BankIcon width={26} height={26} />}
          title="No withdrawal requests yet"
          description="Request a withdrawal from your available BandZahlen balance to see it here."
        />
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-card">
      <div className="scrollbar-thin overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <thead>
            <tr className="bg-surface text-xs font-bold uppercase tracking-wide text-muted">
              <th className="px-4 py-3">Request ID</th>
              <th className="px-4 py-3">Date / time</th>
              <th className="px-4 py-3 text-right">Amount</th>
              <th className="px-4 py-3">Bank account</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {withdrawals.map((w) => (
              <tr
                key={w.id}
                className="border-t border-brand-border transition-colors hover:bg-surface/60"
              >
                <td className="px-4 py-3.5 font-extrabold text-navy">{w.id}</td>
                <td className="px-4 py-3.5 text-sm text-body">{formatDateTime(w.requestedAt)}</td>
                <td className="px-4 py-3.5 text-right text-sm font-black text-navy">
                  {formatCurrency(w.amount)}
                </td>
                <td className="px-4 py-3.5 text-sm font-bold text-body">{w.bankAccount}</td>
                <td className="px-4 py-3.5">
                  <WithdrawalStatusBadge status={w.status} />
                </td>
                <td className="px-4 py-3.5 text-right">
                  <button
                    onClick={() => onView(w)}
                    aria-label={`View ${w.id}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border text-body transition-colors hover:border-primary/40 hover:bg-surface hover:text-primary"
                  >
                    <EyeIcon width={18} height={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
