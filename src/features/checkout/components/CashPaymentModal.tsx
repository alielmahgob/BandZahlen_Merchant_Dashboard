import { useState } from 'react';
import { Modal } from '@/features/shared/components/Modal';
import { Button } from '@/features/shared/components/Button';
import { CashIcon, CheckIcon } from '@/features/shared/components/icons';
import { useCartStore, cartTotal, cartToLines } from '@/store/useCartStore';
import { usePurchasesStore } from '@/store/usePurchasesStore';
import { useToastStore } from '@/store/useToastStore';
import { formatCurrency } from '@/features/shared/utils/format';

interface CashPaymentModalProps {
  open: boolean;
  onClose: () => void;
}

export function CashPaymentModal({ open, onClose }: CashPaymentModalProps) {
  const items = useCartStore((s) => s.items);
  const clear = useCartStore((s) => s.clear);
  const addPurchase = usePurchasesStore((s) => s.addPurchase);
  const push = useToastStore((s) => s.push);

  const [done, setDone] = useState(false);
  const [paidId, setPaidId] = useState<string | null>(null);
  const total = cartTotal(items);

  function handleConfirm() {
    const purchase = addPurchase({
      paymentMethod: 'cash',
      lines: cartToLines(items),
      total,
    });
    setPaidId(purchase.id);
    setDone(true);
    clear();
    push('success', 'Cash payment recorded', `${formatCurrency(total)} · ${purchase.id}`);
  }

  function handleClose() {
    setDone(false);
    setPaidId(null);
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={done ? undefined : 'Confirm cash payment'}
      subtitle={done ? undefined : 'Collect the amount below from the customer.'}
      hideClose={done}
      size="sm"
      footer={
        done ? (
          <Button variant="primary" fullWidth onClick={handleClose}>
            Done
          </Button>
        ) : (
          <>
            <Button variant="ghost" onClick={handleClose}>
              Cancel
            </Button>
            <Button variant="success" onClick={handleConfirm} leftIcon={<CashIcon width={18} height={18} />}>
              Confirm payment
            </Button>
          </>
        )
      }
    >
      {done ? (
        <div className="flex flex-col items-center py-4 text-center">
          <div className="flex h-16 w-16 animate-check-pop items-center justify-center rounded-full bg-success text-white">
            <CheckIcon width={32} height={32} />
          </div>
          <p className="mt-4 text-lg font-black text-navy">Cash received</p>
          <p className="mt-1 text-sm text-body">
            {formatCurrency(total)} recorded as a cash sale.
          </p>
          {paidId && <p className="mt-0.5 text-xs font-bold text-muted">{paidId}</p>}
        </div>
      ) : (
        <div className="flex flex-col items-center py-2 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-body">
            <CashIcon width={26} height={26} />
          </div>
          <p className="mt-4 text-sm text-body">Amount due</p>
          <p className="text-3xl font-black text-navy">{formatCurrency(total)}</p>
          <p className="mt-3 text-xs text-muted">
            A cash sale is logged for your records. No parent receipt is generated for cash.
          </p>
        </div>
      )}
    </Modal>
  );
}
