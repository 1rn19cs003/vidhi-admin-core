'use client';

import { useState } from 'react';
import type { PaginationProps } from './Pagination.js';

/**
 * Splits a list that is already loaded into pages.
 * Show `rows` in the table, spread `bar` into `Pagination`, and call `toFirst` when the search changes.
 */
export function usePages<T>(items: T[], label: string, rowsPerPage = 10) {
  const [wanted, setPage] = useState(1);
  const [limit, setLimit] = useState(rowsPerPage);
  const totalPages = Math.max(1, Math.ceil(items.length / limit));
  // The list can get shorter while somebody is on its last page
  const page = Math.min(wanted, totalPages);
  const rows = items.slice((page - 1) * limit, page * limit);
  const bar: PaginationProps = {
    page,
    totalPages,
    total: items.length,
    limit,
    itemCount: rows.length,
    label,
    onPageChange: setPage,
    onLimitChange: (next) => {
      setLimit(next);
      setPage(1);
    },
  };
  return { rows, bar, toFirst: () => setPage(1) };
}
