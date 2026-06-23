import { useEffect, useState } from 'react';
import { Modal } from '@/features/shared/components/Modal';
import { Button } from '@/features/shared/components/Button';
import { WalletIcon, CheckIcon, ClockIcon, AlertIcon } from '@/features/shared/components/icons';
import { usePurchasesStore } from '@/store/usePurchasesStore';
import { useToastStore } from '@/store/useToastStore';
import { formatCurrency } from '@/features/shared/utils/format';
import { LINKED_BANK_ACCOUNT, ESTIMATED_TRANSFER_TIME } from '@/data/seed';

interface WithdrawalModalProps {
  open: boolean;
  onClose: () => void;
  availableBalance: number;
}

export function WithdrawalModal({ open, onClose, availableBalance }: WithdrawalModalProps) {
  const requestWithdrawal = usePurchasesStore((s) => s.requestWithdrawal);
  const push = useToastStore((s) => s.push);

  const [amountStr, setAmountStr] = useState('');
  const [touched, setTouched] = useState(false);
  const [requestedAmount, setRequestedAmount] = useState<number | null>(null);

  useEffect(() => {
    if (open) {
      setAmountStr('');
      setTouched(false);
      setRequestedAmount(null);
    }
  }, [open]);

  const parsed = parseFloat((amountStr || '').replace(',', '.'));
  const hasInput = amountStr.trim() !== '';
  // Round to whole cents so the UI uses the SAME threshold as the store — this
  // closes the sub-cent dead zone (e.g. 0.001 would round to 0 in the store).
  const rounded = Number.isFinite(parsed) ? Math.round(parsed * 100) / 100 : NaN;

  let error: string | null = null;
  if (!hasInput || Number.isNaN(rounded) || rounded <= 0) {
    error = `Enter an amount of at least ${formatCurrency(0.01)}.`;
  } else if (rounded > availableBalance + 1e-9) {
    error = `Amount can't exceed your available balance of ${formatCurrency(availableBalance)}.`;
  }
  const isValid = error === null;

  function handleConfirm() {
    setTouched(true);
    if (!isValid) return;
    const result = requestWithdrawal(parsed);
    if (result.request) {
      setRequestedAmount(result.request.amount);
      push(
        'success',
        'Withdrawal requested',
        `${formatCurrency(result.request.amount)} to ${result.request.bankAccount}`,
      );
    } else {
      // Defensive: the UI already blocks invalid amounts, but never let a
      // store-level rejection be a silent no-op.
      push(
        'error',
        'Withdrawal could not be requested',
        result.error === 'exceeds-balance'
          ? 'Amount exceeds your available balance.'
          : 'Please enter a valid amount.',
      );
    }
  }

  const done = requestedAmount !== null;
  // Show the error live once the user has typed something, or after they blur.
  const showError = (touched || hasInput) && !isValid;

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title={done ? undefined : 'Request withdrawal'}
      subtitle={done ? undefined : 'Transfer part of your BandZahlen balance to your bank.'}
      hideClose={done}
      footer={
        done ? (
          <Button variant="primary" fullWidth onClick={onClose}>
            Done
          </Button>
        ) : (
          <>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleConfirm}
              disabled={availableBalance <= 0 || !isValid}
              leftIcon={<WalletIcon width={18} height={18} />}
            >
              Confirm withdrawal
            </Button>
          </>
        )
      }
    >
      {done ? (
        <div className="flex flex-col items-center py-3 text-center">
          <div className="flex h-16 w-16 animate-check-pop items-center justify-center rounded-full bg-success text-white">
            <CheckIcon width={32} height={32} />
          </div>
          <p className="mt-4 text-lg font-black text-navy">Withdrawal requested</p>
          <p className="mt-1 text-sm text-body">
            {formatCurrency(requestedAmount!)} is on its way to {LINKED_BANK_ACCOUNT}.
          </p>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-surface px-4 py-2.5 text-sm font-bold text-body">
            <ClockIcon width={16} height={16} className="text-amber-600" />
            Estimated arrival: {ESTIMATED_TRANSFER_TIME}
          </div>
          <p className="mt-3 text-xs text-muted">
            Track it on the Withdrawal Requests page — it now shows as “In progress”.
          </p>
        </div>
      ) : (
        <div className="space-y-4 py-1">
          <div className="rounded-2xl bg-brand-gradient p-5 text-white shadow-card">
            <p className="text-xs font-bold uppercase tracking-wide text-white/70">
              Available balance
            </p>
            <p className="mt-1 text-3xl font-black">{formatCurrency(availableBalance)}</p>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="withdraw-amount" className="text-xs font-bold uppercase tracking-wide text-muted">
                Amount to withdraw
              </label>
              <button
                type="button"
                onClick={() => {
                  setAmountStr(availableBalance.toFixed(2));
                  setTouched(true);
                }}
                disabled={availableBalance <= 0}
                className="text-xs font-extrabold text-primary transition-colors hover:text-navy disabled:opacity-40"
              >
                Withdraw all
              </button>
            </div>
            <div
              className={[
                'flex items-center gap-2 rounded-xl border bg-surface px-3.5 transition-colors focus-within:ring-2',
                showError
                  ? 'border-error focus-within:border-error focus-within:ring-error/30'
                  : 'border-brand-border focus-within:border-primary focus-within:ring-primary/30',
              ].join(' ')}
            >
              <span className="text-lg font-black text-muted">€</span>
              <input
                id="withdraw-amount"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                max={availableBalance}
                placeholder="0.00"
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                onBlur={() => setTouched(true)}
                className="w-full bg-transparent py-3 text-lg font-extrabold text-navy outline-none placeholder:text-muted/60"
              />
            </div>
            {showError && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs font-bold text-error">
                <AlertIcon width={14} height={14} />
                {error}
              </p>
            )}
          </div>

          <div className="space-y-1 rounded-xl border border-brand-border px-4 py-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted">Linked bank account</span>
              <span className="text-sm font-extrabold text-navy">{LINKED_BANK_ACCOUNT}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted">Estimated transfer time</span>
              <span className="text-sm font-extrabold text-navy">{ESTIMATED_TRANSFER_TIME}</span>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-muted">
            A new withdrawal request is created with status “In progress”. Your available balance
            drops immediately and the amount moves to “Pending withdrawal”.
          </p>
        </div>
      )}
    </Modal>
  );
}
