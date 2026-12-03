'use client';
import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Icon } from '../ui';
import { fmt } from '@/lib/format';

type Props = {
  condition?: string;
  min?: string;
  max?: string;
  q?: string;
  cat?: string;
  catName?: string;
};

export function CatalogFilters({ condition, min, max, q, cat, catName }: Props) {
  const router = useRouter();
  const sp = useSearchParams();
  const [open, setOpen] = useState(false);
  const [minV, setMinV] = useState(min ?? '');
  const [maxV, setMaxV] = useState(max ?? '');

  function apply(over: Record<string, string | undefined>) {
    const p = new URLSearchParams(sp.toString());
    p.delete('page');
    for (const [k, v] of Object.entries(over)) {
      if (v) p.set(k, v);
      else p.delete(k);
    }
    router.push('/categorie' + (p.size ? `?${p}` : ''));
  }

  const priceLabel = min || max ? `${min ? fmt(Number(min)) : '0'} – ${max ? fmt(Number(max)) : '∞'}` : '';
  const activeCount = (condition ? 1 : 0) + (min ? 1 : 0) + (max ? 1 : 0);
  const hasActive = activeCount > 0 || !!cat || !!q;

  return (
    <>
      <div className="filterbar">
        <button type="button" className={`fbtn${open ? ' on' : ''}`} aria-pressed={open} onClick={() => setOpen((v) => !v)}>
          <Icon name="filter" /> Filtres
          {activeCount > 0 && <span className="chip" style={{ padding: '1px 7px' }}>{activeCount}</span>}
        </button>
        <button type="button" className={`fbtn${condition === 'NEW' ? ' on' : ''}`} aria-pressed={condition === 'NEW'} onClick={() => apply({ condition: condition === 'NEW' ? undefined : 'NEW' })}>
          Neuf
        </button>
        <button type="button" className={`fbtn${condition === 'USED' ? ' on' : ''}`} aria-pressed={condition === 'USED'} onClick={() => apply({ condition: condition === 'USED' ? undefined : 'USED' })}>
          Occasion
        </button>
        {hasActive && (
          <button type="button" className="clear-all" onClick={() => apply({ condition: undefined, min: undefined, max: undefined, cat: undefined, q: undefined })}>
            Tout effacer
          </button>
        )}
      </div>

      {!!hasActive && (
        <div className="chips">
          {q && <span className="chip">« {q} » <button type="button" onClick={() => apply({ q: undefined })} aria-label="Retirer la recherche"><Icon name="close" /></button></span>}
          {cat && <span className="chip">{catName ?? cat} <button type="button" onClick={() => apply({ cat: undefined })} aria-label="Retirer la catégorie"><Icon name="close" /></button></span>}
          {condition && <span className="chip">{condition === 'NEW' ? 'Neuf' : 'Occasion'} <button type="button" onClick={() => apply({ condition: undefined })} aria-label="Retirer l’état"><Icon name="close" /></button></span>}
          {priceLabel && <span className="chip">{priceLabel} <button type="button" onClick={() => apply({ min: undefined, max: undefined })} aria-label="Retirer le prix"><Icon name="close" /></button></span>}
        </div>
      )}

      {open && (
        <div className="fpanel">
          <div className="fgroup">
            <h3>État du produit</h3>
            <div className="fopts">
              <label className="fopt"><input type="radio" name="cond" checked={!condition} onChange={() => apply({ condition: undefined })} />Tous</label>
              <label className="fopt"><input type="radio" name="cond" checked={condition === 'NEW'} onChange={() => apply({ condition: 'NEW' })} />Neuf</label>
              <label className="fopt"><input type="radio" name="cond" checked={condition === 'USED'} onChange={() => apply({ condition: 'USED' })} />Occasion</label>
            </div>
          </div>
          <form
            className="fgroup"
            onSubmit={(e) => {
              e.preventDefault();
              apply({ min: minV || undefined, max: maxV || undefined });
            }}
          >
            <h3>Fourchette de prix (FCFA)</h3>
            <div className="prices">
              <input type="number" min={0} inputMode="numeric" placeholder="Min" value={minV} onChange={(e) => setMinV(e.target.value)} aria-label="Prix minimum" />
              <span>–</span>
              <input type="number" min={0} inputMode="numeric" placeholder="Max" value={maxV} onChange={(e) => setMaxV(e.target.value)} aria-label="Prix maximum" />
              <button className="btn primary sm" type="submit">Appliquer</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
