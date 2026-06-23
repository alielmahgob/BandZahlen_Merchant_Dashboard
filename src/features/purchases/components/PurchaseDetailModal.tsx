import type { ReactNode } from 'react';
import type { Purchase } from '@/types';
import { Modal } from '@/features/shared/components/Modal';
import { PaymentBadge } from '@/features/shared/components/Badges';
import { formatDateTime, formatCurrency } from '@/features/shared/utils/format';
import { ReceiptIcon, CheckIcon } from '@/features/shared/components/icons';

interface PurchaseDetailModalProps {
  purchase: Purchase | null;
  onClose: () => void;
}

function MetaRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-1.5">
      <span className="text-sm font-semibold text-body">{label}</span>
      <span className="text-right text-sm font-bold text-navy">{children}</span>
    </div>
  );
}

export function PurchaseDetailModal({ purchase, onClose }: PurchaseDetailModalProps) {
  return (
    <Modal
      open={purchase !== null}
      onClose={onClose}
      size="lg"
      title={purchase ? `Purchase ${purchase.id}` : 'Purchase'}
      subtitle={purchase ? formatDateTime(purchase.dateTime) : undefined}
    >
      {purchase && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-x-8 rounded-xl bg-surface px-4 py-3 sm:grid-cols-2">
            <MetaRow label="Payment method">
              <PaymentBadge method={purchase.paymentMethod} />
            </MetaRow>
            <MetaRow label="Items">
              {purchase.lines.reduce((s, l) => s + l.quantity, 0)}
            </MetaRow>
            {purchase.childName && <MetaRow label="Paid by">{purchase.childName}</MetaRow>}
          </div>

          <div>
            <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted">
              <ReceiptIcon width={15} height={15} /> Items
            </p>
            <div className="overflow-hidden rounded-xl border border-brand-border">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-surface text-xs font-bold uppercase tracking-wide text-muted">
                    <th className="px-4 py-2.5">Item</th>
                    <th className="px-4 py-2.5 text-center">Qty</th>
                    <th className="px-4 py-2.5 text-right">Unit</th>
                    <th className="px-4 py-2.5 text-right">Line total</th>
                  </tr>
                </thead>
                <tbody>
                  {purchase.lines.map((line) => (
                    <tr key={line.itemId} className="border-t border-brand-border">
                      <td className="px-4 py-2.5 font-bold text-navy">{line.name}</td>
                      <td className="px-4 py-2.5 text-center text-body">{line.quantity}</td>
                      <td className="px-4 py-2.5 text-right text-body">
                        {formatCurrency(line.unitPrice)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-bold text-navy">
                        {formatCurrency(line.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-brand-border bg-surface">
                    <td className="px-4 py-3 font-extrabold text-navy" colSpan={3}>
                      Total
                    </td>
                    <td className="px-4 py-3 text-right text-base font-black text-primary">
                      {formatCurrency(purchase.total)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {purchase.paymentMethod === 'bandzahlen' && (
            <div className="flex items-center gap-2.5 rounded-xl border border-green-200 bg-green-50/60 px-4 py-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-success text-white">
                <CheckIcon width={16} height={16} />
              </span>
              <p className="text-sm font-semibold text-body">
                Parent item-level receipt generated and added to your settlement balance.
              </p>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
