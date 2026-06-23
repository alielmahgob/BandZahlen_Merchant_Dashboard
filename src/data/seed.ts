import type {
  Purchase,
  PurchaseLine,
  PaymentMethod,
  WithdrawalRequest,
} from '@/types';
import { MENU_BY_ID } from './menuItems';
import { pickChild } from './children';

export const LINKED_BANK_ACCOUNT = 'DE•••• 4821';
export const ESTIMATED_TRANSFER_TIME = '1–2 business days';

const DAY_MS = 24 * 60 * 60 * 1000;

interface SeedConfig {
  /** Whole days before "now". */
  daysAgo: number;
  hour: number;
  minute: number;
  method: PaymentMethod;
  /** [itemId, quantity] pairs. */
  items: [string, number][];
}

// A spread of transactions across today, this week, this month and last month
// so date filters and pagination can be exercised immediately. Purchases are
// pure sales records — there is no per-purchase settlement status.
const CONFIGS: SeedConfig[] = [
  // ---- Today -------------------------------------------------------------
  { daysAgo: 0, hour: 8, minute: 12, method: 'bandzahlen', items: [['chicken-sandwich', 1], ['apple-juice', 1]] },
  { daysAgo: 0, hour: 8, minute: 40, method: 'cash', items: [['water', 1], ['chocolate-bar', 1]] },
  { daysAgo: 0, hour: 9, minute: 5, method: 'bandzahlen', items: [['pizza-slice', 1], ['water', 1]] },
  { daysAgo: 0, hour: 11, minute: 22, method: 'cash', items: [['cheese-sandwich', 1]] },
  { daysAgo: 0, hour: 12, minute: 1, method: 'bandzahlen', items: [['salad-box', 1], ['fruit-cup', 1], ['water', 1]] },
  { daysAgo: 0, hour: 12, minute: 33, method: 'cash', items: [['pizza-slice', 2], ['apple-juice', 2]] },

  // ---- Yesterday ---------------------------------------------------------
  { daysAgo: 1, hour: 8, minute: 50, method: 'bandzahlen', items: [['chicken-sandwich', 1], ['fruit-cup', 1]] },
  { daysAgo: 1, hour: 10, minute: 15, method: 'cash', items: [['chocolate-bar', 2]] },
  { daysAgo: 1, hour: 12, minute: 5, method: 'bandzahlen', items: [['pizza-slice', 1], ['apple-juice', 1]] },
  { daysAgo: 1, hour: 13, minute: 18, method: 'cash', items: [['salad-box', 1], ['water', 1]] },

  // ---- Earlier this week (within last 7 days) ----------------------------
  { daysAgo: 2, hour: 9, minute: 30, method: 'bandzahlen', items: [['cheese-sandwich', 1], ['water', 1]] },
  { daysAgo: 3, hour: 11, minute: 45, method: 'cash', items: [['chicken-sandwich', 1], ['apple-juice', 1]] },
  { daysAgo: 3, hour: 12, minute: 20, method: 'bandzahlen', items: [['salad-box', 1]] },
  { daysAgo: 4, hour: 8, minute: 25, method: 'cash', items: [['fruit-cup', 1], ['water', 1]] },
  { daysAgo: 5, hour: 12, minute: 50, method: 'bandzahlen', items: [['pizza-slice', 2], ['chocolate-bar', 1]] },
  { daysAgo: 6, hour: 10, minute: 10, method: 'cash', items: [['cheese-sandwich', 2]] },

  // ---- Earlier this month (beyond 7 days) --------------------------------
  { daysAgo: 9, hour: 9, minute: 5, method: 'bandzahlen', items: [['chicken-sandwich', 1], ['apple-juice', 1]] },
  { daysAgo: 11, hour: 12, minute: 40, method: 'cash', items: [['pizza-slice', 1], ['water', 1]] },
  { daysAgo: 12, hour: 11, minute: 15, method: 'bandzahlen', items: [['salad-box', 1], ['fruit-cup', 1]] },
  { daysAgo: 14, hour: 8, minute: 55, method: 'cash', items: [['chocolate-bar', 1], ['apple-juice', 1]] },
  { daysAgo: 16, hour: 13, minute: 0, method: 'bandzahlen', items: [['cheese-sandwich', 1], ['water', 1]] },
  { daysAgo: 18, hour: 12, minute: 25, method: 'bandzahlen', items: [['pizza-slice', 1], ['fruit-cup', 1]] },

  // ---- Last month (should be excluded by "This month") -------------------
  { daysAgo: 34, hour: 11, minute: 30, method: 'bandzahlen', items: [['chicken-sandwich', 1]] },
  { daysAgo: 36, hour: 12, minute: 10, method: 'cash', items: [['salad-box', 1], ['apple-juice', 1]] },
];

function buildLines(items: [string, number][]): PurchaseLine[] {
  return items.map(([itemId, quantity]) => {
    const item = MENU_BY_ID[itemId];
    return {
      itemId,
      name: item.name,
      unitPrice: item.price,
      quantity,
      lineTotal: +(item.price * quantity).toFixed(2),
    };
  });
}

/**
 * Generate the bootstrap dataset. Dates are computed relative to `now` so the
 * "Today / Last 7 days / This month" filters always have data to show.
 *
 * The seed BandZahlen sales total ~64 €. The seed withdrawals (24 € completed +
 * 15 € in progress, with a 9 € rejected that does NOT subtract) leave an
 * available balance of ~25 € and a pending total of ~15 €.
 */
export function generateSeedData(now: number = Date.now()): {
  purchases: Purchase[];
  withdrawals: WithdrawalRequest[];
} {
  const purchases: Purchase[] = CONFIGS.map((cfg, index) => {
    const date = new Date(now - cfg.daysAgo * DAY_MS);
    date.setHours(cfg.hour, cfg.minute, 0, 0);

    const lines = buildLines(cfg.items);
    const total = +lines.reduce((sum, l) => sum + l.lineTotal, 0).toFixed(2);

    return {
      id: `BZ-${1001 + index}`,
      dateTime: date.toISOString(),
      paymentMethod: cfg.method,
      lines,
      total,
      childName: cfg.method === 'bandzahlen' ? pickChild(index).displayName : undefined,
    };
  });

  const at = (daysAgo: number, hour: number, minute: number) => {
    const d = new Date(now - daysAgo * DAY_MS);
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  };

  // Wallet-level withdrawal history — at least one of each status.
  const withdrawals: WithdrawalRequest[] = [
    {
      id: 'WD-2001',
      amount: 24.0,
      bankAccount: LINKED_BANK_ACCOUNT,
      requestedAt: at(20, 14, 5),
      estimatedTransferTime: ESTIMATED_TRANSFER_TIME,
      status: 'completed',
    },
    {
      id: 'WD-2002',
      amount: 9.0,
      bankAccount: LINKED_BANK_ACCOUNT,
      requestedAt: at(10, 16, 30),
      estimatedTransferTime: ESTIMATED_TRANSFER_TIME,
      status: 'rejected',
    },
    {
      id: 'WD-2003',
      amount: 15.0,
      bankAccount: LINKED_BANK_ACCOUNT,
      requestedAt: at(2, 9, 45),
      estimatedTransferTime: ESTIMATED_TRANSFER_TIME,
      status: 'in progress',
    },
  ];

  return { purchases, withdrawals };
}
