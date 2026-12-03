import type { Metadata } from 'next';
import { Messenger } from '@/features/messaging/messenger';
import { apiGet, requireUser } from '@/lib/server';
import type { Conversation } from '@/lib/types';

export const metadata: Metadata = { title: 'Messages' };

export default async function Page() {
  await requireUser('/messages');
  const convs = (await apiGet<Conversation[]>('/conversations')) ?? [];
  return (
    <div style={{ paddingBlock: 24 }}>
      <h1 className="title" style={{ marginBottom: 14 }}>Messages / Support</h1>
      <Messenger initial={convs} />
    </div>
  );
}
