import React from 'react';
import { X } from 'lucide-react';

interface ModalShellProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  widthClass?: string;
  footer?: React.ReactNode;
}

export default function ModalShell({
  title,
  onClose,
  children,
  widthClass = 'max-w-md',
  footer,
}: ModalShellProps) {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/55 px-3 py-4 backdrop-blur-sm sm:px-4 sm:py-8">
      <div className="flex min-h-full items-center justify-center">
      <div
        className={`modal-surface relative flex max-h-[calc(100vh-2rem)] w-full flex-col ${widthClass} overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_30px_80px_rgba(15,23,42,0.2)] sm:max-h-[calc(100vh-4rem)]`}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6 sm:py-5">
          <h3 className="text-lg font-semibold tracking-tight text-slate-950">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-2xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">{children}</div>

        {footer ? (
          <div className="shrink-0 border-t border-slate-200 bg-slate-50/70 px-5 py-4 sm:px-6">{footer}</div>
        ) : null}
      </div>
      </div>
    </div>
  );
}
