/** A small green tick for a person whose papers have all been checked. */
export function VerifiedTick({ label = 'Verified', size = 16 }: {
  /** Read out by screen readers and shown when the mouse rests on it. */
  label?: string;
  /** Width and height in pixels. */
  size?: number;
}) {
  return (
    <svg role="img" aria-label={label} viewBox="0 0 16 16" width={size} height={size} className="inline-block shrink-0 align-middle">
      <title>{label}</title>
      <circle cx="8" cy="8" r="8" fill="#16a34a" />
      <path d="M4.5 8.3 7 10.7l4.6-5" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
