import { useEffect, useRef, useState } from 'react';
import type { Child, DeclineReason } from '@/types';
import { Modal } from '@/features/shared/components/Modal';
import { Button } from '@/features/shared/components/Button';
import {
  BandIcon,
  CheckIcon,
  ShieldCheckIcon,
  AlertIcon,
  SpinnerIcon,
} from '@/features/shared/components/icons';
import { useCartStore, cartTotal, cartToLines } from '@/store/useCartStore';
import { usePurchasesStore } from '@/store/usePurchasesStore';
import { useToastStore } from '@/store/useToastStore';
import { formatCurrency } from '@/features/shared/utils/format';
import { pickChild } from '@/data/children';

type Step = 'waiting' | 'verifying' | 'approved' | 'declined';

const DECLINE_OPTIONS: { reason: DeclineReason; description: string }[] = [
  { reason: 'insufficient balance', description: 'Wallet balance is too low for this purchase.' },
  { reason: 'blocked item category', description: 'A guardian rule blocks one of these item categories.' },
  { reason: 'daily limit reached', description: 'The daily spend limit has already been reached.' },
];

interface BandZahlenModalProps {
  open: boolean;
  onClose: () => void;
}

function VerificationRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50/60 px-3.5 py-2.5">
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-success text-white">
        <CheckIcon width={14} height={14} />
      </span>
      <span className="flex-1 text-sm font-semibold text-body">{label}</span>
      <span className="text-sm font-extrabold capitalize text-success">{value}</span>
    </div>
  );
}

export function BandZahlenModal({ open, onClose }: BandZahlenModalProps) {
  const items = useCartStore((s) => s.items);
  const clear = useCartStore((s) => s.clear);
  const addPurchase = usePurchasesStore((s) => s.addPurchase);
  const push = useToastStore((s) => s.push);

  const [step, setStep] = useState<Step>('waiting');
  const [child, setChild] = useState<Child | null>(null);
  const [declineReason, setDeclineReason] = useState<DeclineReason | null>(null);
  const [showDeclineMenu, setShowDeclineMenu] = useState(false);
  const [receipt, setReceipt] = useState<{ id: string; total: number } | null>(null);
  const createdRef = useRef(false);

  // Reset the flow whenever the modal opens.
  useEffect(() => {
    if (open) {
      setStep('waiting');
      setChild(null);
      setDeclineReason(null);
      setShowDeclineMenu(false);
      setReceipt(null);
      createdRef.current = false;
    }
  }, [open]);

  // Step 1: simulate the wristband tap (2s).
  useEffect(() => {
    if (!open || step !== 'waiting') return;
    const seed = usePurchasesStore.getState().purchases.length;
    const t = setTimeout(() => {
      setChild(pickChild(seed));
      setStep('verifying');
    }, 2000);
    return () => clearTimeout(t);
  }, [open, step]);

  // Step 2: child verification checks (~1.6s) → approved.
  useEffect(() => {
    if (!open || step !== 'verifying') return;
    const t = setTimeout(() => setStep('approved'), 1600);
    return () => clearTimeout(t);
  }, [open, step]);

  // Step 3: on approval, record the purchase exactly once.
  useEffect(() => {
    if (!open || step !== 'approved' || createdRef.current) return;
    createdRef.current = true;
    const total = cartTotal(items);
    const purchase = addPurchase({
      paymentMethod: 'bandzahlen',
      lines: cartToLines(items),
      total,
      childName: child?.displayName,
    });
    setReceipt({ id: purchase.id, total });
    clear();
    push('success', 'BandZahlen payment approved', `${formatCurrency(total)} · ${purchase.id}`);
  }, [open, step, items, child, addPurchase, clear, push]);

  function triggerDecline(reason: DeclineReason) {
    setDeclineReason(reason);
    setShowDeclineMenu(false);
    setStep('declined'); // cancels in-flight timers via effect cleanup
  }

  function retry() {
    setStep('waiting');
    setChild(null);
    setDeclineReason(null);
    setShowDeclineMenu(false);
    createdRef.current = false;
  }

  function handleClose() {
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={
        step === 'approved'
          ? undefined
          : step === 'declined'
            ? undefined
            : 'BandZahlen payment'
      }
      subtitle={
        step === 'waiting'
          ? 'Ask the child to tap their wristband on the reader.'
          : step === 'verifying'
            ? 'Verifying wristband…'
            : undefined
      }
      hideClose={step === 'waiting' || step === 'verifying' || step === 'approved'}
      disableBackdropClose={step === 'waiting' || step === 'verifying'}
      footer={
        step === 'approved' ? (
          <Button variant="primary" fullWidth onClick={handleClose}>
            Done
          </Button>
        ) : step === 'declined' ? (
          <>
            <Button variant="ghost" onClick={handleClose}>
              Close
            </Button>
            <Button variant="primary" onClick={retry} leftIcon={<BandIcon width={18} height={18} />}>
              Try again
            </Button>
          </>
        ) : undefined
      }
    >
      {/* ---- Waiting for tap ------------------------------------------------ */}
      {step === 'waiting' && (
        <div className="flex flex-col items-center py-4 text-center">
          <div className="relative flex h-28 w-28 items-center justify-center">
            <span className="absolute inline-flex h-20 w-20 rounded-full bg-primary/20 animate-pulse-ring" />
            <span className="absolute inline-flex h-20 w-20 rounded-full bg-primary/20 animate-pulse-ring [animation-delay:0.6s]" />
            <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-brand-gradient text-white shadow-card">
              <BandIcon width={36} height={36} />
            </div>
          </div>
          <p className="mt-5 text-lg font-black text-navy">Waiting for wristband tap</p>
          <p className="mt-1 text-sm text-body">Hold the band near the reader to continue.</p>

          <div className="mt-6 w-full">
            {!showDeclineMenu ? (
              <button
                onClick={() => setShowDeclineMenu(true)}
                className="text-xs font-bold text-muted underline-offset-2 transition-colors hover:text-error hover:underline"
              >
                Simulate a declined payment
              </button>
            ) : (
              <DeclineMenu onPick={triggerDecline} onCancel={() => setShowDeclineMenu(false)} />
            )}
          </div>
        </div>
      )}

      {/* ---- Child verification -------------------------------------------- */}
      {step === 'verifying' && child && (
        <div className="py-1">
          <div className="flex items-center gap-3 rounded-2xl bg-surface px-4 py-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-gradient text-base font-black text-white">
              {child.displayName.slice(0, 1)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-black text-navy">{child.displayName}</p>
              <p className="text-xs text-muted">{child.classYear}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-primary shadow-card">
              <SpinnerIcon width={14} height={14} /> Checking
            </span>
          </div>

          <p className="mb-2 mt-5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted">
            <ShieldCheckIcon width={15} height={15} /> Wristband checks
          </p>
          <div className="space-y-2">
            <VerificationRow label="Band status" value="active" />
            <VerificationRow label="Payment rule" value="allowed" />
            <VerificationRow label="Balance" value="sufficient" />
          </div>

          <p className="mt-4 text-center text-xs text-muted">
            Only minimal verification details are shown — no full profile or location.
          </p>

          <div className="mt-4 text-center">
            <button
              onClick={() => setShowDeclineMenu((v) => !v)}
              className="text-xs font-bold text-muted underline-offset-2 transition-colors hover:text-error hover:underline"
            >
              Simulate a declined payment
            </button>
            {showDeclineMenu && (
              <div className="mt-3">
                <DeclineMenu onPick={triggerDecline} onCancel={() => setShowDeclineMenu(false)} />
              </div>
            )}
          </div>
        </div>
      )}

      {/* ---- Approved ------------------------------------------------------- */}
      {step === 'approved' && receipt && (
        <div className="flex flex-col items-center py-2 text-center">
          <div className="flex h-16 w-16 animate-check-pop items-center justify-center rounded-full bg-success text-white">
            <CheckIcon width={34} height={34} />
          </div>
          <p className="mt-4 text-xl font-black text-navy">Payment approved</p>
          <p className="text-2xl font-black text-primary">{formatCurrency(receipt.total)}</p>
          <p className="text-xs font-bold text-muted">
            {receipt.id}
            {child ? ` · ${child.displayName}` : ''}
          </p>

          <div className="mt-5 w-full space-y-2 text-left">
            <SuccessRow text="Payment approved on the child’s wristband" />
            <SuccessRow text="Item-level receipt sent to the parent app" />
            <SuccessRow text="Amount added to your BandZahlen settlement balance" />
          </div>
        </div>
      )}

      {/* ---- Declined ------------------------------------------------------- */}
      {step === 'declined' && declineReason && (
        <div className="flex flex-col items-center py-2 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-error">
            <AlertIcon width={32} height={32} />
          </div>
          <p className="mt-4 text-xl font-black text-navy">Payment declined</p>
          <p className="mt-1 text-sm capitalize text-error">{declineReason}</p>
          <p className="mt-3 max-w-xs text-sm text-body">
            No purchase was recorded and the invoice has been kept so you can retry or switch to
            cash.
          </p>
        </div>
      )}
    </Modal>
  );
}

function SuccessRow({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl bg-surface px-3.5 py-2.5">
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success text-white">
        <CheckIcon width={12} height={12} />
      </span>
      <span className="text-sm font-semibold text-body">{text}</span>
    </div>
  );
}

function DeclineMenu({
  onPick,
  onCancel,
}: {
  onPick: (r: DeclineReason) => void;
  onCancel: () => void;
}) {
  return (
    <div className="rounded-xl border border-brand-border bg-white p-2 text-left shadow-card">
      <p className="px-2 py-1 text-xs font-bold uppercase tracking-wide text-muted">
        Decline reason
      </p>
      {DECLINE_OPTIONS.map((opt) => (
        <button
          key={opt.reason}
          onClick={() => onPick(opt.reason)}
          className="flex w-full flex-col rounded-lg px-2 py-2 text-left transition-colors hover:bg-surface"
        >
          <span className="text-sm font-extrabold capitalize text-navy">{opt.reason}</span>
          <span className="text-xs text-muted">{opt.description}</span>
        </button>
      ))}
      <button
        onClick={onCancel}
        className="mt-1 w-full rounded-lg px-2 py-1.5 text-xs font-bold text-muted hover:bg-surface"
      >
        Cancel
      </button>
    </div>
  );
}
