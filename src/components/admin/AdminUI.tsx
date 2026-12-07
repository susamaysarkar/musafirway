import React, { createContext, useCallback, useContext, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export function formatINR(amount: number | string | null | undefined): string {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDateIN(value?: string | Date | null): string {
  if (!value) return '—';
  const d = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTimeIN(value?: string | Date | null): string {
  if (!value) return '—';
  const d = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const BADGE_STYLES: Record<string, string> = {
  // Lead Statuses
  NEW: 'bg-sky-50 text-sky-700 border-sky-200',
  CONTACTED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  QUALIFIED: 'bg-violet-50 text-violet-700 border-violet-200',
  PROPOSAL_SENT: 'bg-amber-50 text-amber-800 border-amber-200',
  NEGOTIATION: 'bg-orange-50 text-orange-800 border-orange-200',
  CONVERTED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  LOST: 'bg-slate-100 text-slate-600 border-slate-200',

  // Priorities
  URGENT: 'bg-rose-50 text-rose-700 border-rose-200',
  HIGH: 'bg-amber-50 text-amber-800 border-amber-200',
  MEDIUM: 'bg-slate-100 text-slate-700 border-slate-200',
  LOW: 'bg-slate-50 text-slate-500 border-slate-200',

  // Booking Statuses
  DRAFT: 'bg-slate-100 text-slate-700 border-slate-200',
  PENDING_CONFIRMATION: 'bg-amber-50 text-amber-800 border-amber-200',
  CONFIRMED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  IN_PROGRESS: 'bg-sky-50 text-sky-700 border-sky-200',
  COMPLETED: 'bg-teal-50 text-teal-700 border-teal-200',
  CANCELLED: 'bg-rose-50 text-rose-700 border-rose-200',

  // Payment Statuses
  PAID: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  PARTIALLY_PAID: 'bg-amber-50 text-amber-800 border-amber-200',
  UNPAID: 'bg-slate-100 text-slate-700 border-slate-200',
  OVERDUE: 'bg-rose-50 text-rose-700 border-rose-200',
  REFUNDED: 'bg-purple-50 text-purple-700 border-purple-200',
  PENDING_VERIFICATION: 'bg-amber-50 text-amber-800 border-amber-200',

  // Generic
  ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  INACTIVE: 'bg-slate-100 text-slate-600 border-slate-200',
  OPEN: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  SCHEDULED: 'bg-sky-50 text-sky-700 border-sky-200',
  FULL: 'bg-amber-50 text-amber-800 border-amber-200',
  VIP: 'bg-amber-50 text-amber-800 border-amber-200',
  CORPORATE: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  HONEYMOON: 'bg-pink-50 text-pink-700 border-pink-200',
  FAMILY: 'bg-teal-50 text-teal-700 border-teal-200',
};

export const StatusBadge: React.FC<{ value: string; className?: string }> = ({
  value,
  className = '',
}) => {
  const upper = String(value || '').toUpperCase();
  const style = BADGE_STYLES[upper] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium tracking-tight ${style} ${className}`}
    >
      {upper.replace(/_/g, ' ')}
    </span>
  );
};

// Toast Notifications
interface ToastItem {
  id: number;
  message: string;
  variant: 'success' | 'error' | 'info';
}

const ToastContext = createContext<{
  notify: (message: string, variant?: 'success' | 'error' | 'info') => void;
}>({ notify: () => undefined });

export const AdminToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback(
    (message: string, variant: 'success' | 'error' | 'info' = 'success') => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, message, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[90] flex flex-col gap-2.5">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`flex items-center gap-2.5 rounded-md border px-4 py-3 text-sm font-medium shadow-lg ${
              t.variant === 'error'
                ? 'border-rose-200 bg-rose-950 text-white'
                : t.variant === 'info'
                ? 'border-slate-700 bg-slate-900 text-white'
                : 'border-emerald-800 bg-forest text-white'
            }`}
          >
            {t.variant === 'error' ? (
              <AlertTriangle className="h-4 w-4 text-rose-300" />
            ) : t.variant === 'info' ? (
              <Info className="h-4 w-4 text-sky-300" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
            )}
            <span>{t.message}</span>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
              className="ml-2 text-white/70 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useAdminToast = () => useContext(ToastContext);

// Reusable Modal
export const AdminModal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, maxWidthClass = 'max-w-2xl', children }) => {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[1px]"
    >
      <div
        className={`relative max-h-[90vh] w-full ${maxWidthClass} overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-2xl`}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

// Reusable Confirmation Dialog
export const ConfirmDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  loading?: boolean;
}> = ({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  destructive = false,
  loading = false,
}) => {
  if (!open) return null;
  return (
    <AdminModal open={open} onClose={onClose} title={title} maxWidthClass="max-w-md">
      <p className="text-sm leading-relaxed text-slate-600">{description}</p>
      <div className="mt-6 flex justify-end gap-2.5">
        <button
          type="button"
          onClick={onClose}
          className="rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={onConfirm}
          className={`rounded-md px-4 py-2 text-xs font-semibold text-white ${
            destructive ? 'bg-rose-600 hover:bg-rose-700' : 'bg-forest hover:bg-forest-light'
          } disabled:opacity-60`}
        >
          {loading ? 'Processing…' : confirmLabel}
        </button>
      </div>
    </AdminModal>
  );
};

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="space-y-2.5 p-5">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="h-11 animate-pulse rounded bg-slate-100" />
    ))}
  </div>
);
