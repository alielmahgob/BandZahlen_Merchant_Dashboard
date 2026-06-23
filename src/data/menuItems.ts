import type { Item } from '@/types';

/** Bootstrap menu shown on the checkout page. */
export const MENU_ITEMS: Item[] = [
  { id: 'chicken-sandwich', name: 'Chicken Sandwich', category: 'Sandwiches', price: 3.5, image: '🥪' },
  { id: 'cheese-sandwich', name: 'Cheese Sandwich', category: 'Sandwiches', price: 2.8, image: '🧀' },
  { id: 'pizza-slice', name: 'Pizza Slice', category: 'Meals', price: 2.9, image: '🍕' },
  { id: 'salad-box', name: 'Salad Box', category: 'Meals', price: 3.8, image: '🥗' },
  { id: 'fruit-cup', name: 'Fruit Cup', category: 'Snacks', price: 2.2, image: '🍓' },
  { id: 'chocolate-bar', name: 'Chocolate Bar', category: 'Snacks', price: 1.2, image: '🍫' },
  { id: 'apple-juice', name: 'Apple Juice', category: 'Drinks', price: 1.5, image: '🧃' },
  { id: 'water', name: 'Water', category: 'Drinks', price: 1.0, image: '💧' },
];

export const MENU_BY_ID: Record<string, Item> = Object.fromEntries(
  MENU_ITEMS.map((item) => [item.id, item]),
);

export const CATEGORIES = ['All', 'Sandwiches', 'Meals', 'Snacks', 'Drinks'] as const;
