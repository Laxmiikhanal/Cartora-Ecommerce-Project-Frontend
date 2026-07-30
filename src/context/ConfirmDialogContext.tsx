import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import ModalShell from '../components/ui/ModalShell';

interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'default' | 'danger';
}

interface ConfirmDialogContextType {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const ConfirmDialogContext = createContext<ConfirmDialogContextType | null>(null);

export function ConfirmDialogProvider({ children }: { children: React.ReactNode }) {
  const [dialog, setDialog] = useState<(ConfirmOptions & { resolve: (value: boolean) => void }) | null>(
    null
  );

  const handleClose = useCallback((value: boolean) => {
    if (dialog) {
      dialog.resolve(value);
      setDialog(null);
    }
  }, [dialog]);

  const confirm = useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        setDialog({ ...options, resolve });
      }),
    []
  );

  const value = useMemo(() => ({ confirm }), [confirm]);

  return (
    <ConfirmDialogContext.Provider value={value}>
      {children}
      {dialog ? (
        <ModalShell
          title={dialog.title}
          onClose={() => handleClose(false)}
          footer={
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => handleClose(false)}
                className="inline-flex h-11 items-center justify-center rounded-2xl border border-slate-200 px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {dialog.cancelLabel || 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => handleClose(true)}
                className={`inline-flex h-11 items-center justify-center rounded-2xl px-5 text-sm font-semibold text-white transition focus:outline-none focus:ring-2 ${
                  dialog.tone === 'danger'
                    ? 'bg-rose-600 hover:bg-rose-500 focus:ring-rose-300'
                    : 'bg-blue-600 hover:bg-blue-500 focus:ring-blue-300'
                }`}
              >
                {dialog.confirmLabel || 'Confirm'}
              </button>
            </div>
          }
        >
          <div className="flex items-start gap-3">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <p className="text-sm leading-7 text-slate-600">{dialog.message}</p>
          </div>
        </ModalShell>
      ) : null}
    </ConfirmDialogContext.Provider>
  );
}

export function useConfirmDialog() {
  const context = useContext(ConfirmDialogContext);
  if (!context) {
    throw new Error('useConfirmDialog must be used within ConfirmDialogProvider');
  }
  return context;
}
