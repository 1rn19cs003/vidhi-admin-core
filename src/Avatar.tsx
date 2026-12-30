'use client';

import { useState } from 'react';

const letters = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? '?';
  return (parts.length > 1 ? first + parts[parts.length - 1]![0] : first).toUpperCase();
};

/** A person's photo in a circle, or the first letters of their name while there is none. */
export function Avatar({ name, src, size = 32, className = '' }: {
  name: string;
  /** Address of the photo; leave it out when there is none. */
  src?: string | null;
  /** Width and height in pixels. */
  size?: number;
  className?: string;
}) {
  const [broken, setBroken] = useState<string | null>(null);
  const box = `inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100 font-semibold text-slate-600 ${className}`;
  return (
    // The name stands next to it, so a screen reader need not hear it twice
    <span aria-hidden="true" className={box} style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {src && broken !== src ? (
        <img src={src} alt="" onError={() => setBroken(src)} className="h-full w-full object-cover" />
      ) : (
        letters(name)
      )}
    </span>
  );
}
