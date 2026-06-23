import type { Purchase } from '@/types';
import { formatDateTime, formatCurrency, countItems } from '@/features/shared/utils/format';
import { PaymentBadge } from '@/features/shared/components/Badges';
import { EmptyState } from '@/features/shared/components/EmptyState';
import {
  EyeIcon,
  ReceiptIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@/features/shared/components/icons';

interface PurchasesTableProps {
  purchases: Purchase[];
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onView: (purchase: Purchase) => void;
  loading?: boolean;
}

function SkeletonRows({ rows }: { rows: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <tr key={i} className="border-t border-brand-border">
          {Array.from({ length: 6 }).map((__, j) => (
            <td key={j} className="px-4 py-4">
              <span className="block h-4 w-full max-w-[120px] animate-pulse rounded bg-surface" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export function PurchasesTable({
  purchases,
  page,
  pageSize,
  onPageChange,
  onView,
  loading,
}: PurchasesTableProps) {
  const total = purchases.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const pageItems = purchases.slice(start, start + pageSize);

  if (!loading && total === 0) {
    return (
      <div className="rounded-2xl border border-brand-border bg-white p-4 shadow-card">
        <EmptyState
          icon={<ReceiptIcon width={26} height={26} />}
          title="No purchases match these filters"
          description="Try a wider date range or switch the payment method filter to “All”."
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
              <th className="px-4 py-3">Purchase ID</th>
              <th className="px-4 py-3">Date / time</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3 text-center">Items</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <SkeletonRows rows={pageSize} />
            ) : (
              pageItems.map((p) => (
                <tr
                  key={p.id}
                  className="border-t border-brand-border transition-colors hover:bg-surface/60"
                >
                  <td className="px-4 py-3.5">
                    <span className="font-extrabold text-navy">{p.id}</span>
                    {p.childName && (
                      <span className="block text-xs text-muted">{p.childName}</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-sm text-body">{formatDateTime(p.dateTime)}</td>
                  <td className="px-4 py-3.5">
                    <PaymentBadge method={p.paymentMethod} />
                  </td>
                  <td className="px-4 py-3.5 text-center text-sm font-bold text-body">
                    {countItems(p.lines)}
                  </td>
                  <td className="px-4 py-3.5 text-right text-sm font-black text-navy">
                    {formatCurrency(p.total)}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      onClick={() => onView(p)}
                      aria-label={`View ${p.id}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border text-body transition-colors hover:border-primary/40 hover:bg-surface hover:text-primary"
                    >
                      <EyeIcon width={18} height={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col items-center justify-between gap-3 border-t border-brand-border px-4 py-3 sm:flex-row">
        <p className="text-xs font-semibold text-muted">
          {loading
            ? 'Loading…'
            : `Showing ${start + 1}–${Math.min(start + pageSize, total)} of ${total}`}
        </p>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onPageChange(safePage - 1)}
            disabled={safePage <= 1 || loading}
            aria-label="Previous page"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border text-body transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeftIcon width={18} height={18} />
          </button>
          {Array.from({ length: totalPages }).map((_, i) => {
            const n = i + 1;
            return (
              <button
                key={n}
                onClick={() => onPageChange(n)}
                disabled={loading}
                className={[
                  'h-9 min-w-9 rounded-lg px-2 text-sm font-bold transition-colors',
                  n === safePage
                    ? 'bg-brand-gradient text-white shadow-card'
                    : 'border border-brand-border text-body hover:bg-surface',
                ].join(' ')}
              >
                {n}
              </button>
            );
          })}
          <button
            onClick={() => onPageChange(safePage + 1)}
            disabled={safePage >= totalPages || loading}
            aria-label="Next page"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border text-body transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRightIcon width={18} height={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
