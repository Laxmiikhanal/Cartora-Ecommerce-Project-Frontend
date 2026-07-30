import React from 'react';
import { Toaster } from 'react-hot-toast';

export default function AppToaster() {
  return (
    <Toaster
      position="top-right"
      gutter={14}
      toastOptions={{
        duration: 4000,
        className:
          'toast-surface rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-[0_22px_60px_rgba(15,23,42,0.18)]',
        success: {
          iconTheme: {
            primary: '#16a34a',
            secondary: '#f0fdf4',
          },
        },
        error: {
          iconTheme: {
            primary: '#e11d48',
            secondary: '#fff1f2',
          },
        },
        loading: {
          iconTheme: {
            primary: '#1677ff',
            secondary: '#eff6ff',
          },
        },
        style: {
          borderRadius: '18px',
          background: '#ffffff',
          color: '#0f172a',
          border: '1px solid #e2e8f0',
          boxShadow: '0 22px 60px rgba(15, 23, 42, 0.18)',
          padding: '14px 16px',
        },
      }}
    />
  );
}
