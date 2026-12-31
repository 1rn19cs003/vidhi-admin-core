'use client';

import { FormEvent, useState } from 'react';
import { Button } from './Button.js';

export interface PageResult<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

export interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  itemCount: number;
  label?: string;
  onPageChange: (nextPage: number) => void;
  onLimitChange: (nextLimit: number) => void;
}

function getPageNumbers(current: number, totalPages: number): (number | 'ellipsis')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = new Set<number>([1, totalPages, current - 1, current, current + 1, current + 2]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const out: (number | 'ellipsis')[] = [];
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
      out.push('ellipsis');
    }
    out.push(sorted[i]);
  }
  return out;
}

/** The bar under a table. Show it always, also under an empty table. In a `flex flex-col` box it stays at the bottom. */
export function Pagination({
  page,
  totalPages,
  total,
  limit,
  itemCount,
  label = 'records',
  onPageChange,
  onLimitChange,
}: PaginationProps) {
  const [limitDraft, setLimitDraft] = useState<string | null>(null);
  const [jumpDraft, setJumpDraft] = useState('');

  const displayedLimit = limitDraft ?? String(limit);
  const safeTotalPages = Math.max(1, totalPages);
  const startIdx = total === 0 ? 0 : (page - 1) * limit + 1;
  const endIdx = total === 0 ? 0 : Math.min(total, (page - 1) * limit + itemCount);
  const pageNumbers = getPageNumbers(page, safeTotalPages);

  const commitLimit = () => {
    const raw = limitDraft ?? String(limit);
    const parsed = Math.floor(Number(raw));
    setLimitDraft(null);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      return;
    }
    const clamped = Math.min(100, Math.max(1, parsed));
    if (clamped !== limit) {
      onLimitChange(clamped);
    }
  };

  const handleJump = (e: FormEvent) => {
    e.preventDefault();
    const parsed = Math.floor(Number(jumpDraft));
    if (!Number.isFinite(parsed)) return;
    const clamped = Math.min(safeTotalPages, Math.max(1, parsed));
    setJumpDraft('');
    if (clamped !== page) {
      onPageChange(clamped);
    }
  };

  return (
    <div className="mt-auto px-4 py-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 bg-white">
      <div className="flex flex-wrap items-center gap-3">
        <span>
          Showing <strong className="text-slate-900">{total === 0 ? 0 : `${startIdx}–${endIdx}`}</strong> of{' '}
          <strong className="text-slate-900">{total}</strong> {label} · Page{' '}
          <strong className="text-slate-900">{page}</strong> of{' '}
          <strong className="text-slate-900">{safeTotalPages}</strong>
        </span>

        <label className="flex items-center gap-1.5 text-slate-600">
          <span>Rows (max 100):</span>
          <input
            type="number"
            min={1}
            max={100}
            value={displayedLimit}
            onChange={(e) => setLimitDraft(e.target.value)}
            onBlur={commitLimit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commitLimit();
              }
            }}
            className="w-16 rounded border border-slate-300 px-2 py-1 text-xs text-slate-900 outline-none focus:border-amber-500"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          size="sm"
          variant="secondary"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>

        {pageNumbers.map((num, idx) =>
          num === 'ellipsis' ? (
            <span key={`e-${idx}`} className="px-1.5 text-slate-400">
              …
            </span>
          ) : (
            <button
              key={num}
              type="button"
              onClick={() => num !== page && onPageChange(num)}
              className={`min-w-[28px] h-7 rounded px-2 text-xs font-medium transition ${
                num === page
                  ? 'bg-amber-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {num}
            </button>
          ),
        )}

        <Button
          size="sm"
          variant="secondary"
          disabled={page >= safeTotalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>

        {safeTotalPages > 1 && (
          <form onSubmit={handleJump} className="flex items-center gap-1 ml-2">
            <input
              type="number"
              min={1}
              max={safeTotalPages}
              placeholder="Page #"
              value={jumpDraft}
              onChange={(e) => setJumpDraft(e.target.value)}
              className="w-16 rounded border border-slate-300 px-2 py-1 text-xs text-slate-900 outline-none focus:border-amber-500"
            />
            <button
              type="submit"
              className="rounded border border-slate-300 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              Go
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
