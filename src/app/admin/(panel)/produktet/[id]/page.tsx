import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { adminProduct, getBrands, getCategories } from "@/lib/repo";
import { Icon } from "@/lib/icons";
import { imgUrl } from "@/lib/format";
import { SKIN_TYPES } from "@/lib/content";
import { deleteImageAction, deleteProductAction, mainImageAction, saveProductAction } from "@/app/admin/actions";
import { Flash, one, type SP } from "@/components/admin/ui";
import { ConfirmButton, ImagePicker } from "@/components/admin/Client";

export const metadata: Metadata = { title: "Produkti" };

function Toggle({ name, label, hint, on }: { name: string; label: string; hint: string; on: boolean }) {
  return (
    <label className="flex cursor-pointer items-center gap-4 rounded-2xl border border-ink/10 bg-white px-4 py-3.5 has-[:checked]:border-rose has-[:checked]:bg-blush/50">
      <input type="checkbox" form="pform" name={name} defaultChecked={on} className="peer sr-only" />
      <span className="relative h-6 w-10 flex-none rounded-full bg-ink/20 transition peer-checked:bg-rose after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-all peer-checked:after:left-5" />
      <span>
        <span className="block text-[14px] font-bold">{label}</span>
        <span className="block text-[12px] text-soft">{hint}</span>
      </span>
    </label>
  );
}

export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: SP }) {
  const { id } = await params;
  const sp = await searchParams;
  const isNew = id === "i-ri";
  const [p, brands, cats] = await Promise.all([isNew ? null : adminProduct(parseInt(id) || 0), getBrands(), getCategories()]);
  if (!isNew && !p) notFound();
  const F = "pform";
  const txt = (k: keyof NonNullable<typeof p>, d = "") => (p ? String(p[k] ?? d) : d);

  return (
    <>
      <Link href="/admin/produktet" className="inline-flex items-center gap-2 text-[13px] font-semibold text-soft hover:text-ink">
        <Icon name="larrow" size="sm" /> Të gjitha produktet
      </Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-rose">{isNew ? "Produkt i ri" : p!.brand}</p>
          <h1 className="mt-2 font-display text-[clamp(30px,4vw,44px)] font-semibold leading-tight">{isNew ? "Shtoni një produkt" : p!.name}</h1>
        </div>
        {!isNew && (
          <Link href={`/produkt/${p!.slug}`} target="_blank" className="flex h-11 items-center gap-2 rounded-full border border-ink/15 px-4 text-[13px] font-bold">
            <Icon name="ext" size="sm" /> Shiko në dyqan
          </Link>
        )}
      </div>
      <Flash ok={one(sp.ok)} err={one(sp.err)} />
      {!brands.length || !cats.length ? (
        <p className="mt-6 rounded-2xl bg-blush px-5 py-4 text-[14px]">
          Fillimisht shtoni të paktën një markë dhe një kategori te{" "}
          <Link href="/admin/markat" className="font-bold underline">
            Markat dhe kategoritë
          </Link>
          .
        </p>
      ) : null}

      <div className="mt-8 grid grid-cols-1 gap-4 xl:grid-cols-12">
        <form id={F} action={saveProductAction} className="space-y-4 xl:col-span-8">
          {p && <input type="hidden" name="id" value={p.id} />}
          <section className="card space-y-5 p-5 md:p-7">
            <p className="font-display text-[22px] font-semibold">Bazat</p>
            <div>
              <label className="lbl">Emri i produktit</label>
              <input name="name" required defaultValue={txt("name")} placeholder="Advanced Snail 96 Mucin Essence" className="inp" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="lbl">Marka</label>
                <select name="brandId" required defaultValue={p?.brandId ?? ""} className="inp">
                  <option value="" disabled>
                    Zgjidhni markën
                  </option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="lbl">Kategoria</label>
                <select name="categoryId" required defaultValue={p?.categoryId ?? ""} className="inp">
                  <option value="" disabled>
                    Zgjidhni kategorinë
                  </option>
                  {cats.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="lbl">Fjalia që e shet (shfaqet nën emër)</label>
              <input name="tagline" defaultValue={txt("tagline")} placeholder="Lëkura që duket e pushuar edhe pas një nate të shkurtër." className="inp" />
            </div>
          </section>

          <section className="card space-y-5 p-5 md:p-7">
            <p className="font-display text-[22px] font-semibold">Çmimi dhe stoku</p>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <div>
                <label className="lbl">Çmimi (L)</label>
                <input name="price" type="number" min={1} required defaultValue={p?.price ?? ""} className="inp" />
              </div>
              <div>
                <label className="lbl">Çmimi i vjetër</label>
                <input name="oldPrice" type="number" min={0} defaultValue={p?.oldPrice ?? ""} placeholder="Bosh nëse s’ka ulje" className="inp" />
              </div>
              <div>
                <label className="lbl">Stoku (copë)</label>
                <input name="stock" type="number" min={0} defaultValue={p?.stock ?? 10} className="inp" />
              </div>
              <div>
                <label className="lbl">Sasia</label>
                <input name="size" defaultValue={txt("size")} placeholder="100 ml" className="inp" />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="lbl">Etiketa në kartë (opsionale)</label>
                <input name="badge" defaultValue={txt("badge")} placeholder="Ikona e Seulit" className="inp" />
              </div>
              <div>
                <label className="lbl">Renditja (më i vogli del i pari)</label>
                <input name="sortOrder" type="number" defaultValue={p?.sortOrder ?? 0} className="inp" />
              </div>
            </div>
          </section>

          <section className="card space-y-5 p-5 md:p-7">
            <p className="font-display text-[22px] font-semibold">Përshkrimi</p>
            <div>
              <label className="lbl">Pse do ta doni (një përfitim për rresht)</label>
              <textarea name="benefits" defaultValue={p?.benefits.join("\n") ?? ""} placeholder={"Qetëson skuqjet brenda pak ditësh\nI jep lëkurës shkëlqim pa e rënduar"} className="inp" />
            </div>
            <div>
              <label className="lbl">Si përdoret</label>
              <textarea name="howTo" defaultValue={txt("howTo")} className="inp" />
            </div>
            <div>
              <label className="lbl">Përbërësit kryesorë</label>
              <textarea name="ingredients" defaultValue={txt("ingredients")} className="inp" />
            </div>
            <div>
              <label className="lbl">Për lëkurë</label>
              <div className="flex flex-wrap gap-2">
                {SKIN_TYPES.map((s) => (
                  <label key={s} className="cursor-pointer">
                    <input type="checkbox" name="skinTypes" value={s} defaultChecked={p?.skin.includes(s)} className="peer sr-only" />
                    <span className="flex h-10 items-center rounded-full border border-ink/15 bg-white px-4 text-[14px] font-medium transition peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper">{s}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="lbl">Adresa në web (opsionale)</label>
              <input name="slug" defaultValue={txt("slug")} placeholder="krijohet vetë nga emri" className="inp" />
            </div>
          </section>
        </form>

        <div className="space-y-4 xl:col-span-4">
          <section className="card space-y-3 p-5 md:p-6">
            <p className="font-display text-[22px] font-semibold">Shfaqja</p>
            <Toggle name="active" label="Në dyqan" hint="Klientët e shohin dhe e blejnë" on={p?.active ?? true} />
            <Toggle name="bestseller" label="Më i shitur" hint="Del te kreu dhe në krye të listës" on={p?.bestseller ?? false} />
            <Toggle name="isNew" label="I ri" hint="Del te skeda Të rejat" on={p?.isNew ?? true} />
          </section>
          <section className="card p-5 md:p-6">
            <p className="font-display text-[22px] font-semibold">Fotot</p>
            <p className="mb-4 text-[13px] text-soft">E para është fotoja kryesore. Përmasa më e mirë 4:5.</p>
            {p && p.images.length > 0 && (
              <div className="mb-4 grid grid-cols-3 gap-2">
                {p.images.map((imgId, k) => (
                  <div key={imgId} className="group relative overflow-hidden rounded-xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imgUrl(imgId)} alt="" className="aspect-[4/5] w-full object-cover" />
                    {k === 0 && <span className="absolute left-1.5 top-1.5 rounded-full bg-rose px-2 py-0.5 text-[10px] font-bold text-white">Kryesore</span>}
                    <div className="absolute inset-x-1.5 bottom-1.5 flex gap-1">
                      {k > 0 && (
                        <form action={mainImageAction} className="flex-1">
                          <input type="hidden" name="id" value={p.id} />
                          <input type="hidden" name="imageId" value={imgId} />
                          <button title="Bëje kryesore" className="flex h-8 w-full items-center justify-center rounded-lg bg-white/90 text-ink">
                            <Icon name="crown" size="sm" />
                          </button>
                        </form>
                      )}
                      <form action={deleteImageAction} className="flex-1">
                        <input type="hidden" name="id" value={p.id} />
                        <input type="hidden" name="imageId" value={imgId} />
                        <ConfirmButton msg="Ta heqim këtë foto?" className="flex h-8 w-full items-center justify-center rounded-lg bg-white/90 text-clay">
                          <Icon name="trash" size="sm" />
                        </ConfirmButton>
                      </form>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <ImagePicker form={F} />
          </section>
          <div className="card sticky bottom-4 z-10 space-y-3 p-4">
            <button form={F} className="btn btn-dark w-full">
              <Icon name="check" size="sm" /> {isNew ? "Shto produktin" : "Ruaj ndryshimet"}
            </button>
            {p && (
              <form action={deleteProductAction}>
                <input type="hidden" name="id" value={p.id} />
                <ConfirmButton msg={`Ta fshijmë "${p.name}"? Porositë e vjetra mbeten.`} className="flex h-11 w-full items-center justify-center gap-2 rounded-full text-[13px] font-bold text-clay hover:bg-blush">
                  <Icon name="trash" size="sm" /> Fshi produktin
                </ConfirmButton>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
