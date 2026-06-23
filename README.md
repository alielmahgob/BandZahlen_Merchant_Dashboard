# BandZahlen — Merchant Console (Prototype)

A frontend-only, interactive prototype for the **merchant side** of BandZahlen — the
closed-loop, cashless POS used by school canteens. It demonstrates how a canteen worker
processes a child's wristband payment and how the merchant later tracks sales and withdraws
their BandZahlen settlement balance to a real bank account.

> No backend, no authentication. All data is mock data persisted to `localStorage`, so your
> changes survive a page refresh.

---

## Tech stack

- **React 18 + Vite + TypeScript**
- **Zustand** for state (with `persist` middleware → `localStorage`)
- **React Router** for routing
- **Tailwind CSS** for styling (BandZahlen design tokens)
- **ESLint** for linting
- **Yarn** as the package manager

---

## Setup

```bash
# 1. Install dependencies
yarn install

# 2. Start the dev server (opens http://localhost:5173)
yarn dev
```

Other scripts:

```bash
yarn build     # type-check + production build
yarn preview   # preview the production build locally
yarn lint      # run ESLint
```

> Requires Node 18+ (developed on Node 18.18). Uses Vite 5 / Tailwind 3 for that compatibility.

---

## What to try

**Checkout (`/checkout`)**

1. Tap menu items to build the invoice (tapping the same item bumps its quantity).
2. Adjust quantities or remove rows in the invoice panel.
3. **Pay with Cash** → confirmation → cash sale recorded.
4. **Pay with BandZahlen** → "waiting for wristband tap" (2s) → minimal child verification →
   approval screen (item-level receipt + settlement balance). Or use **"Simulate a declined
   payment"** to test insufficient balance / blocked category / daily limit — declines keep the
   cart and record nothing.

**Purchases & settlement (`/purchases`)**

1. Period cards (Cash sales / BandZahlen sales) + wallet-level Available balance + Pending withdrawal.
2. Filter by **period** (Today / Last 7 days / This month / Custom range) and **payment method**.
3. Paginated transactions table — purchases are pure sales records (id, date/time, method, # items,
   total, view). Click the **eye icon** to see item-level details; BandZahlen purchases note that a
   parent item-level receipt was generated.
4. **Request withdrawal** on the balance card → enter a **custom amount** (validated: > 0 and ≤
   available balance) → confirm. Available balance drops immediately and Pending withdrawal rises.

**Withdrawal Requests (`/withdrawals`)**

1. Wallet summary (Available / Pending / Total requests) and a **Request withdrawal** action.
2. Table of every withdrawal request: id, date/time, amount, bank account, **status**
   (in progress / completed / rejected), view.
3. Click the **eye icon** for request details + a short explanation of the status. Seeded with one
   completed, one rejected and one in-progress request; new requests append as "in progress".

Use **"↺ Reset demo data"** at the bottom of the sidebar to reseed the prototype database.

---

## Folder structure

```
src/
├── main.tsx                  # App bootstrap + Router
├── App.tsx                   # Routes + layout shell + toasts
├── index.css                 # Tailwind layers + base styles
│
├── types/                    # All domain TypeScript interfaces
│   └── index.ts              #   Item, CartItem, Purchase, Child,
│                             #   PaymentMethod, WalletSummary, WithdrawalRequest, …
│
├── data/                     # Mock / bootstrap data
│   ├── menuItems.ts          #   menu + categories
│   ├── children.ts           #   minimal mock children for verification
│   └── seed.ts               #   generates sample purchases + a pending withdrawal
│
├── store/                    # Zustand stores
│   ├── useCartStore.ts       #   active checkout cart (+ cart derivations)
│   ├── usePurchasesStore.ts  #   purchases + withdrawals (persisted to localStorage)
│   └── useToastStore.ts      #   transient toast notifications
│
└── features/                 # Feature-level folders
    ├── checkout/
    │   ├── CheckoutPage.tsx
    │   └── components/        #   MenuGrid, MenuItemCard, Cart,
    │                         #   CashPaymentModal, BandZahlenModal
    ├── purchases/
    │   ├── PurchasesPage.tsx
    │   └── components/        #   StatCards, Filters, PurchasesTable,
    │                         #   PurchaseDetailModal
    ├── withdrawals/
    │   ├── WithdrawalsPage.tsx
    │   └── components/        #   WithdrawalsTable, WithdrawalModal (custom amount),
    │                         #   WithdrawalDetailModal
    └── shared/
        ├── components/        #   Layout, Logo, Button, Modal, PageHeader,
        │                     #   EmptyState, ToastHost, Badges, icons
        └── utils/             #   format (currency/date), date-range helpers
```

---

## Data & settlement model (wallet-level)

Purchases are **pure sales records** — they carry no settlement status. Settlement is handled at the
**wallet level** via withdrawal requests:

- **Cash** purchase → just a sale recorded with method `cash` (money is in the till; no parent receipt).
- **BandZahlen** purchase → a sale recorded with method `bandzahlen` that generates an item-level
  parent receipt and contributes to the withdrawable balance.
- **Gross BandZahlen sales** = lifetime sum of all BandZahlen purchase totals.
- **Available BandZahlen balance** = gross BandZahlen sales − (`in progress` + `completed`
  withdrawals). `rejected` withdrawals do **not** reduce the balance.
- **Pending withdrawal** = total of `in progress` withdrawal requests.
- **Request withdrawal** takes a **custom amount** (validated `0 < amount ≤ available`), creates a
  `WithdrawalRequest` with status `in progress`. The available balance drops and pending rises
  immediately — no individual purchase is ever marked as withdrawn.

Withdrawal request statuses: **in progress** → **completed** (or **rejected**). The seed includes one
of each.

---

## Assumptions made

- **Currency is EUR**, formatted in German locale (e.g. `3,50 €`), matching the `DE•••• 4821`
  bank placeholder. The UI copy is in English.
- **Seed dates are relative to "now"** (computed at first load) so the Today / Last 7 days /
  This month filters always have data. A couple of last-month transactions are included to show
  that "This month" correctly excludes them. Data is then frozen in `localStorage`.
- **Withdrawals are custom amounts** against a single linked bank account; the amount is validated
  against the live available balance (`0 < amount ≤ available`).
- **All BandZahlen sales are immediately part of the withdrawable balance** (no multi-day settlement
  queue), so the wallet math and withdrawal flow are demonstrable in one sitting.
- **Withdrawal status transitions are not simulated over time** — seeded requests show completed /
  rejected / in-progress, and newly created requests stay `in progress` for the prototype.
- Child verification always succeeds unless you explicitly trigger a decline; only minimal,
  non-sensitive child info is shown (initials/first name, class/year, and the three check
  statuses).
- The wristband tap (2s) and verification (~1.6s) are timer-based simulations; there is no real
  NFC hardware integration.
- Pagination is fixed at **8 rows per page**.
- The mobile/top-nav layout exists, but the experience is optimised for **desktop and tablet**
  (POS) widths, as requested.
```
