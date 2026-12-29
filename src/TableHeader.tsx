'use client';

import { ComponentProps, ReactNode } from 'react';
import { Button } from './Button.js';
import { TableSearch } from './TableSearch.js';
import { useAccent } from './accent.js';

/**
 * The top of every table: its title and filters on the left, then the search box, then the button
 * that adds to this table at the far right. Keep it outside the part that scrolls sideways, or the
 * table cuts off its dropdowns.
 */
export function TableHeader({
  children,
  add,
  ...search
}: {
  children: ReactNode;
  add?: { label: string; onClick: () => void } | false;
} & ComponentProps<typeof TableSearch>) {
  const accent = useAccent();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
      <div className="flex flex-wrap items-center gap-3 text-sm font-semibold text-slate-800">{children}</div>
      <div className="ml-auto flex w-full flex-wrap items-center justify-end gap-3 sm:w-auto sm:flex-nowrap">
        <div className="w-full sm:w-96">
          <TableSearch {...search} />
        </div>
        {add && (
          <Button type="button" className={`shrink-0 whitespace-nowrap ${accent}`} onClick={add.onClick}>
            + {add.label}
          </Button>
        )}
      </div>
    </div>
  );
}
