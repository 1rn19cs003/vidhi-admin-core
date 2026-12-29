import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ApiError, ConfirmModal, createApiClient, PageGuide, plainWords, StatusPill, StatusWords } from '../src/index.js';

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
