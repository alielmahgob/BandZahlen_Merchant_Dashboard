import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  Purchase,
  PurchaseLine,
  PaymentMethod,
  WithdrawalRequest,
} from '@/types';
import {
  generateSeedData,
  LINKED_BANK_ACCOUNT,
  ESTIMATED_TRANSFER_TIME,
} from '@/data/seed';

interface NewPurchaseInput {
  paymentMethod: PaymentMethod;
  lines: PurchaseLine[];
  total: number;
  childName?: string;
}

export type WithdrawalError = 'invalid-amount' | 'exceeds-balance';

interface WithdrawalResult {
  request?: WithdrawalRequest;
  error?: WithdrawalError;
}

interface PurchasesState {
  purchases: Purchase[];
  withdrawals: WithdrawalRequest[];

  /** Record a completed transaction. Returns the created purchase. */
  addPurchase: (input: NewPurchaseInput) => Purchase;
  /**
   * Request a wallet-level withdrawal of `amount`. Validates the amount against
   * the live available balance and creates an "in progress" request on success.
   */
  requestWithdrawal: (amount: number) => WithdrawalResult;
  /** Re-seed the prototype database. */
  resetData: () => void;
}

const seed = generateSeedData();

export const usePurchasesStore = create<PurchasesState>()(
  persist(
    (set, get) => ({
      purchases: seed.purchases,
      withdrawals: seed.withdrawals,

      addPurchase: (input) => {
        const { purchases } = get();
        const purchase: Purchase = {
          id: `BZ-${1001 + purchases.length}`,
          dateTime: new Date().toISOString(),
          paymentMethod: input.paymentMethod,
          lines: input.lines,
          total: input.total,
          childName: input.childName,
        };
        set({ purchases: [purchase, ...purchases] });
        return purchase;
      },

      requestWithdrawal: (amount) => {
        const { purchases, withdrawals } = get();
        const rounded = Math.round(amount * 100) / 100;

        if (!Number.isFinite(rounded) || rounded <= 0) {
          return { error: 'invalid-amount' };
        }

        const available = selectAvailableBalance(purchases, withdrawals);
        // Allow a tiny epsilon for float rounding.
        if (rounded > available + 1e-9) {
          return { error: 'exceeds-balance' };
        }

        const request: WithdrawalRequest = {
          id: `WD-${2001 + withdrawals.length}`,
          amount: rounded,
          bankAccount: LINKED_BANK_ACCOUNT,
          requestedAt: new Date().toISOString(),
          estimatedTransferTime: ESTIMATED_TRANSFER_TIME,
          status: 'in progress',
        };

        set({ withdrawals: [request, ...withdrawals] });
        return { request };
      },

      resetData: () => {
        const fresh = generateSeedData();
        set({ purchases: fresh.purchases, withdrawals: fresh.withdrawals });
      },
    }),
    {
      name: 'bandzahlen-merchant-db',
      version: 2,
      storage: createJSONStorage(() => localStorage),
      // The data model changed (settlement moved off purchases, withdrawal
      // statuses changed). Any older persisted state is reseeded.
      migrate: () => {
        const fresh = generateSeedData();
        return { purchases: fresh.purchases, withdrawals: fresh.withdrawals };
      },
    },
  ),
);

// ---------------------------------------------------------------------------
// Wallet-level derived selectors (pure helpers, usable anywhere)
// ---------------------------------------------------------------------------

/** Lifetime BandZahlen sales — the gross withdrawable pool. */
export function selectGrossBandZahlenSales(purchases: Purchase[]): number {
  return +purchases
    .filter((p) => p.paymentMethod === 'bandzahlen')
    .reduce((sum, p) => sum + p.total, 0)
    .toFixed(2);
}

/** Sum of withdrawals in the given statuses. */
function sumWithdrawals(
  withdrawals: WithdrawalRequest[],
  statuses: WithdrawalRequest['status'][],
): number {
  return +withdrawals
    .filter((w) => statuses.includes(w.status))
    .reduce((sum, w) => sum + w.amount, 0)
    .toFixed(2);
}

/**
 * Available balance = gross BandZahlen sales − (in progress + completed
 * withdrawals). Rejected withdrawals do not reduce the balance.
 */
export function selectAvailableBalance(
  purchases: Purchase[],
  withdrawals: WithdrawalRequest[],
): number {
  const gross = selectGrossBandZahlenSales(purchases);
  const committed = sumWithdrawals(withdrawals, ['in progress', 'completed']);
  return +Math.max(0, gross - committed).toFixed(2);
}

/** Pending withdrawal = total of "in progress" requests. */
export function selectPendingWithdrawalTotal(withdrawals: WithdrawalRequest[]): number {
  return sumWithdrawals(withdrawals, ['in progress']);
}
