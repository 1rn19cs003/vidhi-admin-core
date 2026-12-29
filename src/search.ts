/** For lists that are already on the page: every word typed must be found in one of the fields. */
export function matches(query: string, ...fields: Array<string | number | null | undefined>): boolean {
  const text = fields.filter((f) => f != null).join(' ').toLowerCase();
  const digits = query.replace(/\D/g, '');
  // Some lists only have the end of a phone number, so a full one is compared by its last four digits
  if (/^[+\d\s()-]+$/.test(query) && digits.length >= 10) {
    return text.replace(/[\s-]/g, '').includes(digits.slice(-10)) || text.includes(`*${digits.slice(-4)}`);
  }
  return query.toLowerCase().split(/\s+/).every((word) => text.includes(word));
}

/** What to type for a phone number: people who see masked ones cannot search by any other part. */
export const phoneHint = (seesPhones: boolean) => (seesPhones ? 'phone number' : 'last 4 digits of phone');

/** Adds the search text to a request, when there is any. */
export const withSearch = (path: string, q: string) =>
  q ? `${path}${path.includes('?') ? '&' : '?'}${new URLSearchParams({ q })}` : path;

/** What an empty table says. */
export const emptyText = (q: string, normal: string) => (q ? `Nothing found for “${q}”.` : normal);
