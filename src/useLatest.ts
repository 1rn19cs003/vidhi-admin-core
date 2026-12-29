'use client';

import { useCallback, useRef } from 'react';

/** Lets a slow, older answer be ignored once a newer search has started. */
export function useLatest() {
  const count = useRef(0);
  return useCallback(() => {
    const mine = ++count.current;
    return () => mine === count.current;
  }, []);
}
