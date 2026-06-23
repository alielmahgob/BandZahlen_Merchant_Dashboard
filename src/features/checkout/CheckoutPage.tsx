import { useState } from 'react';
import { PageHeader } from '@/features/shared/components/PageHeader';
import { MenuGrid } from './components/MenuGrid';
import { Cart } from './components/Cart';
import { CashPaymentModal } from './components/CashPaymentModal';
import { BandZahlenModal } from './components/BandZahlenModal';

export function CheckoutPage() {
  const [cashOpen, setCashOpen] = useState(false);
  const [bandOpen, setBandOpen] = useState(false);

  return (
    <>
      <PageHeader
        title="Checkout"
        description="Tap items to build the invoice, then take payment by cash or BandZahlen wristband. BandZahlen sales create an item-level receipt for parents and a settlement record for you."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
        <section className="lg:col-span-2">
          <MenuGrid />
        </section>

        <aside className="lg:col-span-1">
          <div className="lg:sticky lg:top-8">
            <Cart onPayCash={() => setCashOpen(true)} onPayBand={() => setBandOpen(true)} />
          </div>
        </aside>
      </div>

      <CashPaymentModal open={cashOpen} onClose={() => setCashOpen(false)} />
      <BandZahlenModal open={bandOpen} onClose={() => setBandOpen(false)} />
    </>
  );
}
