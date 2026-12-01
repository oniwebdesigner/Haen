"use client";

import Link from "next/link";
import { Icon } from "@/lib/icons";
import { L, imgUrl } from "@/lib/format";
import { useStore } from "./Store";
import { LineItem, ShipBar } from "./Overlays";
import { Words } from "./Words";

export function GiftToggle() {
  const { gift, setGift } = useStore();
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-[16px] bg-bone px-4 py-3">
      <input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} className="sr-only" />
      <span className={`flex h-5 w-5 flex-none items-center justify-center rounded-md border ${gift ? "border-rose bg-rose text-white" : "border-ink/30"}`}>{gift && <Icon name="check" size="xs" />}</span>
      <Icon name="gift" size="sm" className="text-rose" />
      <span className="flex-1 text-[14px] font-medium">Paketim dhuratë</span>
      <span className="text-[13px] font-bold text-rose">Falas</span>
    </label>
  );
}

export function CartPage() {
  const { cart, totals, catalog, add, open } = useStore();
  const extras = catalog.filter((p) => p.stock > 0 && !cart.some((l) => l.id === p.id)).sort((a, b) => a.price - b.price).slice(0, 3);
  const row = (l: string, v: string, c = "") => (
    <div className="flex justify-between py-2 text-[15px]">
      <span className="text-soft">{l}</span>
      <span className={c}>{v}</span>
    </div>
  );
  return (
    <section className="mx-auto max-w-[1440px] px-5 pb-24 pt-12 md:px-12 md:pt-16">
      <h1 className="font-display text-[clamp(40px,6vw,76px)] leading-none">
        <Words text="Shporta juaj" />
      </h1>
      {!cart.length ? (
        <div className="flex flex-col items-start py-16">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-blush text-rose">
            <Icon name="bag" size="lg" />
          </span>
          <p className="mt-6 font-display text-[30px] font-semibold">Shporta është ende bosh.</p>
          <p className="mt-2 max-w-[420px] text-[16px] text-soft">Nuk dini nga t’ia nisni? Bëni kuizin dhe merrni rutinën tuaj.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/dyqani" className="btn btn-dark">
              Shiko produktet <Icon name="arrow" size="sm" />
            </Link>
            <button onClick={() => open("quiz")} className="btn btn-out">
              Kuizi i lëkurës
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ShipBar />
            <ul className="mt-2">
              {cart.map((l) => (
                <LineItem key={l.id} id={l.id} qty={l.qty} />
              ))}
            </ul>
            {extras.length > 0 && (
              <div className="mt-12">
                <p className="font-display text-[26px] font-semibold">Para se të vazhdoni</p>
                <p className="mt-1 text-[15px] text-soft">Gjëra të vogla që klientët tanë i shtojnë shpesh.</p>
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {extras.map((p) => (
                    <div key={p.id} className="lift flex gap-3 rounded-[18px] border line bg-paper p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imgUrl(p.images[0])} alt={p.name} className="h-20 w-16 flex-none rounded-xl object-cover" />
                      <div className="flex min-w-0 flex-col justify-between">
                        <p className="text-[13px] font-medium leading-snug">
                          {p.brand} {p.name}
                        </p>
                        <button onClick={() => add(p.id, 1, `${p.name} u shtua`)} className="flex items-center gap-1.5 self-start text-[13px] font-bold text-rose">
                          <Icon name="plus" size="sm" /> {L(p.price)}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <aside className="lg:col-span-4 lg:col-start-9">
            <div className="lg:sticky lg:top-28">
              <div className="rounded-[28px] bg-bone p-7">
                {row("Nëntotali", L(totals.sub))}
                {row("Dërgesa", totals.ship ? L(totals.ship) : "Falas")}
                {totals.sav > 0 && row("Kurseni nga uljet", "−" + L(totals.sav), "font-bold text-rose")}
                {row("Mostër dhuratë", "E përfshirë")}
                <div className="mt-3">
                  <GiftToggle />
                </div>
                <div className="mt-5 flex items-baseline justify-between border-t line pt-5">
                  <span className="text-[16px] font-bold">Totali</span>
                  <span className="font-display text-[36px] font-semibold">{L(totals.sub + totals.ship)}</span>
                </div>
                <Link href="/pagesa" className="btn btn-dark mt-6 w-full">
                  Vazhdo me porosinë <Icon name="arrow" size="sm" />
                </Link>
                <p className="mt-4 flex items-center justify-center gap-2 text-[14px] text-soft">
                  <Icon name="cash" size="sm" /> Nuk paguani asgjë tani
                </p>
              </div>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}
