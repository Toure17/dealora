import Link from 'next/link';
import type { Metadata } from 'next';
import { Icon } from '@/components/ui';
import { ProductCard } from '@/components/products/product-card';
import { SortSelect } from '@/components/products/sort-select';
import { CatalogFilters } from '@/components/products/catalog-filters';
import type { IconName } from '@/components/ui/sprite';
import { apiGet } from '@/lib/server';
import type { CategoryNode, Card, Paged } from '@/lib/types';

export const metadata: Metadata = { title: 'Catégories' };

type SP = { cat?: string; q?: string; sort?: string; page?: string; condition?: string; min?: string; max?: string };

const href = (sp: SP, over: Partial<SP>) => {
  const merged: SP = { ...sp, ...over };
  if (!over.page) delete merged.page;
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
  const s = p.toString();
  return '/categorie' + (s ? `?${s}` : '');
};

export default async function Page({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? '1', 10) || 1);
  const condition = sp.condition === 'NEW' || sp.condition === 'USED' ? sp.condition : undefined;
  const min = sp.min && /^\d+$/.test(sp.min) ? sp.min : undefined;
  const max = sp.max && /^\d+$/.test(sp.max) ? sp.max : undefined;

  const qs = new URLSearchParams({ limit: '12', page: String(page) });
  if (sp.cat) qs.set('category', sp.cat);
  if (sp.q) qs.set('query', sp.q);
  if (sp.sort) qs.set('sort', sp.sort);
  if (condition) qs.set('condition', condition);
  if (min) qs.set('min', min);
  if (max) qs.set('max', max);

  const [tree, data] = await Promise.all([apiGet<CategoryNode[]>('/categories'), apiGet<Paged<Card>>(`/products?${qs}`)]);
  const cats = tree ?? [];
  const all = cats.flatMap((c) => [c, ...c.children]);
  const current = all.find((c) => c.slug === sp.cat);
  const title = sp.q ? `Résultats pour « ${sp.q} »` : (current?.name ?? 'Tous les produits');
  const total = data?.total ?? 0;
  const pages = data?.pages ?? 1;

  return (
    <div className="split" style={{ paddingBlock: 24 }}>
      <aside className="box side" aria-label="Catégories">
        <h2>Catégories</h2>
        <Link
          href={href(sp, { cat: undefined })}
          aria-current={!sp.cat ? 'true' : undefined}
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 8px', borderRadius: 8, fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}
        >
          <Icon name="grid" /> Toutes les annonces
        </Link>
        {cats.map((c) => (
          <div key={c.id}>
            <h3>
              <Link href={href(sp, { cat: c.slug })} aria-current={sp.cat === c.slug ? 'true' : undefined}>{c.name}</Link>
              <span className="side-count">{c.count}</span>
            </h3>
            {!!c.children.length && (
              <ul>
                {c.children.map((k) => (
                  <li key={k.id}>
                    <Link href={href(sp, { cat: k.slug })} aria-current={sp.cat === k.slug ? 'true' : undefined}>
                      <Icon name={(k.icon ?? 'tag') as IconName} />{k.name}
                      <span className="side-count">{k.count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </aside>
      <div>
        <div className="head">
          <div>
            <span className="eyebrow"><Icon name="grid" /> Catalogue</span>
            <h1 className="title">{title}</h1>
            <p className="result-line"><b>{total}</b> produit{total > 1 ? 's' : ''} disponible{total > 1 ? 's' : ''}</p>
          </div>
          <SortSelect value={sp.sort ?? 'pert'} />
        </div>

        <CatalogFilters condition={condition} min={min} max={max} q={sp.q} cat={sp.cat} catName={current?.name} />

        {data?.items.length ? (
          <div className="grid-3">{data.items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        ) : (
          <div className="empty-state">
            <span className="ico"><Icon name="search" /></span>
            <h3>Aucun produit trouvé</h3>
            <p>Essayez d&apos;élargir vos filtres ou de modifier votre recherche.</p>
            <Link className="btn outline sm" href="/categorie">Réinitialiser les filtres</Link>
          </div>
        )}
        {pages > 1 && (
          <nav className="pager" aria-label="Pagination">
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <Link key={n} href={href(sp, { page: n === 1 ? undefined : String(n) })} aria-current={n === page ? 'true' : undefined}>{n}</Link>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}
