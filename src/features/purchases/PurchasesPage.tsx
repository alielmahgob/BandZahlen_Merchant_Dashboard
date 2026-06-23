import { useEffect, useMemo, useState } from 'react';
import type { DateFilter, PaymentFilter, Purchase } from '@/types';
import { usePurchasesStore, selectAvailableBalance } from '@/store/usePurchasesStore';
import { resolveRange, isWithinRange, toInputDate, DATE_FILTER_LABELS } from '@/features/shared/utils/date';
import { PageHeader } from '@/features/shared/components/PageHeader';
import { Button } from '@/features/shared/components/Button';
import { WalletIcon } from '@/features/shared/components/icons';
import { StatCards } from './components/StatCards';
import { Filters } from './components/Filters';
import { PurchasesTable } from './components/PurchasesTable';
import { PurchaseDetailModal } from './components/PurchaseDetailModal';
import { WithdrawalModal } from '@/features/withdrawals/components/WithdrawalModal';

const PAGE_SIZE = 8;

function defaultCustomStart(): string {
  const d = new Date();
  d.setDate(d.getDate() - 7);
  return toInputDate(d);
}

export function PurchasesPage() {
  const purchases = usePurchasesStore((s) => s.purchases);
  const withdrawals = usePurchasesStore((s) => s.withdrawals);

  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState<DateFilter>('today');
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>('all');
  const [customStart, setCustomStart] = useState<string>(defaultCustomStart);
  const [customEnd, setCustomEnd] = useState<string>(() => toInputDate(new Date()));
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<Purchase | null>(null);
  const [withdrawalOpen, setWithdrawalOpen] = useState(false);

  // Simulate an initial data fetch so the loading state is visible.
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 650);
    return () => clearTimeout(t);
  }, []);

  // Reset to the first page whenever filters change.
  useEffect(() => {
    setPage(1);
  }, [dateFilter, paymentFilter, customStart, customEnd]);

  const range = useMemo(
    () => resolveRange(dateFilter, customStart, customEnd),
    [dateFilter, customStart, customEnd],
  );

  // Newest first.
  const sorted = useMemo(
    () => [...purchases].sort((a, b) => b.dateTime.localeCompare(a.dateTime)),
    [purchases],
  );

  // Purchases inside the selected period (drives the period cards).
  const inPeriod = useMemo(
    () => sorted.filter((p) => isWithinRange(p.dateTime, range)),
    [sorted, range],
  );

  // Table rows: period + payment-method filter.
  const tableRows = useMemo(
    () => (paymentFilter === 'all' ? inPeriod : inPeriod.filter((p) => p.paymentMethod === paymentFilter)),
    [inPeriod, paymentFilter],
  );

  const cashSales = useMemo(
    () => +inPeriod.filter((p) => p.paymentMethod === 'cash').reduce((s, p) => s + p.total, 0).toFixed(2),
    [inPeriod],
  );
  const bandSales = useMemo(
    () => +inPeriod.filter((p) => p.paymentMethod === 'bandzahlen').reduce((s, p) => s + p.total, 0).toFixed(2),
    [inPeriod],
  );

  const availableBalance = useMemo(
    () => selectAvailableBalance(purchases, withdrawals),
    [purchases, withdrawals],
  );

  return (
    <>
      <PageHeader
        title="Purchases & settlement"
        description="Track cash and BandZahlen sales, inspect item-level receipts, and withdraw your settlement balance to your bank account."
        actions={
          <Button
            variant="primary"
            disabled={loading || availableBalance <= 0}
            onClick={() => setWithdrawalOpen(true)}
            leftIcon={<WalletIcon width={18} height={18} />}
          >
            Request withdrawal
          </Button>
        }
      />

      <div className="space-y-5">
        <StatCards
          periodLabel={DATE_FILTER_LABELS[dateFilter]}
          cashSales={cashSales}
          bandSales={bandSales}
          availableBalance={availableBalance}
          loading={loading}
        />

        <Filters
          dateFilter={dateFilter}
          onDateFilter={setDateFilter}
          customStart={customStart}
          customEnd={customEnd}
          onCustomStart={setCustomStart}
          onCustomEnd={setCustomEnd}
          paymentFilter={paymentFilter}
          onPaymentFilter={setPaymentFilter}
        />

        <PurchasesTable
          purchases={tableRows}
          page={page}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
          onView={setDetail}
          loading={loading}
        />
      </div>

      <PurchaseDetailModal purchase={detail} onClose={() => setDetail(null)} />
      <WithdrawalModal
        open={withdrawalOpen}
        onClose={() => setWithdrawalOpen(false)}
        availableBalance={availableBalance}
      />
    </>
  );
}
