'use client';

import { Button } from './Button.js';
import { Input } from './Input.js';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'primary' | 'danger' | 'success' | 'secondary';
  busy?: boolean;
  reasonLabel?: string;
  reasonValue?: string;
  reasonPlaceholder?: string;
  onReasonChange?: (value: string) => void;
  requireReason?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  busy = false,
  reasonLabel,
  reasonValue = '',
  reasonPlaceholder = 'Say why, so a colleague can understand it later',
  onReasonChange,
  requireReason = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!open) return null;
  const reasonInvalid = Boolean(requireReason && onReasonChange && reasonValue.trim().length < 3);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onClick={() => !busy && onCancel()}
    >
      <div
        className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 id="confirm-modal-title" className="text-base font-bold text-slate-900">
              {title}
            </h3>
            <p className="mt-1 text-xs text-slate-600">{description}</p>
          </div>
          <button
            type="button"
            aria-label="Close"
            disabled={busy}
            onClick={onCancel}
            className="rounded px-2 py-0.5 text-sm text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            ×
          </button>
        </div>

        {onReasonChange && (
          <Input
            label={reasonLabel ?? 'Reason (saved with your name)'}
            type="text"
            placeholder={reasonPlaceholder}
            value={reasonValue}
            onChange={(e) => onReasonChange(e.target.value)}
          />
        )}

        <div className="flex justify-end gap-2">
          <Button size="sm" variant="secondary" disabled={busy} onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            size="sm"
            variant={variant}
            disabled={busy || reasonInvalid}
            onClick={onConfirm}
          >
            {busy ? 'Processing...' : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
