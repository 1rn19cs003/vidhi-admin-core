'use client';

import { createContext, ReactNode, useContext } from 'react';

const Accent = createContext('');

/** Gives the main buttons of tables and pop-ups the app's own colour, as Tailwind classes. */
export function AccentProvider({ className, children }: { className: string; children: ReactNode }) {
  return <Accent.Provider value={className}>{children}</Accent.Provider>;
}

export const useAccent = () => useContext(Accent);
