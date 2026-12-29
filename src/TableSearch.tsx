'use client';

import { useEffect, useRef, useState } from 'react';

const PAUSE_MS = 350;

/** The search box of a table; `TableHeader` puts it in its place. `searchBy` tells people what they can type. */
export function TableSearch({
  searchBy,
  value,
  onSearch,
}: {
  searchBy: string;
  value: string;
  onSearch: (text: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  const [seen, setSeen] = useState(value);
  // The page can clear the search too, for example to show a row that was just added
  if (value !== seen) {
    setSeen(value);
    if (value !== draft.trim()) setDraft(value);
  }
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const search = (text: string, wait: number) => {
    setDraft(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (text.trim() !== value) onSearch(text.trim());
    }, wait);
  };

  const label = `Search by ${searchBy}`;
  return (
    <div className="relative w-full">
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
      >
        <circle cx="9" cy="9" r="6" />
        <path d="m14 14 4 4" />
      </svg>
      <input
        type="text"
        role="searchbox"
        aria-label={label}
        title={label}
        placeholder={label}
        autoComplete="off"
        maxLength={100}
        value={draft}
        onChange={(e) => search(e.target.value, PAUSE_MS)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            search(draft, 0);
          }
          if (e.key === 'Escape') search('', 0);
        }}
        className="w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-9 text-sm font-normal text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
      />
      {draft && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => search('', 0)}
          className="absolute right-1 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-slate-500 hover:text-slate-900"
        >
          ✕
        </button>
      )}
    </div>
  );
}
