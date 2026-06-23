import type { ReactNode } from 'react';
import { formatCurrency } from '@/features/shared/utils/format';
import { CashIcon, BandIcon, WalletIcon } from '@/features/shared/components/icons';

interface StatCardsProps {
  periodLabel: string;
  cashSales: number;
  bandSales: number;
  availableBalance: number;
  loading?: boolean;
}

function Card({
  icon,
  iconWrap,
  label,
  hint,
  amount,
  highlight,
  loading,
}: {
  icon: ReactNode;
  iconWrap: string;
  label: string;
  hint: string;
  amount: number;
  highlight?: boolean;
  loading?: boolean;
}) {
  return (
    <div
      className={[
        'flex flex-col rounded-2xl border bg-white p-5 shadow-card',
        highlight ? 'border-primary/30 ring-1 ring-primary/10' : 'border-brand-border',
      ].join(' ')}
    >
      <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconWrap}`}>
        {icon}
      </span>
      <p className="mt-4 text-sm font-bold text-body">{label}</p>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{hint}</p>
      {loading ? (
        <span className="mt-2 block h-8 w-24 animate-pulse rounded-lg bg-surface" />
      ) : (
        <span className="mt-2 text-2xl font-black text-navy">{formatCurrency(amount)}</span>
      )}
    </div>
  );
}

export function StatCards({
  periodLabel,
  cashSales,
  bandSales,
  availableBalance,
  loading,
}: StatCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Card
        icon={<CashIcon width={20} height={20} />}
        iconWrap="bg-surface text-body"
        label="Cash sales"
        hint={periodLabel}
        amount={cashSales}
        loading={loading}
      />
      <Card
        icon={<BandIcon width={20} height={20} />}
        iconWrap="bg-blue-50 text-primary"
        label="BandZahlen sales"
        hint={periodLabel}
        amount={bandSales}
        loading={loading}
      />
      <Card
        icon={<WalletIcon width={20} height={20} />}
        iconWrap="bg-green-50 text-success"
        label="Available BandZahlen balance"
        hint="Cleared & withdrawable"
        amount={availableBalance}
        highlight
        loading={loading}
      />
    </div>
  );
}
