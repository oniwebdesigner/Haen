"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/lib/icons";
import { SKIN_TYPES, SORTS } from "@/lib/content";
import { filterProducts, shopHref, toggle, type ShopQuery } from "@/lib/shop";
import { useStore } from "./Store";

export function Chip({ on, children, href, onClick }: { on: boolean; children: React.ReactNode; href?: string; onClick?: () => void }) {
  const cls = `flex h-10 flex-none items-center gap-2 rounded-full border px-4 text-[14px] font-medium transition ${on ? "border-ink bg-ink text-paper" : "border-ink/15 hover:border-ink/50"}`;
  const inner = (
    <>
      {on && <Icon name="check" size="xs" />}
      {children}
    </>
  );
  return href ? (
    <Link href={href} scroll={false} className={cls}>
      {inner}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}

export function SortSelect({ q }: { q: ShopQuery }) {
  const router = useRouter();
  return (
    <label className="hidden h-10 flex-none items-center gap-2 whitespace-nowrap rounded-full border line px-4 text-[13px] text-soft lg:flex">
      <Icon name="filter" size="sm" />
      <select value={q.sort} onChange={(e) => router.push(shopHref(q, { sort: +e.target.value }), { scroll: false })} className="appearance-none bg-transparent pr-1 text-[13px] font-semibold text-ink outline-none">
        {SORTS.map((s, i) => (
          <option key={s} value={i}>
            {s}
          </option>
        ))}
      </select>
      <Icon name="chev" size="sm" />
    </label>
  );
}

export function FilterButton({ count }: { count: number }) {
  const { open } = useStore();
  return (
    <button onClick={() => open("filters")} className="flex h-10 flex-none items-center gap-2 rounded-full bg-ink px-4 text-[13px] font-semibold text-paper lg:hidden">
      <Icon name="filter" size="sm" /> Filtrat
      {count > 0 && <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose px-1 text-[11px]">{count}</span>}
    </button>
  );
}

/** Paneli i filtrave që hapet nga poshtë në telefon. */
export function FilterSheet({ q }: { q: ShopQuery }) {
  const { panel, close, brands, catalog } = useStore();
  const router = useRouter();
  const shown = panel === "filters";
  const go = (patch: Partial<ShopQuery>) => router.replace(shopHref(q, patch), { scroll: false });
  const n = filterProducts(catalog, q).length;
  const used = brands.filter((b) => b.count > 0);
  return (
    <div
      data-lenis-prevent
      className="drawer fixed inset-x-0 bottom-0 z-50 flex max-h-[88svh] flex-col rounded-t-[28px] bg-paper lg:hidden"
      style={{ transform: shown ? "translateY(0)" : "translateY(100%)" }}
      aria-hidden={!shown}
    >
      <div className="flex justify-center pt-3">
        <span className="h-1.5 w-12 rounded-full bg-ink/15" />
      </div>
      <div className="flex items-center justify-between px-6 pb-3 pt-4">
        <p className="flex items-center gap-2.5 font-display text-[24px] font-semibold">
          <Icon name="filter" /> Filtrat
        </p>
        <button onClick={close} className="flex h-11 w-11 items-center justify-center rounded-full bg-bone" aria-label="Mbyll">
          <Icon name="x" size="sm" />
        </button>
      </div>
      <div className="flex-1 space-y-7 overflow-y-auto px-6 pb-6">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-mute">Rendit sipas</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {SORTS.map((s, i) => (
              <Chip key={s} on={q.sort === i} onClick={() => go({ sort: i })}>
                {s}
              </Chip>
            ))}
          </div>
        </div>
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-mute">Lëkura juaj</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {SKIN_TYPES.map((s) => (
              <Chip key={s} on={q.skins.includes(s)} onClick={() => go({ skins: toggle(q.skins, s) })}>
                {s}
              </Chip>
            ))}
          </div>
        </div>
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-mute">Marka</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {used.map((b) => (
              <Chip key={b.id} on={q.brands.includes(b.slug)} onClick={() => go({ brands: toggle(q.brands, b.slug) })}>
                {b.name}
              </Chip>
            ))}
          </div>
        </div>
      </div>
      <div className="flex gap-3 border-t line px-6 py-4" style={{ paddingBottom: "max(16px, env(safe-area-inset-bottom))" }}>
        <button onClick={() => go({ skins: [], brands: [], sort: 0 })} className="h-[52px] flex-none rounded-full border border-ink/20 px-6 text-[13px] font-bold">
          Pastro
        </button>
        <button onClick={close} className="btn btn-dark flex-1">
          Shfaq {n} produkte
        </button>
      </div>
    </div>
  );
}
