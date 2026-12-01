import type { Metadata } from "next";
import Link from "next/link";
import { brands, catalog, categories } from "@/lib/data";
import { Icon } from "@/lib/icons";
import { SKIN_TYPES } from "@/lib/content";
import { filterProducts, parseShop, shopHref, toggle } from "@/lib/shop";
import { Words } from "@/components/site/Words";
import { ProductCard } from "@/components/site/ProductCard";
import { Open } from "@/components/site/Open";
import { Chip, FilterButton, FilterSheet, SortSelect } from "@/components/site/ShopControls";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Dyqani" };

const ALL = ["Asgjë këtu nuk është për të mbushur raftin.", "Çdo produkt është provuar, krahasuar dhe zgjedhur sepse funksionon. Nëse nuk do ta rekomandonim për lëkurën tonë, nuk e shesim."];

export default async function Shop({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = parseShop(await searchParams);
  const [all, cats, bs] = await Promise.all([catalog(), categories(), brands()]);
  const cat = cats.find((c) => c.slug === q.cat);
  const list = filterProducts(all, q);
  const nf = q.skins.length + q.brands.length;
  const [title, text] = cat ? [cat.introTitle || cat.name, cat.introText || ""] : ALL;
  const usedBrands = bs.filter((b) => b.count > 0);

  return (
    <>
      <section className="relative overflow-hidden bg-bone">
        <div className="blob right-[5%] top-[-30%] h-[360px] w-[360px] bg-peach/60" />
        <div className="relative mx-auto grid max-w-[1440px] grid-cols-1 items-end gap-6 px-5 pb-12 pt-12 md:grid-cols-12 md:px-12 md:pt-20">
          <div className="md:col-span-7">
            <p className="fadein flex items-center gap-2 text-[13px] font-medium text-soft">
              <Link href="/" className="hover:text-ink">Kreu</Link>
              <Icon name="arrow" size="sm" />
              <Link href="/dyqani" className="hover:text-ink">Dyqani</Link>
              {cat && (
                <>
                  <Icon name="arrow" size="sm" />
                  <span className="text-ink">{cat.name}</span>
                </>
              )}
            </p>
            <h1 key={title} className="mt-5 font-display text-[clamp(38px,6vw,78px)] leading-[1.02]">
              <Words text={title} />
            </h1>
          </div>
          <p className="fadein max-w-[440px] text-[16px] leading-[1.75] text-soft md:col-span-4 md:col-start-9" style={{ ["--d" as string]: ".5s" }}>
            {text}
          </p>
        </div>
      </section>

      <div className="glass sticky top-[72px] z-20 border-x-0 border-t-0 border-b-[rgba(42,28,25,.08)] md:top-[78px]">
        <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-5 py-3 md:px-12">
          <div className="noscrollbar flex flex-1 gap-2 overflow-x-auto [mask-image:linear-gradient(90deg,#000_85%,transparent)] lg:[mask-image:none]">
            {[{ slug: "", name: "Të gjitha" }, ...cats].map((c) => (
              <Link
                key={c.slug || "all"}
                href={shopHref(q, { cat: c.slug })}
                scroll={false}
                className={`flex h-10 flex-none items-center whitespace-nowrap rounded-full px-4 text-[14px] font-semibold transition ${c.slug === q.cat ? "bg-ink text-paper" : "text-soft hover:bg-bone"}`}
              >
                {c.name}
              </Link>
            ))}
          </div>
          <FilterButton count={nf} />
          <SortSelect q={q} />
        </div>
      </div>

      <section className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-5 py-10 md:px-12 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-[160px] space-y-8">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-mute">Lëkura juaj</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {SKIN_TYPES.map((s) => (
                  <Chip key={s} on={q.skins.includes(s)} href={shopHref(q, { skins: toggle(q.skins, s) })}>
                    {s}
                  </Chip>
                ))}
              </div>
            </div>
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-mute">Marka</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {usedBrands.map((b) => (
                  <Chip key={b.id} on={q.brands.includes(b.slug)} href={shopHref(q, { brands: toggle(q.brands, b.slug) })}>
                    {b.name}
                  </Chip>
                ))}
              </div>
            </div>
            <div className="rounded-[24px] bg-cocoa p-6 text-paper">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-paper/10 text-peach">
                <Icon name="chat" />
              </span>
              <p className="mt-4 font-display text-[22px] font-semibold leading-snug">Nuk jeni të sigurt cili ju shkon?</p>
              <p className="mt-2 text-[14px] leading-relaxed text-paper/70">Bëni kuizin dhe merrni rutinën tuaj në 30 sekonda.</p>
              <Open panel="quiz" className="btn btn-light mt-5 min-h-0 h-12 px-5">
                Fillo kuizin
              </Open>
            </div>
          </div>
        </aside>
        <div className="lg:col-span-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[14px] text-soft">
              <span className="font-bold text-ink">{list.length}</span> produkte
            </p>
            {nf > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {q.skins.map((s) => (
                  <Link key={s} href={shopHref(q, { skins: toggle(q.skins, s) })} scroll={false} className="flex h-9 items-center gap-1.5 rounded-full bg-blush px-3 text-[13px] font-semibold text-clay">
                    {s} <Icon name="x" size="sm" />
                  </Link>
                ))}
                {q.brands.map((b) => (
                  <Link key={b} href={shopHref(q, { brands: toggle(q.brands, b) })} scroll={false} className="flex h-9 items-center gap-1.5 rounded-full bg-blush px-3 text-[13px] font-semibold text-clay">
                    {usedBrands.find((x) => x.slug === b)?.name ?? b} <Icon name="x" size="sm" />
                  </Link>
                ))}
                <Link href={shopHref(q, { skins: [], brands: [] })} scroll={false} className="text-[13px] font-semibold">
                  <span className="uline">Hiqi të gjitha</span>
                </Link>
              </div>
            )}
          </div>
          {list.length ? (
            <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-14">
              {list.map((p, i) => (
                <ProductCard key={p.id} p={p} i={i} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center py-24 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-blush text-rose">
                <Icon name="search" />
              </span>
              <p className="mt-6 font-display text-[28px] font-semibold">Asnjë produkt me këto filtra.</p>
              <p className="mt-2 text-[15px] text-soft">Provoni të hiqni një markë ose tip lëkure.</p>
              <Link href="/dyqani" className="btn btn-dark mt-6">
                Hiq filtrat
              </Link>
            </div>
          )}
        </div>
      </section>
      <FilterSheet q={q} />
    </>
  );
}
