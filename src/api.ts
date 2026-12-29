export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export interface ApiClientOptions {
  /** Where the server is, such as https://example.com/v1 */
  baseUrl: string;
  /** Keeps two apps on one address from sharing a sign-in, such as "vidhi_admin". */
  storagePrefix: string;
}

/** Signs in, keeps the session alive and calls the server. Make one per app. */
export function createApiClient({ baseUrl, storagePrefix }: ApiClientOptions) {
  const tokenKey = `${storagePrefix}_token`;
  const refreshKey = `${storagePrefix}_refresh`;
  let refreshing: Promise<boolean> | null = null;

  const getToken = () => (typeof window === 'undefined' ? null : localStorage.getItem(tokenKey));

  function setSession(session: { accessToken: string; refreshToken?: string }) {
    localStorage.setItem(tokenKey, session.accessToken);
    if (session.refreshToken) localStorage.setItem(refreshKey, session.refreshToken);
  }

  function clearSession() {
    localStorage.removeItem(tokenKey);
    localStorage.removeItem(refreshKey);
  }

  /** Requests made at the same time share one refresh. */
  function refreshSession(): Promise<boolean> {
    refreshing ??= (async () => {
      const refreshToken = localStorage.getItem(refreshKey);
      if (!refreshToken) return false;
      const res = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (!res.ok) return false;
      setSession((await res.json()) as { accessToken: string; refreshToken: string });
      return true;
    })().finally(() => {
      refreshing = null;
    });
    return refreshing;
  }

  async function request<T>(path: string, options: RequestInit = {}, allowRefresh = true): Promise<T> {
    const token = getToken();
    const headers = new Headers(options.headers);
    if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
    if (token) headers.set('Authorization', `Bearer ${token}`);

    const res = await fetch(`${baseUrl}${path}`, { ...options, headers });
    if (res.status === 401 && allowRefresh && token && !path.startsWith('/auth/otp') && (await refreshSession())) {
      return request<T>(path, options, false);
    }
    if (!res.ok) throw new ApiError(await errorMessage(res), res.status);
    return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
  }

  return {
    baseUrl,
    getToken,
    setSession,
    clearSession,
    fetch: <T>(path: string, options?: RequestInit) => request<T>(path, options),
  };
}

async function errorMessage(res: Response) {
  const body = (await res.json().catch(() => null)) as { message?: string | string[] } | null;
  if (Array.isArray(body?.message)) return body.message.join(', ');
  return body?.message ?? `HTTP ${res.status}`;
}
