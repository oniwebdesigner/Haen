import type { Metadata } from "next";
import Link from "next/link";
import { adminProducts } from "@/lib/repo";
import { Icon } from "@/lib/icons";
import { L, imgUrl } from "@/lib/format";
import { toggleProductAction } from "@/app/admin/actions";
import { Empty, Flash, PageHead, one, type SP } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Produktet" };

export default async function Products({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = one(sp.q).trim();
  const list = await adminProducts(q || undefined);
  return (
    <>
      <PageHead
        eyebrow={`${list.length} produkte`}
        title="Produktet"
        right={
          <Link href="/admin/produktet/i-ri" className="btn btn-dark">
            <Icon name="plus" size="sm" /> Shto produkt
          </Link>
        }
      />
      <Flash ok={one(sp.ok)} err={one(sp.err)} />
      <form className="mt-8 flex gap-2">
        <label className="relative flex-1">
          <Icon name="search" size="sm" className="absolute left-4 top-1/2 -translate-y-1/2 text-mute" />
          <input name="q" defaultValue={q} placeholder="Kërko sipas emrit ose markës" className="inp pl-11" />
        </label>
        <button className="h-[50px] flex-none rounded-2xl bg-ink px-5 text-[13px] font-bold text-paper">Kërko</button>
      </form>
      <div className="card mt-4 overflow-hidden">
        {list.length ? (
          <ul>
            {list.map((p, k) => (
              <li key={p.id} className={`flex items-center gap-3 px-4 py-3 md:gap-4 md:px-6 ${k ? "border-t border-ink/5" : ""} ${p.active ? "" : "opacity-55"}`}>
                <Link href={`/admin/produktet/${p.id}`} className="flex min-w-0 flex-1 items-center gap-3 md:gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imgUrl(p.images[0])} alt="" className="h-16 w-13 flex-none rounded-xl bg-bone object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-rose">{p.brand}</span>
                    <span className="block truncate font-display text-[17px] font-semibold">{p.name}</span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-soft">
                      <span className="font-bold text-ink">{L(p.price)}</span>
                      <span className="hidden sm:inline">{p.category}</span>
                      <span className={p.stock <= 0 ? "font-bold text-clay" : p.stock <= 3 ? "font-bold text-rose" : ""}>{p.stock <= 0 ? "Mbaroi" : `${p.stock} në stok`}</span>
                      {p.bestseller && <span className="rounded-full bg-blush px-2 py-0.5 text-[11px] font-bold text-clay">Më i shitur</span>}
                      {p.isNew && <span className="rounded-full bg-bone px-2 py-0.5 text-[11px] font-bold">I ri</span>}
                    </span>
                  </span>
                </Link>
                <form action={toggleProductAction} className="flex-none">
                  <input type="hidden" name="id" value={p.id} />
                  <button title={p.active ? "Fshihe nga dyqani" : "Shfaqe në dyqan"} className={`relative h-7 w-12 rounded-full transition ${p.active ? "bg-rose" : "bg-ink/20"}`}>
                    <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${p.active ? "left-6" : "left-1"}`} />
                  </button>
                </form>
                <Link href={`/admin/produktet/${p.id}`} className="hidden h-10 w-10 flex-none items-center justify-center rounded-full bg-bone sm:flex" aria-label="Ndrysho">
                  <Icon name="edit" size="sm" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Empty icon="grid" title={q ? "Asnjë rezultat." : "Ende pa produkte."} text={q ? "Provoni një fjalë tjetër." : "Shtoni produktin e parë me foto, çmim dhe përshkrim."} href={q ? undefined : "/admin/produktet/i-ri"} cta="Shto produkt" />
        )}
      </div>
    </>
  );
}
