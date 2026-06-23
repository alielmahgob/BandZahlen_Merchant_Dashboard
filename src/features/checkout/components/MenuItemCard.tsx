import type { Item } from '@/types';
import { formatCurrency } from '@/features/shared/utils/format';

interface MenuItemCardProps {
  item: Item;
  quantityInCart: number;
  onAdd: (item: Item) => void;
}

export function MenuItemCard({ item, quantityInCart, onAdd }: MenuItemCardProps) {
  return (
    <button
      onClick={() => onAdd(item)}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-brand-border bg-white p-3 text-left shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-card-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 active:translate-y-0"
    >
      {quantityInCart > 0 && (
        <span className="absolute right-2 top-2 z-10 flex h-7 min-w-7 items-center justify-center rounded-full bg-brand-gradient px-2 text-sm font-black text-white shadow-card">
          {quantityInCart}
        </span>
      )}

      <div className="flex aspect-[4/3] w-full items-center justify-center rounded-xl bg-surface text-5xl transition-transform duration-150 group-hover:scale-105">
        <span aria-hidden>{item.image}</span>
      </div>

      <div className="mt-3 flex flex-1 flex-col">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">{item.category}</p>
        <p className="mt-0.5 line-clamp-2 text-sm font-extrabold leading-snug text-navy">
          {item.name}
        </p>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-base font-black text-primary">{formatCurrency(item.price)}</span>
          <span className="rounded-lg bg-surface px-2 py-1 text-xs font-extrabold text-primary opacity-0 transition-opacity group-hover:opacity-100">
            + Add
          </span>
        </div>
      </div>
    </button>
  );
}
