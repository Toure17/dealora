'use client';
import Link from 'next/link';
import { useState } from 'react';
import { call } from '@/lib/client';
import { safeNext } from '@/lib/format';

export function AuthForm({ mode, next }: { mode: 'login' | 'register'; next?: string }) {
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const register = mode === 'register';

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setErr('');
    try {
      await call(register ? '/auth/register' : '/auth/login', {
        body: register
          ? { fullName: f.get('fullName'), email: f.get('email'), phone: f.get('phone') || undefined, password: f.get('password') }
          : { email: f.get('email'), password: f.get('password') },
      });
      // Rechargement complet : le layout relit la session et le panier.
      window.location.assign(safeNext(next, '/compte'));
    } catch (x) {
      setErr((x as Error).message);
      setBusy(false);
    }
  }

  const q = next ? `?next=${encodeURIComponent(next)}` : '';
  return (
    <div className="narrow" style={{ maxWidth: 440 }}>
      <form className="box pad form" onSubmit={submit} noValidate>
        <h1 className="title" style={{ marginBottom: 18 }}>{register ? 'Créer un compte' : 'Connexion'}</h1>
        {register && (
          <div className="field"><label htmlFor="fullName">Nom complet *</label><input id="fullName" name="fullName" required autoComplete="name" /></div>
        )}
        <div className="field"><label htmlFor="email">Adresse e-mail *</label><input id="email" name="email" type="email" required autoComplete="email" /></div>
        {register && (
          <div className="field"><label htmlFor="phone">Téléphone</label><input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="+225 07 00 00 00 00" /></div>
        )}
        <div className="field">
          <label htmlFor="password">Mot de passe *</label>
          <input id="password" name="password" type="password" required minLength={register ? 8 : undefined} autoComplete={register ? 'new-password' : 'current-password'} />
          {register && <small style={{ color: 'var(--muted)' }}>8 caractères minimum.</small>}
        </div>
        {err && <p className="err" role="alert" style={{ color: 'var(--danger)', fontSize: 13, marginBottom: 12 }}>{err}</p>}
        <button className="btn primary block" disabled={busy}>{busy ? 'Un instant…' : register ? 'Créer mon compte' : 'Se connecter'}</button>
        <p className="center" style={{ fontSize: 13 }}>
          {register ? 'Déjà inscrit ? ' : 'Pas encore de compte ? '}
          <Link className="linkbtn" href={(register ? '/connexion' : '/inscription') + q}>{register ? 'Se connecter' : 'Créer un compte'}</Link>
        </p>
      </form>
    </div>
  );
}
