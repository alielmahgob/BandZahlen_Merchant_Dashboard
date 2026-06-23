import type { CartItem } from '@/types';
import { useCartStore, cartTotal, cartCount } from '@/store/useCartStore';
import { formatCurrency } from '@/features/shared/utils/format';
import { Button } from '@/features/shared/components/Button';
import {
  PlusIcon,
  MinusIcon,
  TrashIcon,
  CashIcon,
  BandIcon,
  CartIcon,
} from '@/features/shared/components/icons';

interface CartProps {
  onPayCash: () => void;
  onPayBand: () => void;
}

function CartRow({ ci }: { ci: CartItem }) {
  const addItem = useCartStore((s) => s.addItem);
  const decreaseItem = useCartStore((s) => s.decreaseItem);
  const removeItem = useCartStore((s) => s.removeItem);
  const lineTotal = ci.item.price * ci.quantity;

  return (
    <div className="flex items-center gap-3 py-3">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface text-2xl">
        <span aria-hidden>{ci.item.image}</span>
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-extrabold text-navy">{ci.item.name}</p>
        <p className="text-xs text-muted">{formatCurrency(ci.item.price)} each</p>
      </div>

      <div className="flex items-center gap-1 rounded-lg border border-brand-border bg-white p-0.5">
        <button
          onClick={() => decreaseItem(ci.item.id)}
          aria-label={`Decrease ${ci.item.name}`}
          className="flex h-7 w-7 items-center justify-center rounded-md text-body transition-colors hover:bg-surface"
        >
          <MinusIcon width={16} height={16} />
        </button>
        <span className="w-6 text-center text-sm font-extrabold text-navy">{ci.quantity}</span>
        <button
          onClick={() => addItem(ci.item)}
          aria-label={`Increase ${ci.item.name}`}
          className="flex h-7 w-7 items-center justify-center rounded-md text-body transition-colors hover:bg-surface"
        >
          <PlusIcon width={16} height={16} />
        </button>
      </div>

      <div className="w-16 shrink-0 text-right text-sm font-black text-navy">
        {formatCurrency(lineTotal)}
      </div>

      <button
        onClick={() => removeItem(ci.item.id)}
        aria-label={`Remove ${ci.item.name}`}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-red-50 hover:text-error"
      >
        <TrashIcon width={16} height={16} />
      </button>
    </div>
  );
}

export function Cart({ onPayCash, onPayBand }: CartProps) {
  const items = useCartStore((s) => s.items);
  const clear = useCartStore((s) => s.clear);
  const total = cartTotal(items);
  const count = cartCount(items);
  const isEmpty = items.length === 0;

  return (
    <div className="flex max-h-[60vh] flex-col overflow-hidden rounded-2xl border border-brand-border bg-white shadow-card lg:max-h-[calc(100vh-4rem)]">
      <div className="flex items-center justify-between border-b border-brand-border px-5 py-4">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-black text-navy">Current invoice</h2>
          {count > 0 && (
            <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-surface px-2 text-xs font-black text-primary">
              {count}
            </span>
          )}
        </div>
        {!isEmpty && (
          <button
            onClick={clear}
            className="text-xs font-bold text-muted transition-colors hover:text-error"
          >
            Clear all
          </button>
        )}
      </div>

      {isEmpty ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-muted">
            <CartIcon width={26} height={26} />
          </div>
          <p className="text-sm font-extrabold text-navy">No items yet</p>
          <p className="mt-1 text-sm text-body">Tap menu items to build the invoice.</p>
        </div>
      ) : (
        <div className="scrollbar-thin min-h-0 flex-1 divide-y divide-brand-border overflow-y-auto px-5">
          {items.map((ci) => (
            <CartRow key={ci.item.id} ci={ci} />
          ))}
        </div>
      )}

      <div className="border-t border-brand-border px-5 py-4">
        <div className="flex items-end justify-between">
          <span className="text-sm font-bold text-body">Total</span>
          <span className="text-2xl font-black text-navy">{formatCurrency(total)}</span>
        </div>

        {!isEmpty && (
          <div className="mt-4 grid gap-2.5">
            <Button variant="primary" size="lg" fullWidth onClick={onPayBand} leftIcon={<BandIcon width={20} height={20} />}>
              Pay with BandZahlen
            </Button>
            <Button variant="secondary" size="lg" fullWidth onClick={onPayCash} leftIcon={<CashIcon width={20} height={20} />}>
              Pay with Cash
            </Button>
            <p className="mt-1 text-center text-xs leading-relaxed text-muted">
              BandZahlen payments generate an item-level receipt for the parent app and a merchant
              settlement record.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
