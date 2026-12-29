export function Alert({
  variant = 'error',
  children,
}: {
  variant?: 'error' | 'success' | 'info';
  children: React.ReactNode;
}) {
  const styles =
    variant === 'success'
      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
      : variant === 'info'
        ? 'bg-amber-50 border-amber-200 text-amber-800'
        : 'bg-red-50 border-red-200 text-red-700';

  return (
    <div className={`sticky top-2 z-30 shadow-sm mb-4 rounded-md border p-3 text-sm ${styles}`}>
      {children}
    </div>
  );
}
