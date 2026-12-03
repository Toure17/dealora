'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon, Ph } from '@/components/ui';
import { call } from '@/lib/client';
import { ago, timeFr } from '@/lib/format';
import type { ChatMessage, Conversation } from '@/lib/types';

export function Messenger({ initial }: { initial: Conversation[] }) {
  const [convs, setConvs] = useState(initial);
  const [cur, setCur] = useState<string | null>(initial[0]?.id ?? null);
  const [msgs, setMsgs] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const box = useRef<HTMLDivElement>(null);
  const active = convs.find((c) => c.id === cur);

  const refreshList = useCallback(async () => {
    try { setConvs(await call<Conversation[]>('/conversations')); } catch {}
  }, []);

  // Charge le fil, puis le rafraîchit toutes les 5 s tant que l'onglet est visible.
  useEffect(() => {
    if (!cur) return;
    let stop = false;
    const load = async () => {
      if (document.hidden) return;
      try {
        const m = await call<ChatMessage[]>(`/conversations/${cur}/messages`);
        if (!stop) setMsgs(m);
      } catch {}
    };
    setMsgs([]);
    void load();
    const t = setInterval(() => { void load(); void refreshList(); }, 5000);
    return () => { stop = true; clearInterval(t); };
  }, [cur, refreshList]);

  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight }); }, [msgs.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body || !cur) return;
    setText(''); setErr('');
    try {
      const m = await call<ChatMessage>(`/conversations/${cur}/messages`, { body: { body } });
      setMsgs((x) => [...x, m]);
      void refreshList();
    } catch (x) { setText(body); setErr((x as Error).message); }
  }

  if (!convs.length) return <div className="box"><p className="empty">Aucune conversation. Ouvrez une annonce et choisissez « Contacter le vendeur ».</p></div>;

  return (
    <div className="box msg">
      <div className="convs" role="list">
        {convs.map((c) => (
          <button key={c.id} className="conv" type="button" role="listitem" aria-current={c.id === cur} onClick={() => setCur(c.id)}>
            <Ph className="round" iconSize={16} />
            <div style={{ minWidth: 0, flex: 1 }}>
              <b>{c.with.fullName}</b>
              <small>{c.last ? `${c.last.mine ? 'Vous : ' : ''}${c.last.body.slice(0, 32)}` : 'Nouvelle conversation'} · {ago(c.updatedAt)}</small>
            </div>
            {c.unread > 0 && c.id !== cur && <span className="pill ok" style={{ padding: '1px 7px' }}>{c.unread}</span>}
          </button>
        ))}
      </div>
      <div className="chat">
        <div className="hd"><Ph className="round" iconSize={14} /><span>{active?.with.fullName}</span></div>
        <div className="thread" ref={box} aria-live="polite">
          {msgs.length ? msgs.map((m) => (
            <div key={m.id} className={`bub${m.mine ? ' me' : ''}`}>{m.body}<small>{timeFr(m.createdAt)}</small></div>
          )) : <p className="empty">Aucun message pour le moment.</p>}
        </div>
        {err && <p role="alert" style={{ color: 'var(--danger)', fontSize: 12, padding: '0 18px' }}>{err}</p>}
        <form className="compose" onSubmit={send}>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Tapez votre message..." aria-label="Votre message" maxLength={2000} autoComplete="off" />
          <button type="submit" aria-label="Envoyer"><Icon name="send" /></button>
        </form>
      </div>
    </div>
  );
}
