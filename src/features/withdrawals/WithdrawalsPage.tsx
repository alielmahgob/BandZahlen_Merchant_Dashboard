import { useMemo, useState, type ReactNode } from 'react';
import type { WithdrawalRequest } from '@/types';
import {
  usePurchasesStore,
  selectAvailableBalance,
  selectPendingWithdrawalTotal,
} from '@/store/usePurchasesStore';
import { formatCurrency } from '@/features/shared/utils/format';
import { PageHeader } from '@/features/shared/components/PageHeader';
import { Button } from '@/features/shared/components/Button';
import { WalletIcon, ClockIcon, BankIcon } from '@/features/shared/components/icons';
import { WithdrawalsTable } from './components/WithdrawalsTable';
import { WithdrawalDetailModal } from './components/WithdrawalDetailModal';
import { WithdrawalModal } from './components/WithdrawalModal';

function MiniCard({
  icon,
  iconWrap,
  label,
  value,
}: {
  icon: ReactNode;
  iconWrap: string;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-brand-border bg-white p-4 shadow-card">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconWrap}`}>
        {icon}
      </span>
      <div>
        <p className="text-xs font-bold uppercase tracking-wide text-muted">{label}</p>
        <p className="text-xl font-black text-navy">{value}</p>
      </div>
    </div>
  );
}

export function WithdrawalsPage() {
  const purchases = usePurchasesStore((s) => s.purchases);
  const withdrawals = usePurchasesStore((s) => s.withdrawals);

  const [detail, setDetail] = useState<WithdrawalRequest | null>(null);
  const [requestOpen, setRequestOpen] = useState(false);

  const availableBalance = useMemo(
    () => selectAvailableBalance(purchases, withdrawals),
    [purchases, withdrawals],
  );
  const pendingWithdrawal = useMemo(
    () => selectPendingWithdrawalTotal(withdrawals),
    [withdrawals],
  );

  const sorted = useMemo(
    () => [...withdrawals].sort((a, b) => b.requestedAt.localeCompare(a.requestedAt)),
    [withdrawals],
  );

  return (
    <>
      <PageHeader
        title="Withdrawal requests"
        description="Every transfer of your BandZahlen balance to your bank account, with its current status. Withdrawals are handled at the wallet level — not per purchase."
        actions={
          <Button
            variant="primary"
            disabled={availableBalance <= 0}
            onClick={() => setRequestOpen(true)}
            leftIcon={<WalletIcon width={18} height={18} />}
          >
            Request withdrawal
          </Button>
        }
      />

      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <MiniCard
            icon={<WalletIcon width={20} height={20} />}
            iconWrap="bg-green-50 text-success"
            label="Available balance"
            value={formatCurrency(availableBalance)}
          />
          <MiniCard
            icon={<ClockIcon width={20} height={20} />}
            iconWrap="bg-amber-50 text-amber-600"
            label="Pending withdrawal"
            value={formatCurrency(pendingWithdrawal)}
          />
          <MiniCard
            icon={<BankIcon width={20} height={20} />}
            iconWrap="bg-blue-50 text-primary"
            label="Total requests"
            value={String(withdrawals.length)}
          />
        </div>

        <WithdrawalsTable withdrawals={sorted} onView={setDetail} />
      </div>

      <WithdrawalDetailModal request={detail} onClose={() => setDetail(null)} />
      <WithdrawalModal
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
        availableBalance={availableBalance}
      />
    </>
  );
}
