"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "@/lib/icons";
import { L, imgUrl, off } from "@/lib/format";
import { EXPECT, FEEL } from "@/lib/content";
import type { Product } from "@/lib/types";
import { useStore } from "./Store";
import { Words } from "./Words";

type Flip = { src: string; r: DOMRect };

export function ProductView({ p }: { p: Product }) {
  const { add, gift, setGift, wish, toggleWish } = useStore();
  const gallery = [...p.images.map((id) => imgUrl(id)), "/img/texture.jpg", "/img/ritual.jpg"].slice(0, Math.max(3, p.images.length));
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [open, setOpen] = useState("Si përdoret");
  const [bar, setBar] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLImageElement>(null);
  const buy = useRef<HTMLDivElement>(null);
  const out = p.stock <= 0;
  const w = wish.includes(p.id);

  // fotoja e kartës zmadhohet deri te fotoja kryesore
  useLayoutEffect(() => {
    const win = window as unknown as { __flip?: Flip };
    const f = win.__flip;
    win.__flip = undefined;
    const el = wrap.current;
    if (!f || !el || !main.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.classList.remove("reveal");
    const to = el.getBoundingClientRect();
    const c = document.createElement("img");
    c.src = f.src;
    Object.assign(c.style, { position: "fixed", zIndex: "60", objectFit: "cover", borderRadius: "22px", left: f.r.left + "px", top: f.r.top + "px", width: f.r.width + "px", height: f.r.height + "px", pointerEvents: "none" });
    document.body.appendChild(c);
    main.current.style.opacity = "0";
    const a = c.animate(
      [
        { left: f.r.left + "px", top: f.r.top + "px", width: f.r.width + "px", height: f.r.height + "px" },
        { left: to.left + "px", top: to.top + "px", width: to.width + "px", height: to.height + "px" },
      ],
      { duration: 1000, easing: "cubic-bezier(.7,0,.15,1)", fill: "forwards" },
    );
    a.onfinish = () => {
      if (main.current) main.current.style.opacity = "1";
      c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: "forwards" }).onfinish = () => c.remove();
    };
  }, []);

  useEffect(() => {
    const on = () => setBar(!!buy.current && buy.current.getBoundingClientRect().bottom < 0);
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    try {
      const seen: number[] = JSON.parse(localStorage.getItem("haen-seen") || "[]");
      localStorage.setItem("haen-seen", JSON.stringify([p.id, ...seen.filter((x) => x !== p.id)].slice(0, 8)));
    } catch {}
  }, [p.id]);

  const secs: [string, string, string][] = [
    ["drop", "Si përdoret", p.howTo],
    ["leaf", "Përbërësit kryesorë", p.ingredients],
    ["truck", "Dërgesa dhe kthimi", "Në Tiranë, porositë para orës 14:00 arrijnë po atë ditë. Në pjesën tjetër të Shqipërisë brenda 24 deri 48 orëve. Paguani në dorëzim me cash ose kartë. Produktet e pahapura mund t’i ktheni brenda 14 ditëve."],
  ].filter((s) => s[2]) as [string, string, string][];
  const feel = FEEL[p.category] ?? FEEL.Serume;
  const expect = EXPECT[p.category] ?? EXPECT.Serume;
  const D = (s: string) => ({ ["--d" as string]: s });

  return (
    <>
      <div className="mx-auto flex max-w-[1440px] items-center gap-2 overflow-hidden whitespace-nowrap px-5 pt-6 text-[13px] font-medium text-mute md:px-12">
        <Link href="/" className="hover:text-ink">Kreu</Link>
        <Icon name="arrow" size="sm" />
        <Link href="/dyqani" className="hover:text-ink">Dyqani</Link>
        <Icon name="arrow" size="sm" />
        <Link href={`/dyqani?kategoria=${p.categorySlug}`} className="truncate text-ink">{p.category}</Link>
      </div>
      <section className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 px-5 pb-20 pt-6 md:grid-cols-12 md:gap-14 md:px-12">
        <div className="md:col-span-7">
          <div className="flex flex-col-reverse gap-3 md:sticky md:top-28 md:grid md:grid-cols-[88px_1fr] md:gap-4">
            <div className="flex gap-3 md:flex-col">
              {gallery.map((g, i) => (
                <button key={g + i} onClick={() => setImg(i)} style={D(`${0.55 + i * 0.12}s`)} className={`up aspect-[4/5] w-[72px] overflow-hidden rounded-[16px] bg-bone transition md:w-auto ${i === img ? "ring-2 ring-rose ring-offset-2 ring-offset-paper" : "opacity-60 hover:opacity-100"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
            <div ref={wrap} className="reveal zoom relative aspect-[4/5] overflow-hidden rounded-[24px] bg-bone">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img ref={main} src={gallery[img]} alt={p.name} className="h-full w-full object-cover" />
              {p.oldPrice ? <span className="absolute left-4 top-4 rounded-full bg-rose px-3 py-1.5 text-[12px] font-bold text-white">−{off(p)}%</span> : null}
              <button onClick={() => toggleWish(p.id)} className={`glass absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full ${w ? "text-rose" : ""}`} aria-label="Ruaj">
                <Icon name="heart" fill={w} />
              </button>
            </div>
          </div>
        </div>
        <div className="md:col-span-5">
          <p className="fadein text-[12px] font-bold uppercase tracking-[0.16em] text-rose">{p.brand}</p>
          <h1 className="mt-3 font-display text-[clamp(32px,3.6vw,48px)] font-semibold leading-[1.08]">
            <Words text={p.name} base={0.1} />
          </h1>
          {p.tagline && (
            <p className="fadein mt-5 font-display text-[20px] italic leading-snug text-soft" style={D(".5s")}>
              {p.tagline}
            </p>
          )}
          <div className="up mt-7 flex flex-wrap items-baseline gap-3" style={D(".6s")}>
            <span className="font-display text-[38px] font-semibold leading-none">{L(p.price)}</span>
            {p.oldPrice ? (
              <>
                <span className="text-[16px] text-mute line-through">{L(p.oldPrice)}</span>
                <span className="rounded-full bg-blush px-3 py-1 text-[13px] font-bold text-clay">Kurseni {L(p.oldPrice - p.price)}</span>
              </>
            ) : null}
          </div>
          <div className="up mt-5 flex flex-wrap gap-2" style={D(".7s")}>
            {[p.size, ...p.skin.slice(0, 3)].filter(Boolean).map((s, i) => (
              <span key={s} className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold ${i ? "bg-bone text-soft" : "bg-ink text-paper"}`}>
                {s}
              </span>
            ))}
          </div>
          <div ref={buy} className="up mt-8 flex gap-3" style={D(".8s")}>
            <div className="flex h-[54px] flex-none items-center rounded-full border border-ink/15">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="flex h-full w-12 items-center justify-center text-soft hover:text-ink" aria-label="Më pak">
                <Icon name="minus" size="sm" />
              </button>
              <span className="w-7 text-center text-[16px] font-bold">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="flex h-full w-12 items-center justify-center text-soft hover:text-ink" aria-label="Më shumë">
                <Icon name="plus" size="sm" />
              </button>
            </div>
            <button disabled={out} onClick={() => add(p.id, qty, `${p.name} u shtua`)} className="btn btn-dark h-[54px] flex-1 px-4">
              <Icon name="bag" size="sm" /> {out ? "Mbaroi" : `Shto, ${L(p.price * qty)}`}
            </button>
          </div>
          <p className="up mt-4 flex items-center gap-2.5 rounded-[16px] bg-blush px-4 py-3 text-[14px]" style={D(".9s")}>
            <Icon name="clock" size="sm" className="text-rose" />
            {out ? "Ky produkt do të rikthehet së shpejti." : "Porositni para orës 14:00 dhe e merrni sot në Tiranë."}
          </p>
          <label className="up mt-3 flex cursor-pointer items-center gap-3 rounded-[16px] border line px-4 py-3.5 transition hover:border-ink/40" style={D("1s")}>
            <input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} className="sr-only" />
            <span className={`flex h-5 w-5 flex-none items-center justify-center rounded-md border ${gift ? "border-rose bg-rose text-white" : "border-ink/30"}`}>{gift && <Icon name="check" size="xs" />}</span>
            <Icon name="gift" size="sm" className="text-rose" />
            <span className="flex-1 text-[14px]">
              <strong className="font-bold">Paketim dhuratë</strong> me kartolinë
            </span>
            <span className="text-[13px] font-bold text-rose">Falas</span>
          </label>
          <div className="up mt-6 grid grid-cols-3 gap-2.5 text-center" style={D("1.1s")}>
            {[
              ["shield", "Origjinal i garantuar"],
              ["cash", "Paguani në dorëzim"],
              ["gift", "Mostër falas"],
            ].map(([i, t]) => (
              <div key={t} className="flex flex-col items-center gap-2 rounded-[18px] bg-bone px-2 py-4">
                <Icon name={i} className="text-rose" />
                <span className="text-[12px] font-semibold leading-tight">{t}</span>
              </div>
            ))}
          </div>
          {p.benefits.length > 0 && (
            <div className="mt-10">
              <h2 className="font-display text-[26px] font-semibold">Pse do ta doni</h2>
              <ul className="mt-5 space-y-4">
                {p.benefits.map((b) => (
                  <li key={b} className="flex gap-3 text-[16px] leading-relaxed text-soft">
                    <span className="mt-1 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-rose text-white">
                      <Icon name="check" size="xs" />
                    </span>
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="mt-10 rounded-[24px] bg-bone p-6">
            <p className="font-display text-[22px] font-semibold">Si ndihet në lëkurë</p>
            <div className="mt-6 space-y-6">
              {feel.map(([n, a, b, v]) => (
                <div key={n}>
                  <div className="mb-3 flex justify-between gap-3 text-[13px]">
                    <span className="font-bold">{n}</span>
                    <span className="text-right text-soft">
                      {a} / {b}
                    </span>
                  </div>
                  <div className="meter">
                    <b style={{ width: `${v}%` }} />
                    <i style={{ left: `${v}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-10">
            <p className="font-display text-[22px] font-semibold">Çfarë të prisni</p>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {expect.map(([a, d], k) => (
                <div key={a} className="rounded-[18px] border line p-4">
                  <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.08em] text-rose">
                    <Icon name={["clock", "sun", "check"][k]} size="sm" /> {a}
                  </p>
                  <p className="mt-2 text-[14px] leading-snug text-soft">{d}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 flex items-center gap-2.5 text-[13px] text-soft">
              <Icon name="shield" size="sm" /> Skadenca minimale 12 muaj nga dita e blerjes.
            </p>
          </div>
          <div className="mt-10 border-t line">
            {secs.map(([i, t, b]) => (
              <div key={t} className="border-b line">
                <button onClick={() => setOpen(open === t ? "" : t)} className="flex min-h-[60px] w-full items-center gap-3 text-left text-[15px] font-semibold">
                  <Icon name={i} size="sm" className="text-rose" />
                  <span className="flex-1">{t}</span>
                  <span className={`transition duration-500 ${open === t ? "rotate-45" : ""}`}>
                    <Icon name="plus" size="sm" />
                  </span>
                </button>
                <div className={`acc ${open === t ? "open" : ""}`}>
                  <div>
                    <p className="pb-6 pl-7 text-[15px] leading-relaxed text-soft">{b}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <div className="glass fixed inset-x-0 bottom-0 z-30 border-x-0 border-b-0 transition-transform duration-500" style={{ transform: bar ? "translateY(0)" : "translateY(100%)" }}>
        <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-3 md:px-12" style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imgUrl(p.images[0])} alt="" className="h-14 w-11 flex-none rounded-xl object-cover" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-[16px] font-semibold md:text-[18px]">{p.name}</p>
            <p className="text-[13px] font-bold">{L(p.price)}</p>
          </div>
          <button disabled={out} onClick={() => add(p.id, qty, `${p.name} u shtua`)} className="btn btn-dark h-12 min-h-0 flex-none px-5">
            <Icon name="bag" size="sm" /> <span className="hidden sm:inline">Shto në shportë</span>
          </button>
        </div>
      </div>
    </>
  );
}

export function RecentlyViewed({ current }: { current: number }) {
  const { byId } = useStore();
  const [ids, setIds] = useState<number[]>([]);
  useEffect(() => {
    try {
      setIds((JSON.parse(localStorage.getItem("haen-seen") || "[]") as number[]).filter((x) => x !== current));
    } catch {}
  }, [current]);
  const items = ids.map(byId).filter(Boolean) as Product[];
  if (!items.length) return null;
  return (
    <section className="mx-auto max-w-[1440px] px-5 py-16 md:px-12">
      <p className="eyebrow text-mute">
        <Icon name="eye" size="sm" /> Keni parë së fundmi
      </p>
      <div className="snapx mt-6 gap-3 pb-2">
        {items.map((x) => (
          <Link key={x.id} href={`/produkt/${x.slug}`} className="group flex w-[260px] items-center gap-4 rounded-[20px] border line p-3 transition hover:border-ink/40">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imgUrl(x.images[0])} alt="" className="h-20 w-16 flex-none rounded-xl object-cover" />
            <span className="min-w-0">
              <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-rose">{x.brand}</span>
              <span className="block font-display text-[16px] font-semibold leading-snug group-hover:text-rose">{x.name}</span>
              <span className="mt-1 block text-[13px] font-bold">{L(x.price)}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
