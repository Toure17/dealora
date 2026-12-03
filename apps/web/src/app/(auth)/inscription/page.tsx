import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { AuthForm } from '@/components/forms/auth-form';
import { getUser } from '@/lib/server';
import { safeNext } from '@/lib/format';

export const metadata: Metadata = { title: 'Créer un compte' };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await getUser()) redirect(safeNext(next));
  return <div style={{ paddingBlock: 32 }}><AuthForm mode="register" next={next} /></div>;
}
