import type { Metadata } from 'next';
import { PublishForm } from '@/components/forms/publish-form';
import { apiGet, requireUser } from '@/lib/server';
import type { CategoryNode } from '@/lib/types';

export const metadata: Metadata = { title: 'Publier une annonce' };

export default async function Page() {
  await requireUser('/publier');
  const tree = (await apiGet<CategoryNode[]>('/categories')) ?? [];
  // Une annonce se range dans une catégorie « feuille » : sous-catégorie, ou catégorie sans enfants.
  const options = tree.flatMap((c) => (c.children.length ? c.children.map((k) => ({ id: k.id, label: `${c.name} › ${k.name}` })) : [{ id: c.id, label: c.name }]));
  return (
    <div style={{ paddingBlock: 24 }}>
      <h1 className="title" style={{ marginBottom: 14 }}>Publier une annonce</h1>
      <PublishForm categories={options} />
    </div>
  );
}
