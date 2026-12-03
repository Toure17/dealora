'use client';
import { useRouter, useSearchParams } from 'next/navigation';

export function SortSelect({ value }: { value: string }) {
  const router = useRouter();
  const sp = useSearchParams();
  return (
    <label className="sort">
      Trier par :
      <select
        value={value}
        aria-label="Trier par"
        onChange={(e) => {
          const p = new URLSearchParams(sp.toString());
          p.delete('page');
          if (e.target.value === 'pert') p.delete('sort');
          else p.set('sort', e.target.value);
          router.push('/categorie' + (p.size ? `?${p}` : ''));
        }}
      >
        <option value="pert">Pertinence</option>
        <option value="price_asc">Prix croissant</option>
        <option value="price_desc">Prix décroissant</option>
        <option value="recent">Plus récents</option>
      </select>
    </label>
  );
}
