import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AccentProvider, ApiError, Avatar, ConfirmModal, createApiClient, FormModal, matches, PageGuide, Pagination, plainWords, StatusPill, StatusWords, TableHeader, usePages, VerifiedTick, withSearch } from '../src/index.js';

const words: StatusWords = { ACTIVE: { label: 'Live', tone: 'good', meaning: 'Customers can book.' } };

it('shows a status in the app’s own words, and never as a raw code', () => {
  expect(renderToStaticMarkup(<StatusPill status="ACTIVE" words={words} />)).toContain('title="Customers can book."');
  expect(renderToStaticMarkup(<StatusPill status="NO_SHOW" words={words} />)).toContain('>No show<');
  expect(plainWords('ON_HOLD')).toBe('On hold');
});

it('keeps the guide hidden until it is clicked, and leaves it out when there is nothing to explain', () => {
  const groups = [{ title: 'Status', items: [{ status: 'ACTIVE' }] }];
  const html = renderToStaticMarkup(<PageGuide groups={groups} words={words} />);
  expect(html).toContain('aria-expanded="false"');
  expect(html).not.toContain('Customers can book.');
  expect(renderToStaticMarkup(<PageGuide words={words} />)).toBe('');
});

it('shows the photo, or the first letters of the name without one', () => {
  expect(renderToStaticMarkup(<Avatar name="Ganesh K Bhat" src="blob:1" />)).toContain('src="blob:1"');
  const none = renderToStaticMarkup(<Avatar name="Ganesh K Bhat" src={null} />);
  expect(none).toContain('>GB<');
  expect(none).not.toContain('<img');
  expect(renderToStaticMarkup(<Avatar name=" " />)).toContain('>?<');
  expect(renderToStaticMarkup(<VerifiedTick label="Papers checked" />)).toContain('aria-label="Papers checked"');
});

it('puts the search box after the title and says what can be searched', () => {
  const html = renderToStaticMarkup(
    <TableHeader searchBy="name or phone number" value="" onSearch={() => {}}>
      Customers
    </TableHeader>,
  );
  expect(html).toContain('placeholder="Search by name or phone number"');
  expect(html.indexOf('Customers')).toBeLessThan(html.indexOf('role="searchbox"'));
  expect(withSearch('/customers?cityId=1', 'A & B')).toBe('/customers?cityId=1&q=A+%26+B');
  expect(withSearch('/customers', '')).toBe('/customers');
});

it('shows the add button after the search box, in the colour of the app', () => {
  const header = (add: { label: string; onClick: () => void } | false) =>
    renderToStaticMarkup(
      <AccentProvider className="bg-teal-600">
        <TableHeader searchBy="name" value="" onSearch={() => {}} add={add}>
          Staff
        </TableHeader>
      </AccentProvider>,
    );
  const html = header({ label: 'Add staff', onClick: () => {} });
  expect(html.indexOf('role="searchbox"')).toBeLessThan(html.indexOf('+ Add staff'));
  expect(html).toContain('bg-teal-600');
  expect(header(false)).not.toContain('+ ');
});

it('cannot send a pop-up form that is not ready or already being sent', () => {
  const form = (props: { ready?: boolean; busy?: boolean; error?: string }) =>
    renderToStaticMarkup(
      <FormModal title="Add staff" note="Shows in Staff access." submitLabel="Add" onSubmit={() => {}} onClose={() => {}} {...props}>
        <input />
      </FormModal>,
    );
  expect(form({})).not.toContain('disabled=""');
  expect(form({ ready: false })).toMatch(/type="submit"[^>]*disabled=""|disabled=""[^>]*type="submit"/);
  expect(form({ busy: true })).toContain('Saving...');
  expect(form({ error: 'Wrong number' })).toContain('Wrong number');
});

it('finds rows by every word typed, and by phone number', () => {
  const row = ['Lakshmi Rao', '+91******3210'];
  expect(matches('rao lak', ...row)).toBe(true);
  expect(matches('lakshmi iyer', ...row)).toBe(false);
  expect(matches('3210', ...row)).toBe(true);
  expect(matches('98765 43210', ...row)).toBe(true);
  expect(matches('98765 43211', ...row)).toBe(false);
  expect(matches('+91 98765 43210', '+919876543210')).toBe(true);
  expect(matches('', ...row)).toBe(true);
});

it('does not confirm until a required reason is given', () => {
  const modal = (reasonValue: string) =>
    renderToStaticMarkup(
      <ConfirmModal
        open
        requireReason
        title="Suspend?"
        description=""
        confirmLabel="Suspend"
        reasonValue={reasonValue}
        onReasonChange={() => {}}
        onConfirm={() => {}}
        onCancel={() => {}}
      />,
    );
  expect(modal('')).toMatch(/disabled=""[^>]*>Suspend</);
  expect(modal('Did not arrive')).not.toMatch(/disabled=""[^>]*>Suspend</);
});

const store = new Map<string, string>();
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const newClient = () => createApiClient({ baseUrl: 'https://server.test/v1', storagePrefix: 'test' });

beforeEach(() => {
  store.clear();
  vi.stubGlobal('window', {});
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
    removeItem: (k: string) => store.delete(k),
  });
});
afterEach(() => vi.unstubAllGlobals());

it('refreshes an expired session once for requests made together', async () => {
  let refreshes = 0;
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    if (url.endsWith('/auth/refresh')) {
      refreshes++;
      return json({ accessToken: 'new', refreshToken: 'r2' });
    }
    return new Headers(init.headers).get('Authorization') === 'Bearer new' ? json({ ok: true }) : json({}, 401);
  });
  const client = newClient();
  client.setSession({ accessToken: 'old', refreshToken: 'r1' });
  await expect(Promise.all([client.fetch('/a'), client.fetch('/b')])).resolves.toEqual([{ ok: true }, { ok: true }]);
  expect(refreshes).toBe(1);
  expect(client.getToken()).toBe('new');
});

it('passes on the server’s own message, and copes with an answer that is not JSON', async () => {
  vi.stubGlobal('fetch', async () => json({ message: ['Name is required', 'Phone is required'] }, 400));
  await expect(newClient().fetch('/a')).rejects.toEqual(new ApiError('Name is required, Phone is required', 400));
  vi.stubGlobal('fetch', async () => new Response('<html>', { status: 502 }));
  await expect(newClient().fetch('/a')).rejects.toThrow('HTTP 502');
});

it('says how many rows there are, also when there are none', () => {
  function List({ count }: { count: number }) {
    const pages = usePages(Array.from({ length: count }, (_, i) => i), 'pujas');
    return (
      <>
        <p>rows:{pages.rows.length}</p>
        <Pagination {...pages.bar} />
      </>
    );
  }
  const text = (count: number) => renderToStaticMarkup(<List count={count} />).replace(/<[^>]+>/g, '');
  expect(text(0)).toContain('Showing 0 of 0 pujas · Page 1 of 1');
  expect(text(3)).toContain('Showing 1–3 of 3 pujas · Page 1 of 1');
  expect(text(25)).toContain('rows:10');
  expect(text(25)).toContain('Showing 1–10 of 25 pujas · Page 1 of 3');
});
