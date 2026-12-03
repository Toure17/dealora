'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Icon, Ph } from '../ui';
import { call } from '@/lib/client';
import { fmt } from '@/lib/format';
import type { Card, Paged } from '@/lib/types';

const MIN_CHARS = 2;

export function SearchBox() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [items, setItems] = useState<Card[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLDivElement>(null);

  const go = (href: string) => {
    setOpen(false);
    setActive(-1);
    router.push(href);
  };

  const searchAll = () => {
    const term = q.trim();
    go(term ? `/categorie?q=${encodeURIComponent(term)}` : '/categorie');
  };

  useEffect(() => {
    const term = q.trim();
    if (term.length < MIN_CHARS) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    let cancelled = false;
    const id = setTimeout(async () => {
      try {
        const data = await call<Paged<Card>>(`/products?query=${encodeURIComponent(term)}&limit=6`);
        if (!cancelled) {
          setItems(data.items);
          setActive(-1);
        }
      } catch {
        if (!cancelled) setItems([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 220);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [q]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, items.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, -1));
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActive(-1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (open && active >= 0 && items[active]) go(`/produit/${items[active].id}`);
      else searchAll();
    }
  }

  const showPanel = open && q.trim().length >= MIN_CHARS;

  return (
    <div className="searchbox" ref={box}>
      <form
        className="search"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          searchAll();
        }}
      >
        <span className="lead" aria-hidden="true"><Icon name="search" /></span>
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          type="search"
          placeholder="Rechercher un produit, une marque..."
          aria-label="Rechercher un produit"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls="search-suggestions"
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `search-option-${active}` : undefined}
          aria-haspopup="listbox"
          autoComplete="off"
        />
        <kbd aria-hidden="true">↵</kbd>
      </form>

      {showPanel && (
        <div className="searchpop" id="search-suggestions" role="listbox" aria-label="Suggestions de recherche">
          <div className="sp-hd">{loading ? 'Recherche…' : items.length ? 'Produits suggérés' : 'Aucun résultat'}</div>
          {items.map((p, i) => (
            <button
              key={p.id}
              id={`search-option-${i}`}
              type="button"
              role="option"
              aria-selected={i === active}
              className={`sugg${i === active ? ' cur' : ''}`}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(`/produit/${p.id}`)}
            >
              <Ph src={p.image} alt="" className="sq" iconSize={16} />
              <span className="t"><b>{p.title}</b><small>{p.category?.name}</small></span>
              <span className="p">{fmt(p.price)}</span>
            </button>
          ))}
          {!loading && !items.length && (
            <p className="sp-empty">Aucun produit ne correspond à « {q.trim()} ». Essayez un autre mot-clé.</p>
          )}
          <button type="button" className="sp-foot" onClick={searchAll}>
            <Icon name="search" /> Voir tous les résultats pour « {q.trim()} »
          </button>
        </div>
      )}
    </div>
  );
}
