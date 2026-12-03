export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

type Opts = { method?: string; body?: unknown; form?: FormData };

const send = (path: string, init: RequestInit) => fetch(`/api${path}`, { credentials: 'same-origin', ...init });

/** Appel API depuis le navigateur (via le relais /api de Next). Renouvelle la session une fois si besoin. */
export async function call<T = unknown>(path: string, opts: Opts = {}): Promise<T> {
  const init: RequestInit = {
    method: opts.method ?? (opts.body !== undefined || opts.form ? 'POST' : 'GET'),
    headers: opts.body !== undefined ? { 'content-type': 'application/json' } : undefined,
    body: opts.form ?? (opts.body !== undefined ? JSON.stringify(opts.body) : undefined),
  };
  let r = await send(path, init);
  if (r.status === 401 && !path.startsWith('/auth/')) {
    const rr = await send('/auth/refresh', { method: 'POST' });
    if (rr.ok) r = await send(path, init);
  }
  if (!r.ok) {
    let msg = 'Une erreur est survenue, réessayez.';
    try {
      const j = await r.json();
      msg = Array.isArray(j.message) ? j.message[0] : (j.message ?? msg);
    } catch {}
    throw new ApiError(msg, r.status);
  }
  return r.status === 204 ? (undefined as T) : ((await r.json()) as T);
}
