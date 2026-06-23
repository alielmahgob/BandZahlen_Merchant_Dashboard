import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { Logo } from './Logo';
import { CartIcon, ReceiptIcon, BankIcon } from './icons';
import { useCartStore, cartCount } from '@/store/useCartStore';
import { usePurchasesStore } from '@/store/usePurchasesStore';
import { useToastStore } from '@/store/useToastStore';

const navItems = [
  { to: '/checkout', label: 'Checkout', Icon: CartIcon },
  { to: '/purchases', label: 'Purchases', Icon: ReceiptIcon },
  { to: '/withdrawals', label: 'Withdrawals', Icon: BankIcon },
];

function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  const count = useCartStore((s) => cartCount(s.items));
  return (
    <>
      {navItems.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) =>
            [
              'group flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-bold transition-colors',
              isActive
                ? 'bg-white/15 text-white ring-1 ring-white/15'
                : 'text-white/70 hover:bg-white/10 hover:text-white',
            ].join(' ')
          }
        >
          <Icon width={20} height={20} />
          <span className="flex-1">{label}</span>
          {to === '/checkout' && count > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-xs font-black text-primary">
              {count}
            </span>
          )}
        </NavLink>
      ))}
    </>
  );
}

function ResetButton() {
  const resetData = usePurchasesStore((s) => s.resetData);
  const push = useToastStore((s) => s.push);
  return (
    <button
      onClick={() => {
        resetData();
        push('info', 'Demo data reset', 'The prototype database was reseeded.');
      }}
      className="w-full rounded-lg px-3 py-2 text-left text-xs font-semibold text-white/50 transition-colors hover:bg-white/10 hover:text-white/80"
    >
      ↺ Reset demo data
    </button>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-surface text-body">
      {/* Desktop / tablet sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-brand-gradient-150 p-5 md:flex">
        <div className="px-1.5 py-2">
          <Logo />
        </div>

        <nav className="mt-8 flex flex-col gap-1.5">
          <NavItems />
        </nav>

        <div className="mt-auto space-y-4">
          <div className="rounded-xl bg-white/10 p-4 ring-1 ring-white/10">
            <p className="text-xs font-bold uppercase tracking-wide text-white/60">Merchant</p>
            <p className="mt-1 text-sm font-extrabold text-white">Lincoln School Canteen</p>
            <p className="text-xs text-white/60">Closed-loop POS · BandZahlen</p>
          </div>
          <ResetButton />
        </div>
      </aside>

      {/* Mobile / small top bar */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 bg-brand-gradient-150 px-4 py-3 md:hidden">
          <div className="flex items-center justify-between">
            <Logo />
          </div>
          <nav className="mt-3 flex gap-2">
            <NavItems />
          </nav>
        </header>

        <main className="flex-1">
          <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
