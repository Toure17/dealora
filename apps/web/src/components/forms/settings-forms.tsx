'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useApp } from '@/stores/app-provider';
import { call } from '@/lib/client';
import type { User } from '@/lib/types';

export function SettingsForms({ user }: { user: User }) {
  const router = useRouter();
  const { toast } = useApp();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setErr('');
    try {
      await call('/users/me', {
        method: 'PATCH',
        body: { fullName: f.get('fullName'), phone: f.get('phone') || undefined, addressLine: f.get('addressLine') || undefined, city: f.get('city') || undefined },
      });
      toast('Profil enregistré');
      router.refresh();
    } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  }

  async function password(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    try {
      await call('/users/me/password', { body: { currentPassword: f.get('currentPassword'), newPassword: f.get('newPassword') } });
      form.reset();
      toast('Mot de passe modifié');
      window.location.assign('/connexion');
    } catch (x) { toast((x as Error).message); }
  }

  return (
    <>
      <form className="box pad form" onSubmit={save}>
        <h2>Informations personnelles</h2>
        <div className="field"><label htmlFor="fullName">Nom complet</label><input id="fullName" name="fullName" defaultValue={user.fullName} required minLength={2} /></div>
        <div className="field"><label htmlFor="em">Adresse e-mail</label><input id="em" value={user.email} disabled /></div>
        <div className="field"><label htmlFor="phone">Téléphone</label><input id="phone" name="phone" defaultValue={user.phone ?? ''} placeholder="+225 07 00 00 00 00" /></div>
        <div className="field"><label htmlFor="addressLine">Adresse de livraison</label><input id="addressLine" name="addressLine" defaultValue={user.addressLine ?? ''} /></div>
        <div className="field"><label htmlFor="city">Ville</label><input id="city" name="city" defaultValue={user.city ?? ''} /></div>
        {err && <p role="alert" style={{ color: 'var(--danger)', fontSize: 13, marginBottom: 12 }}>{err}</p>}
        <div className="actions"><button className="btn primary" disabled={busy}>Enregistrer</button></div>
      </form>
      <form className="box pad form" style={{ marginTop: 16 }} onSubmit={password}>
        <h2>Mot de passe</h2>
        <div className="field"><label htmlFor="cp">Mot de passe actuel</label><input id="cp" name="currentPassword" type="password" required autoComplete="current-password" /></div>
        <div className="field"><label htmlFor="np">Nouveau mot de passe</label><input id="np" name="newPassword" type="password" required minLength={8} autoComplete="new-password" /></div>
        <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12 }}>Vous serez déconnecté de tous vos appareils après le changement.</p>
        <div className="actions"><button className="btn outline">Changer le mot de passe</button></div>
      </form>
    </>
  );
}
