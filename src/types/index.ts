// ---------------------------------------------------------------------------
// BandZahlen — domain types
// ---------------------------------------------------------------------------

/** A menu item the canteen sells. */
export interface Item {
  id: string;
  name: string;
  category: ItemCategory;
  price: number; // in EUR
  /** Emoji used as a lightweight image placeholder. */
  image: string;
}

export type ItemCategory = 'Sandwiches' | 'Meals' | 'Snacks' | 'Drinks';

/** An item placed in the active checkout cart, with its quantity. */
export interface CartItem {
  item: Item;
  quantity: number;
}

export type PaymentMethod = 'cash' | 'bandzahlen';

/** A single line on a completed purchase (snapshot of price at sale time). */
export interface PurchaseLine {
  itemId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

/**
 * A completed transaction — purely a sales record. Settlement is handled at the
 * wallet level (see WithdrawalRequest), not per purchase.
 */
export interface Purchase {
  id: string;
  /** ISO timestamp. */
  dateTime: string;
  paymentMethod: PaymentMethod;
  lines: PurchaseLine[];
  total: number;
  /** Minimal, non-sensitive child reference (BandZahlen purchases only). */
  childName?: string;
}

/**
 * Minimal child information surfaced during a BandZahlen tap.
 * Intentionally limited — no full profile, no location, no sensitive data.
 */
export interface Child {
  id: string;
  /** First name or initials only. */
  displayName: string;
  classYear: string;
  bandStatus: 'active';
  paymentRuleStatus: 'allowed';
  balanceStatus: 'sufficient';
}

/** Aggregated wallet view for the merchant. */
export interface WalletSummary {
  /** Lifetime BandZahlen sales. */
  grossBandZahlen: number;
  /** Withdrawable balance = gross − (in progress + completed withdrawals). */
  availableBalance: number;
  /** Total of "in progress" withdrawal requests. */
  pendingWithdrawal: number;
}

/**
 * Wallet-level withdrawal lifecycle.
 * - in progress → requested, money on its way to the bank (reduces available)
 * - completed   → transferred to the bank (reduces available)
 * - rejected    → not transferred; amount stays in the available balance
 */
export type WithdrawalStatus = 'in progress' | 'completed' | 'rejected';

/** A request to move part of the BandZahlen balance to a real bank account. */
export interface WithdrawalRequest {
  id: string;
  amount: number;
  bankAccount: string;
  requestedAt: string; // ISO
  estimatedTransferTime: string;
  status: WithdrawalStatus;
}

/** Reasons a simulated BandZahlen payment can be declined. */
export type DeclineReason =
  | 'insufficient balance'
  | 'blocked item category'
  | 'daily limit reached';

// ---------------------------------------------------------------------------
// UI-level types
// ---------------------------------------------------------------------------

export type DateFilter = 'today' | '7days' | 'month' | 'custom';
export type PaymentFilter = 'all' | PaymentMethod;

export type ToastVariant = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  variant: ToastVariant;
  title: string;
  message?: string;
}
