import { create } from 'zustand';
import type { CartItem, Item, PurchaseLine } from '@/types';

interface CartState {
  items: CartItem[];
  /** Add an item, or bump its quantity if already in the cart. */
  addItem: (item: Item) => void;
  /** Decrease quantity by one, removing the row at zero. */
  decreaseItem: (itemId: string) => void;
  /** Remove a row entirely. */
  removeItem: (itemId: string) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  items: [],

  addItem: (item) =>
    set((state) => {
      const existing = state.items.find((ci) => ci.item.id === item.id);
      if (existing) {
        return {
          items: state.items.map((ci) =>
            ci.item.id === item.id ? { ...ci, quantity: ci.quantity + 1 } : ci,
          ),
        };
      }
      return { items: [...state.items, { item, quantity: 1 }] };
    }),

  decreaseItem: (itemId) =>
    set((state) => ({
      items: state.items
        .map((ci) => (ci.item.id === itemId ? { ...ci, quantity: ci.quantity - 1 } : ci))
        .filter((ci) => ci.quantity > 0),
    })),

  removeItem: (itemId) =>
    set((state) => ({ items: state.items.filter((ci) => ci.item.id !== itemId) })),

  clear: () => set({ items: [] }),
}));

// ---------------------------------------------------------------------------
// Cart derivations
// ---------------------------------------------------------------------------

export function cartTotal(items: CartItem[]): number {
  return +items.reduce((sum, ci) => sum + ci.item.price * ci.quantity, 0).toFixed(2);
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, ci) => sum + ci.quantity, 0);
}

export function cartToLines(items: CartItem[]): PurchaseLine[] {
  return items.map((ci) => ({
    itemId: ci.item.id,
    name: ci.item.name,
    unitPrice: ci.item.price,
    quantity: ci.quantity,
    lineTotal: +(ci.item.price * ci.quantity).toFixed(2),
  }));
}
