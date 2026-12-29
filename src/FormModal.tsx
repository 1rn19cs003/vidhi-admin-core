'use client';

import { FormEvent, ReactNode, useEffect, useId, useRef } from 'react';
import { Alert } from './Alert.js';
import { Button } from './Button.js';
import { useAccent } from './accent.js';

/** A form in a pop-up. `note` says which table the result shows up in. */
export function FormModal({
  title,
  note,
  submitLabel,
  busy = false,
  ready = true,
  wide = false,
  error,
  onSubmit,
  onClose,
  children,
}: {
  title: string;
  note: string;
  submitLabel: string;
  busy?: boolean;
  /** False while something that the browser cannot check itself is missing. */
  ready?: boolean;
  wide?: boolean;
  error?: string | null;
  onSubmit: (e: FormEvent) => void;
  onClose: () => void;
  children: ReactNode;
}) {
  const accent = useAccent();
  const titleId = useId();
  const box = useRef<HTMLFormElement>(null);

  useEffect(() => {
    box.current?.querySelector<HTMLElement>('input, select')?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [busy, onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 !mt-0 flex overflow-y-auto bg-slate-900/40 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <form
        ref={box}
        onSubmit={onSubmit}
        className={`m-auto w-full space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xl ${wide ? 'max-w-2xl' : 'max-w-md'}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 id={titleId} className="text-base font-bold text-slate-900">
              {title}
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">{note}</p>
          </div>
          <button
            type="button"
            aria-label="Close"
            disabled={busy}
            onClick={onClose}
            className="rounded px-2 py-0.5 text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            ×
          </button>
        </div>
        {error && <Alert variant="error">{error}</Alert>}
        {children}
        <div className="flex justify-end gap-2">
          <Button type="button" size="sm" variant="secondary" disabled={busy} onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm" className={accent} disabled={busy || !ready}>
            {busy ? 'Saving...' : submitLabel}
          </Button>
        </div>
      </form>
    </div>
  );
}
