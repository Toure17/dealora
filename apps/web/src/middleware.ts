import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.API_URL ?? 'http://localhost:4000';

/**
 * Renouvelle la session en silence : le jeton d'accès dure 15 min, le jeton de
 * renouvellement 30 jours. Quand le premier a expiré (cookie absent) mais que le
 * second est là, on en demande un nouveau avant que la page ne s'affiche.
 */
export async function middleware(req: NextRequest) {
  const refresh = req.cookies.get('refresh_token')?.value;
  if (req.cookies.get('access_token') || !refresh) return NextResponse.next();

  try {
    const r = await fetch(`${API_URL}/auth/refresh`, { method: 'POST', headers: { cookie: `refresh_token=${refresh}` } });
    if (!r.ok) {
      const res = NextResponse.next();
      res.cookies.delete('refresh_token');
      return res;
    }
    const setCookies = r.headers.getSetCookie();
    const jar = new Map(req.cookies.getAll().map((c) => [c.name, c.value]));
    for (const sc of setCookies) {
      const [pair] = sc.split(';');
      const i = pair.indexOf('=');
      jar.set(pair.slice(0, i), pair.slice(i + 1));
    }
    const headers = new Headers(req.headers);
    headers.set('cookie', [...jar].map(([k, v]) => `${k}=${v}`).join('; '));
    const res = NextResponse.next({ request: { headers } });
    for (const sc of setCookies) res.headers.append('set-cookie', sc);
    return res;
  } catch {
    return NextResponse.next();
  }
}

export const config = { matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'] };
