import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { ToastMessage } from '../types/rental';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-20 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2 md:bottom-6"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'error'
            ? AlertCircle
            : toast.type === 'info'
              ? Info
              : CheckCircle2;

        const styles =
          toast.type === 'error'
            ? 'border-red-200 bg-[#FEF2F2] text-[#B91C1C] dark:border-red-800 dark:bg-red-950 dark:text-red-200'
            : toast.type === 'info'
              ? 'border-slate-700 bg-[#0F172A] text-white dark:border-[#334155] dark:bg-[#1E293B]'
              : 'border-slate-700 bg-[#0F172A] text-white dark:border-[#334155] dark:bg-[#1E293B]';

        return (
          <div
            key={toast.id}
            role="status"
            className={`animate-toast pointer-events-auto flex items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium shadow-lg ${styles}`}
          >
            <div className="flex items-center gap-2">
              <Icon className="h-4 w-4 shrink-0" />
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-0.5 opacity-70 transition-opacity hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
