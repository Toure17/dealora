import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { User } from './types';

const API = process.env.API_URL ?? 'http://localhost:4000';

/** Appel API côté serveur : transmet les cookies de session du visiteur. Renvoie null si 401/403/404. */
export async function apiGet<T>(path: string): Promise<T | null> {
  const jar = await cookies();
  const cookie = jar.getAll().map((c) => `${c.name}=${c.value}`).join('; ');
  const r = await fetch(API + path, { headers: { cookie }, cache: 'no-store' });
  if (r.status === 401 || r.status === 403 || r.status === 404) return null;
  if (!r.ok) throw new Error(`API ${path} → ${r.status}`);
  return r.json() as Promise<T>;
}

export const getUser = cache(async (): Promise<User | null> => (await apiGet<{ user: User }>('/auth/me'))?.user ?? null);

export async function requireUser(next: string): Promise<User> {
  const user = await getUser();
  if (!user) redirect(`/connexion?next=${encodeURIComponent(next)}`);
  return user;
}
