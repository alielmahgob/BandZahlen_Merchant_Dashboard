import { useToastStore } from '@/store/useToastStore';
import type { ToastVariant } from '@/types';
import { CheckIcon, AlertIcon, InfoIcon, CloseIcon } from './icons';

const variantConfig: Record<
  ToastVariant,
  { ring: string; iconWrap: string; Icon: typeof CheckIcon }
> = {
  success: { ring: 'border-l-success', iconWrap: 'bg-green-50 text-success', Icon: CheckIcon },
  error: { ring: 'border-l-error', iconWrap: 'bg-red-50 text-error', Icon: AlertIcon },
  info: { ring: 'border-l-primary', iconWrap: 'bg-blue-50 text-primary', Icon: InfoIcon },
};

export function ToastHost() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-full max-w-sm flex-col gap-3">
      {toasts.map((t) => {
        const cfg = variantConfig[t.variant];
        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex animate-slide-in items-start gap-3 rounded-xl border border-brand-border border-l-4 ${cfg.ring} bg-white p-4 shadow-card`}
          >
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${cfg.iconWrap}`}>
              <cfg.Icon width={18} height={18} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold text-navy">{t.title}</p>
              {t.message && <p className="mt-0.5 text-sm text-body">{t.message}</p>}
            </div>
            <button
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss"
              className="-mr-1 -mt-1 rounded-md p-1 text-muted transition-colors hover:bg-surface hover:text-body"
            >
              <CloseIcon width={16} height={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
