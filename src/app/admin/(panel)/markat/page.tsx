import type { Metadata } from "next";
import { getBrands, getCategories } from "@/lib/repo";
import { Icon } from "@/lib/icons";
import { deleteBrandAction, deleteCategoryAction, saveBrandAction, saveCategoryAction } from "@/app/admin/actions";
import { Flash, PageHead, one, type SP } from "@/components/admin/ui";
import { ConfirmButton, Submit } from "@/components/admin/Client";

export const metadata: Metadata = { title: "Markat dhe kategoritë" };

export default async function Taxonomy({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const [brands, cats] = await Promise.all([getBrands(), getCategories()]);
  return (
    <>
      <PageHead eyebrow="Organizimi i dyqanit" title="Markat dhe kategoritë" />
      <Flash ok={one(sp.ok)} err={one(sp.err)} />
      <div className="mt-8 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="card p-5 md:p-7">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blush text-rose">
              <Icon name="tag" size="sm" />
            </span>
            <div>
              <p className="font-display text-[24px] font-semibold leading-none">Markat</p>
              <p className="mt-1 text-[13px] text-soft">Shfaqen te shiriti i markave dhe te filtrat</p>
            </div>
          </div>
          <form action={saveBrandAction} className="mt-6 flex gap-2 rounded-[20px] bg-bone p-2">
            <input name="name" required placeholder="Emri i markës së re" className="inp min-w-0 flex-1 border-transparent" />
            <input name="sortOrder" type="hidden" value={brands.length} />
            <Submit className="flex h-[50px] flex-none items-center gap-2 rounded-2xl bg-ink px-4 text-[13px] font-bold text-paper">
              <Icon name="plus" size="sm" /> Shto
            </Submit>
          </form>
          <ul className="mt-4 space-y-2">
            {brands.map((b) => (
              <li key={b.id} className="rounded-[18px] border border-ink/8 p-2">
                <div className="flex items-center gap-2">
                  <form action={saveBrandAction} className="flex min-w-0 flex-1 items-center gap-2">
                    <input type="hidden" name="id" value={b.id} />
                    <input name="sortOrder" type="number" defaultValue={b.sortOrder} title="Renditja" className="inp w-16 flex-none px-2 text-center" />
                    <input name="name" defaultValue={b.name} required className="inp min-w-0 flex-1" />
                    <button title="Ruaj" className="flex h-[50px] w-11 flex-none items-center justify-center rounded-2xl bg-bone hover:bg-blush">
                      <Icon name="check" size="sm" />
                    </button>
                  </form>
                  <form action={deleteBrandAction}>
                    <input type="hidden" name="id" value={b.id} />
                    <ConfirmButton msg={`Ta fshijmë markën ${b.name}?`} className="flex h-[50px] w-11 items-center justify-center rounded-2xl text-clay hover:bg-blush">
                      <Icon name="trash" size="sm" />
                    </ConfirmButton>
                  </form>
                </div>
                <p className="px-2 pt-1.5 text-[12px] text-mute">{b.count} produkte</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-5 md:p-7">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blush text-rose">
              <Icon name="grid" size="sm" />
            </span>
            <div>
              <p className="font-display text-[24px] font-semibold leading-none">Kategoritë</p>
              <p className="mt-1 text-[13px] text-soft">Titulli dhe teksti shfaqen në krye të dyqanit</p>
            </div>
          </div>
          <details className="group mt-6 rounded-[20px] bg-bone p-4">
            <summary className="flex cursor-pointer list-none items-center gap-2 text-[14px] font-bold">
              <Icon name="plus" size="sm" className="text-rose" /> Kategori e re
            </summary>
            <form action={saveCategoryAction} className="mt-4 space-y-3">
              <input name="name" required placeholder="Emri, p.sh. Kremra" className="inp" />
              <input name="introTitle" placeholder="Titulli në dyqan (opsional)" className="inp" />
              <textarea name="introText" placeholder="Teksti hyrës (opsional)" className="inp !min-h-[80px]" />
              <input name="sortOrder" type="hidden" value={cats.length} />
              <Submit>Shto kategorinë</Submit>
            </form>
          </details>
          <ul className="mt-4 space-y-2">
            {cats.map((c) => (
              <li key={c.id}>
                <details className="group rounded-[18px] border border-ink/8">
                  <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3.5">
                    <span className="flex-1">
                      <span className="block text-[15px] font-bold">{c.name}</span>
                      <span className="block text-[12px] text-mute">
                        {c.count} produkte · /dyqani?kategoria={c.slug}
                      </span>
                    </span>
                    <Icon name="chev" size="sm" className="text-mute transition group-open:rotate-180" />
                  </summary>
                  <div className="border-t border-ink/5 p-4">
                    <form action={saveCategoryAction} className="space-y-3">
                      <input type="hidden" name="id" value={c.id} />
                      <div className="grid grid-cols-[1fr_80px] gap-2">
                        <div>
                          <label className="lbl">Emri</label>
                          <input name="name" defaultValue={c.name} required className="inp" />
                        </div>
                        <div>
                          <label className="lbl">Renditja</label>
                          <input name="sortOrder" type="number" defaultValue={c.sortOrder} className="inp" />
                        </div>
                      </div>
                      <div>
                        <label className="lbl">Titulli në dyqan</label>
                        <input name="introTitle" defaultValue={c.introTitle ?? ""} className="inp" />
                      </div>
                      <div>
                        <label className="lbl">Teksti hyrës</label>
                        <textarea name="introText" defaultValue={c.introText ?? ""} className="inp !min-h-[80px]" />
                      </div>
                      <Submit className="btn btn-dark min-h-0 h-11 px-6">Ruaj</Submit>
                    </form>
                    <form action={deleteCategoryAction} className="mt-2">
                      <input type="hidden" name="id" value={c.id} />
                      <ConfirmButton msg={`Ta fshijmë kategorinë ${c.name}?`} className="flex h-10 items-center gap-2 rounded-full px-3 text-[13px] font-bold text-clay hover:bg-blush">
                        <Icon name="trash" size="sm" /> Fshi kategorinë
                      </ConfirmButton>
                    </form>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
