'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '../ui';
import { useApp } from '@/stores/app-provider';
import { call } from '@/lib/client';
import { fmt } from '@/lib/format';

const STEPS = ['Informations', 'Photos', 'Prix & Livraison', 'Vérification'];
const MAX_PHOTOS = 8;
const MAX_MB = 5;

export function PublishForm({ categories }: { categories: { id: string; label: string }[] }) {
  const router = useRouter();
  const { toast } = useApp();
  const [step, setStep] = useState(0);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ title: '', categoryId: '', description: '', price: '', condition: 'NEW', delivery: "Livraison partout en Côte d'Ivoire", stock: '1' });
  const [files, setFiles] = useState<File[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const previews = useMemo(() => files.map((x) => URL.createObjectURL(x)), [files]);
  useEffect(() => () => previews.forEach(URL.revokeObjectURL), [previews]);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const catLabel = categories.find((c) => c.id === f.categoryId)?.label ?? '';

  function validate(s: number) {
    const e: Record<string, string> = {};
    if (s === 0) {
      if (f.title.trim().length < 3) e.title = 'Saisissez le titre du produit (3 caractères minimum).';
      if (!f.categoryId) e.categoryId = 'Choisissez une catégorie.';
      if (f.description.trim().length < 10) e.description = 'Décrivez votre produit en quelques mots de plus.';
    }
    if (s === 2) {
      if (!f.price || Number(f.price) <= 0) e.price = 'Indiquez un prix supérieur à 0.';
      if (!(Number(f.stock) >= 1)) e.stock = 'Au moins 1 exemplaire.';
    }
    setErrs(e);
    return !Object.keys(e).length;
  }

  function addFiles(list: FileList | null) {
    if (!list) return;
    const ok: File[] = [];
    for (const x of Array.from(list)) {
      if (!/^image\/(jpeg|png|webp)$/.test(x.type)) { toast(`« ${x.name} » : formats acceptés JPEG, PNG, WebP.`); continue; }
      if (x.size > MAX_MB * 1024 * 1024) { toast(`« ${x.name} » dépasse ${MAX_MB} Mo.`); continue; }
      ok.push(x);
    }
    setFiles([...files, ...ok].slice(0, MAX_PHOTOS));
    if (fileRef.current) fileRef.current.value = '';
  }

  async function publish() {
    setBusy(true);
    try {
      const { id } = await call<{ id: string }>('/products', {
        body: { title: f.title.trim(), description: f.description.trim(), price: Number(f.price), categoryId: f.categoryId, condition: f.condition, delivery: f.delivery, stock: Number(f.stock) },
      });
      if (files.length) {
        const form = new FormData();
        files.forEach((x) => form.append('images', x));
        try { await call(`/products/${id}/images`, { form }); } catch (e) { toast(`Annonce créée, mais photos non envoyées : ${(e as Error).message}`); }
      }
      toast('Annonce publiée');
      router.push(`/produit/${id}`);
      router.refresh();
    } catch (e) {
      toast((e as Error).message);
      setBusy(false);
    }
  }

  const next = () => { if (!validate(step)) return; if (step === 3) void publish(); else setStep(step + 1); };
  const bad = (k: string) => (errs[k] ? { 'aria-invalid': true as const } : {});

  return (
    <div className="pub">
      <ol className="box vsteps" style={{ listStyle: 'none', margin: 0 }} aria-label="Étapes">
        {STEPS.map((s, i) => (
          <li key={s} className={i < step ? 'done' : i === step ? 'cur' : ''}><span className="n">{i < step ? <Icon name="check" /> : i + 1}</span>{s}</li>
        ))}
      </ol>
      <form className="box pad form" onSubmit={(e) => { e.preventDefault(); next(); }} noValidate>
        {step === 0 && (
          <>
            <h2>Informations sur le produit</h2>
            <div className="field"><label htmlFor="t">Titre du produit *</label><input id="t" value={f.title} onChange={set('title')} placeholder="Ex. : iPhone 14 128 Go" maxLength={120} {...bad('title')} />{errs.title && <span className="err">{errs.title}</span>}</div>
            <div className="field"><label htmlFor="c">Catégorie *</label>
              <select id="c" value={f.categoryId} onChange={set('categoryId')} {...bad('categoryId')}>
                <option value="">Sélectionner une catégorie</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>{errs.categoryId && <span className="err">{errs.categoryId}</span>}</div>
            <div className="field"><label htmlFor="d">Description *</label><textarea id="d" value={f.description} onChange={set('description')} placeholder="Décrivez votre produit en détail..." maxLength={5000} {...bad('description')} />{errs.description && <span className="err">{errs.description}</span>}</div>
          </>
        )}
        {step === 1 && (
          <>
            <h2>Photos du produit</h2>
            <input ref={fileRef} id="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => addFiles(e.target.files)} />
            <div className="photos">
              {previews.map((src, i) => (
                <div className="ph sq" key={src}>
                  <img src={src} alt={`Photo ${i + 1}`} />
                  <button type="button" className="fav" style={{ zIndex: 3 }} aria-label={`Retirer la photo ${i + 1}`} onClick={() => setFiles(files.filter((_, j) => j !== i))}><Icon name="trash" /></button>
                  {i === 0 && <small style={{ zIndex: 2, background: 'var(--surface)', padding: '1px 8px', borderRadius: 6 }}>Photo principale</small>}
                </div>
              ))}
              {files.length < MAX_PHOTOS && (
                <button type="button" className="ph sq" style={{ cursor: 'pointer' }} onClick={() => fileRef.current?.click()} aria-label="Ajouter des photos">
                  <Icon name="plus" /><small>{files.length ? 'Ajouter' : 'Photo principale'}</small>
                </button>
              )}
            </div>
            <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 16 }}>{files.length}/{MAX_PHOTOS} photos · JPEG, PNG ou WebP · {MAX_MB} Mo maximum chacune.</p>
          </>
        )}
        {step === 2 && (
          <>
            <h2>Prix &amp; Livraison</h2>
            <div className="field"><label htmlFor="p">Prix (FCFA) *</label><input id="p" type="number" min={1} inputMode="numeric" value={f.price} onChange={set('price')} placeholder="Ex. : 350000" {...bad('price')} />{errs.price && <span className="err">{errs.price}</span>}</div>
            <div className="field"><label htmlFor="s">Quantité disponible</label><input id="s" type="number" min={1} max={9999} value={f.stock} onChange={set('stock')} {...bad('stock')} />{errs.stock && <span className="err">{errs.stock}</span>}</div>
            <div className="field"><label htmlFor="e">État</label><select id="e" value={f.condition} onChange={set('condition')}><option value="NEW">Neuf</option><option value="USED">Occasion</option></select></div>
            <div className="field"><label htmlFor="l">Livraison</label><select id="l" value={f.delivery} onChange={set('delivery')}><option>Livraison partout en Côte d&apos;Ivoire</option><option>Remise en main propre</option></select></div>
          </>
        )}
        {step === 3 && (
          <>
            <h2>Vérification</h2>
            <div className="recapv">
              {[['Titre', f.title], ['Catégorie', catLabel], ['Prix', fmt(Number(f.price) || 0)], ['Quantité', f.stock], ['État', f.condition === 'NEW' ? 'Neuf' : 'Occasion'], ['Livraison', f.delivery], ['Photos', String(files.length)]].map(([k, v]) => (
                <div key={k}><span>{k}</span><span>{v}</span></div>
              ))}
            </div>
          </>
        )}
        <div className="actions">
          <button type="button" className="btn outline" onClick={() => (step ? setStep(step - 1) : router.push('/annonces'))}>{step ? 'Retour' : 'Annuler'}</button>
          <button className="btn primary" disabled={busy}>{step === 3 ? (busy ? 'Publication…' : 'Publier l’annonce') : <>Suivant <Icon name="arrow" /></>}</button>
        </div>
      </form>
    </div>
  );
}
