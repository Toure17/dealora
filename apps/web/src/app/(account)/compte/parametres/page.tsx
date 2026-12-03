import type { Metadata } from 'next';
import { AccountNav } from '@/components/layout/account-nav';
import { SettingsForms } from '@/components/forms/settings-forms';
import { requireUser } from '@/lib/server';

export const metadata: Metadata = { title: 'Paramètres' };

export default async function Page() {
  const user = await requireUser('/compte/parametres');
  return (
    <div className="split" style={{ paddingBlock: 24 }}>
      <AccountNav kind="compte" active="/compte/parametres" />
      <div>
        <h1 className="title" style={{ marginBottom: 14 }}>Paramètres</h1>
        <SettingsForms user={user} />
      </div>
    </div>
  );
}
