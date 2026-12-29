import { ComponentProps, ReactNode } from 'react';
import { TableSearch } from './TableSearch.js';

/** The top of every table: its title and filters on the left, the search box at the far right. */
export function TableHeader({ children, ...search }: { children: ReactNode } & ComponentProps<typeof TableSearch>) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
      <div className="flex flex-wrap items-center gap-3 text-sm font-semibold text-slate-800">{children}</div>
      <div className="ml-auto w-full sm:w-96">
        <TableSearch {...search} />
      </div>
    </div>
  );
}
