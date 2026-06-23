import type { ReactNode } from 'react';
import type { WithdrawalRequest, WithdrawalStatus } from '@/types';
import { Modal } from '@/features/shared/components/Modal';
import { WithdrawalStatusBadge } from '@/features/shared/components/Badges';
import { formatCurrency, formatDateTime } from '@/features/shared/utils/format';

interface WithdrawalDetailModalProps {
  request: WithdrawalRequest | null;
  onClose: () => void;
}

const STATUS_EXPLANATION: Record<WithdrawalStatus, string> = {
  'in progress':
    'Your withdrawal is being processed and is on its way to your linked bank account.',
  completed: 'This withdrawal has been transferred to your linked bank account.',
  rejected:
    'This request was rejected, so nothing was transferred. The amount remains in your available BandZahlen balance.',
};

function MetaRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-brand-border py-2.5 last:border-b-0">
      <span className="text-sm font-semibold text-body">{label}</span>
      <span className="text-right text-sm font-extrabold text-navy">{children}</span>
    </div>
  );
}

export function WithdrawalDetailModal({ request, onClose }: WithdrawalDetailModalProps) {
  return (
    <Modal
      open={request !== null}
      onClose={onClose}
      size="sm"
      title={request ? `Withdrawal ${request.id}` : 'Withdrawal'}
      subtitle={request ? formatDateTime(request.requestedAt) : undefined}
    >
      {request && (
        <div className="space-y-4">
          <div className="rounded-xl bg-surface px-4 py-1">
            <MetaRow label="Request ID">{request.id}</MetaRow>
            <MetaRow label="Requested at">{formatDateTime(request.requestedAt)}</MetaRow>
            <MetaRow label="Amount">{formatCurrency(request.amount)}</MetaRow>
            <MetaRow label="Bank account">{request.bankAccount}</MetaRow>
            <MetaRow label="Status">
              <WithdrawalStatusBadge status={request.status} />
            </MetaRow>
            <MetaRow label="Estimated transfer">{request.estimatedTransferTime}</MetaRow>
          </div>

          <div className="rounded-xl border border-brand-border px-4 py-3">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">What this means</p>
            <p className="mt-1 text-sm text-body">{STATUS_EXPLANATION[request.status]}</p>
          </div>
        </div>
      )}
    </Modal>
  );
}
