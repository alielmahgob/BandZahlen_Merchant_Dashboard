import { create } from 'zustand';
import type { Toast, ToastVariant } from '@/types';

interface ToastState {
  toasts: Toast[];
  push: (variant: ToastVariant, title: string, message?: string) => void;
  dismiss: (id: string) => void;
}

let counter = 0;

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],

  push: (variant, title, message) => {
    const id = `t-${++counter}`;
    set((state) => ({ toasts: [...state.toasts, { id, variant, title, message }] }));
    // Auto-dismiss after 3.5s.
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, 3500);
  },

  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));
