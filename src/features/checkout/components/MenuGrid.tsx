import { useMemo, useState } from 'react';
import type { Item } from '@/types';
import { MENU_ITEMS, CATEGORIES } from '@/data/menuItems';
import { useCartStore } from '@/store/useCartStore';
import { MenuItemCard } from './MenuItemCard';

export function MenuGrid() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const items = useCartStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);

  const quantityById = useMemo(() => {
    const map: Record<string, number> = {};
    items.forEach((ci) => (map[ci.item.id] = ci.quantity));
    return map;
  }, [items]);

  const visible: Item[] = useMemo(
    () => (category === 'All' ? MENU_ITEMS : MENU_ITEMS.filter((i) => i.category === category)),
    [category],
  );

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={[
              'rounded-full px-4 py-2 text-sm font-bold transition-colors',
              category === c
                ? 'bg-brand-gradient text-white shadow-card'
                : 'border border-brand-border bg-white text-body hover:border-primary/30 hover:text-primary',
            ].join(' ')}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
        {visible.map((item) => (
          <MenuItemCard
            key={item.id}
            item={item}
            quantityInCart={quantityById[item.id] ?? 0}
            onAdd={addItem}
          />
        ))}
      </div>
    </div>
  );
}
