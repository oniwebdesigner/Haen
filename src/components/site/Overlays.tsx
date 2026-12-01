"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/lib/icons";
import { FREE_SHIPPING, STORE } from "@/lib/config";
import { L, imgUrl, norm } from "@/lib/format";
import { QUIZ, ROUTINE_LINES, buildQuizResult } from "@/lib/content";
import type { Product } from "@/lib/types";
import { useStore } from "./Store";

const Close = ({ onClick }: { onClick: () => void }) => (
  <button onClick={onClick} className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-bone" aria-label="Mbyll">
    <Icon name="x" size="sm" />
  </button>
);

export function ShipBar() {
  const { totals } = useStore();
  const miss = Math.max(0, FREE_SHIPPING - totals.sub);
  return (
    <div className="rounded-[18px] bg-blush px-5 py-4">
      <p className="flex items-center gap-2.5 text-[14px]">
        <Icon name="truck" size="sm" className="text-rose" />
        {miss > 0 ? (
          <span>
            Edhe <strong className="font-bold">{L(miss)}</strong> dhe dërgesa është falas
          </span>
        ) : (
          <strong className="font-bold">Dërgesa juaj është falas</strong>
        )}
      </p>
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-paper">
        <div className="h-full rounded-full bg-linear-to-r from-peach to-rose transition-all duration-700" style={{ width: `${Math.min(100, (totals.sub / FREE_SHIPPING) * 100)}%` }} />
      </div>
    </div>
  );
}

export function LineItem({ id, qty, small }: { id: number; qty: number; small?: boolean }) {
  const { byId, setQty, close } = useStore();
  const p = byId(id);
  if (!p) return null;
  return (
    <li className="flex gap-4 border-b line py-5">
      <Link href={`/produkt/${p.slug}`} onClick={close} className={`${small ? "h-24 w-20" : "h-32 w-[104px]"} flex-none overflow-hidden rounded-[16px] bg-bone`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imgUrl(p.images[0])} alt={p.name} className="h-full w-full object-cover" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div className="flex justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-rose">{p.brand}</p>
            <p className={`mt-1 font-display ${small ? "text-[16px]" : "text-[19px]"} font-semibold leading-snug`}>{p.name}</p>
            <p className="mt-1 text-[12px] text-soft">{p.size}</p>
          </div>
          <p className="whitespace-nowrap text-[14px] font-bold">{L(p.price * qty)}</p>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <div className="flex h-10 items-center rounded-full border border-ink/15">
            <button onClick={() => setQty(id, qty - 1)} className="flex h-full w-10 items-center justify-center text-soft hover:text-ink" aria-label="Më pak">
              <Icon name="minus" size="sm" />
            </button>
            <span className="w-6 text-center text-[14px] font-bold">{qty}</span>
            <button onClick={() => setQty(id, qty + 1)} className="flex h-full w-10 items-center justify-center text-soft hover:text-ink" aria-label="Më shumë">
              <Icon name="plus" size="sm" />
            </button>
          </div>
          <button onClick={() => setQty(id, 0)} className="flex h-10 items-center gap-1.5 text-[13px] text-mute hover:text-clay">
            <Icon name="trash" size="sm" /> Hiqe
          </button>
        </div>
      </div>
    </li>
  );
}

function CartDrawer() {
  const { panel, close, cart, totals, note, wish, byId, add } = useStore();
  const isWish = panel === "wish";
  const shown = panel === "cart" || isWish;
  const top = (icon: string, label: string, n?: number) => (
    <div className="flex h-[72px] flex-none items-center justify-between border-b line px-6">
      <p className="flex items-center gap-2.5 font-display text-[24px] font-semibold">
        <Icon name={icon} /> {label} {n !== undefined && <span className="font-sans text-[15px] font-bold text-mute">({n})</span>}
      </p>
      <Close onClick={close} />
    </div>
  );
  const empty = (icon: string, t: string, d?: string) => (
    <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-blush text-rose">
        <Icon name={icon} size="lg" />
      </span>
      <p className="mt-6 font-display text-[26px] font-semibold">{t}</p>
      {d && <p className="mt-2 text-[15px] text-soft">{d}</p>}
      {!d && (
        <Link href="/dyqani" onClick={close} className="btn btn-dark mt-8">
          Shiko produktet <Icon name="arrow" size="sm" />
        </Link>
      )}
    </div>
  );
  return (
    <aside
      data-lenis-prevent
      className="drawer fixed right-0 top-0 z-50 flex h-full w-full max-w-[440px] flex-col overflow-hidden bg-paper sm:rounded-l-[28px]"
      style={{ transform: shown ? "translateX(0)" : "translateX(100%)" }}
      aria-hidden={!shown}
    >
      {isWish ? (
        <>
          {top("heart", "Të preferuarat")}
          {wish.length ? (
            <ul className="flex-1 overflow-y-auto px-6">
              {wish.map((id) => {
                const p = byId(id);
                if (!p) return null;
                return (
                  <li key={id} className="flex items-center gap-4 border-b line py-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imgUrl(p.images[0])} alt="" className="h-20 w-16 flex-none rounded-xl object-cover" />
                    <Link href={`/produkt/${p.slug}`} onClick={close} className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-rose">{p.brand}</p>
                      <p className="font-display text-[16px] font-semibold leading-snug">{p.name}</p>
                      <p className="mt-1 text-[14px] font-bold">{L(p.price)}</p>
                    </Link>
                    <button onClick={() => add(p.id, 1, `${p.name} u shtua`)} className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-ink text-paper" aria-label="Shto">
                      <Icon name="bag" size="sm" />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            empty("heart", "Ende asnjë produkt i ruajtur.", "Shtypni zemrën mbi një produkt për ta ruajtur këtu.")
          )}
        </>
      ) : (
        <>
          {top("bag", "Shporta", totals.count)}
          {note && (
            <p key={note + totals.count} className="fadein flex flex-none items-center gap-2.5 bg-rose px-6 py-3 text-[14px] font-semibold text-white">
              <Icon name="check" size="sm" /> {note}
            </p>
          )}
          {cart.length ? (
            <>
              <div className="flex-none px-6 pt-5">
                <ShipBar />
              </div>
              <ul className="flex-1 overflow-y-auto px-6">
                {cart.map((l) => (
                  <LineItem key={l.id} id={l.id} qty={l.qty} small />
                ))}
              </ul>
              <div className="flex-none border-t line bg-paper px-6 py-5" style={{ paddingBottom: "max(20px, env(safe-area-inset-bottom))" }}>
                <div className="flex justify-between text-[15px]">
                  <span className="text-soft">Nëntotali</span>
                  <span className="font-bold">{L(totals.sub)}</span>
                </div>
                {totals.sav > 0 && (
                  <div className="mt-1 flex justify-between text-[14px]">
                    <span className="text-soft">Kurseni</span>
                    <span className="font-bold text-rose">−{L(totals.sav)}</span>
                  </div>
                )}
                <Link href="/pagesa" onClick={close} className="btn btn-dark mt-4 w-full">
                  Porosit tani <Icon name="arrow" size="sm" />
                </Link>
                <Link href="/shporta" onClick={close} className="mt-2 flex h-11 items-center justify-center text-[14px] font-semibold">
                  <span className="uline">Shiko shportën</span>
                </Link>
              </div>
            </>
          ) : (
            empty("bag", "Shporta është bosh.")
          )}
        </>
      )}
    </aside>
  );
}

function Menu() {
  const { panel, close, open, categories } = useStore();
  const shown = panel === "menu";
  const links: [string, string, string][] = [
    ["bag", "Dyqani", "/dyqani"],
    ["crown", "Më të shiturat", "/#produktet"],
    ["leaf", "Rutina", "/#rutina"],
    ["pore", "Shqetësimet", "/#shqetesimet"],
    ["shield", "Origjinaliteti", "/#origjinaliteti"],
  ];
  return (
    <aside
      data-lenis-prevent
      className="drawer fixed left-0 top-0 z-50 flex h-full w-full max-w-[380px] flex-col overflow-hidden bg-paper sm:rounded-r-[28px]"
      style={{ transform: shown ? "translateX(0)" : "translateX(-100%)" }}
      aria-hidden={!shown}
    >
      <div className="flex h-[72px] flex-none items-center justify-between border-b line px-6">
        <span className="font-display text-[24px] font-semibold tracking-[0.32em]">{STORE.name}</span>
        <Close onClick={close} />
      </div>
      <div className="flex-1 overflow-y-auto px-6 py-5">
        <button onClick={() => open("search")} className="flex h-[52px] w-full items-center gap-3 rounded-full bg-bone px-5 text-left text-[15px] text-soft">
          <Icon name="search" size="sm" /> Kërkoni produkte
        </button>
        <nav className="mt-4">
          {links.map(([i, l, h]) => (
            <Link key={l} href={h} onClick={close} className="flex items-center gap-4 border-b line py-4 font-display text-[24px] font-semibold">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blush text-rose">
                <Icon name={i} size="sm" />
              </span>
              {l}
            </Link>
          ))}
        </nav>
        <p className="mt-7 text-[12px] font-bold uppercase tracking-[0.14em] text-mute">Kategoritë</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {categories.map((c) => (
            <Link key={c.id} href={`/dyqani?kategoria=${c.slug}`} onClick={close} className="flex h-10 items-center rounded-full border border-ink/15 px-4 text-[14px] font-medium">
              {c.name}
            </Link>
          ))}
        </div>
        <button onClick={() => open("quiz")} className="btn btn-rose mt-7 w-full">
          <Icon name="leaf" size="sm" /> Kuizi i lëkurës
        </button>
      </div>
      <div className="flex-none border-t line p-6 text-[14px] text-soft">
        <p className="flex items-center gap-2.5">
          <Icon name="chat" size="sm" /> WhatsApp {STORE.whatsapp}
        </p>
        <p className="mt-2 flex items-center gap-2.5">
          <Icon name="pin" size="sm" /> {STORE.city}
        </p>
      </div>
    </aside>
  );
}

function ResRow({ p }: { p: Product }) {
  const { close } = useStore();
  return (
    <Link href={`/produkt/${p.slug}`} onClick={close} className="group flex items-center gap-4 rounded-[20px] bg-paper p-3 ring-1 ring-ink/5 transition hover:ring-ink/20">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={imgUrl(p.images[0])} alt="" className="h-20 w-16 flex-none rounded-xl object-cover" />
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-rose">{p.brand}</span>
        <span className="block font-display text-[16px] font-semibold leading-snug group-hover:text-rose">{p.name}</span>
        <span className="mt-1 block text-[14px] font-bold">{L(p.price)}</span>
      </span>
      <Icon name="arrow" size="sm" className="text-mute" />
    </Link>
  );
}

const SYN: Record<string, string> = { hidratim: "hialuronik hidrat", pore: "pore bha", njolla: "azelaik njolla", syte: "syte", buze: "buze lip" };

function Search() {
  const { panel, close, catalog } = useStore();
  const shown = panel === "search";
  const [q, setQ] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (shown) setTimeout(() => ref.current?.focus(), 80);
  }, [shown]);
  const res = useMemo(() => {
    const n = norm(q.trim());
    if (!n) return [];
    const terms = (n + " " + (SYN[n] ?? "")).split(/\s+/).filter(Boolean);
    return catalog
      .map((p) => {
        const hay = norm([p.brand, p.name, p.category, p.skin.join(" "), p.tagline, p.ingredients].join(" "));
        const key = norm(p.name + " " + p.brand);
        const sc = terms.reduce((s, w) => s + (hay.includes(w) ? (key.includes(w) ? 3 : 1) : 0), 0);
        return [p, sc] as const;
      })
      .filter((x) => x[1] > 0)
      .sort((a, b) => b[1] - a[1])
      .map((x) => x[0]);
  }, [q, catalog]);
  const best = catalog.filter((p) => p.bestseller).slice(0, 4);
  return (
    <div
      data-lenis-prevent
      className={`fixed inset-0 z-[56] overflow-y-auto bg-paper/80 backdrop-blur-[22px] transition-opacity duration-500 ${shown ? "opacity-100" : "pointer-events-none opacity-0"}`}
      aria-hidden={!shown}
    >
      <div className="mx-auto max-w-[880px] px-5 pb-16 pt-6 md:pt-14">
        <div className="flex items-center gap-3">
          <label className="flex h-[60px] flex-1 items-center gap-3 rounded-full bg-paper px-5 shadow-[0_20px_50px_-30px_rgba(42,28,25,.5)] ring-1 ring-ink/10 focus-within:ring-rose md:h-[68px]">
            <Icon name="search" className="text-rose" />
            <input
              ref={ref}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && close()}
              placeholder="Kërkoni produkt, markë ose shqetësim"
              className="h-full w-full min-w-0 bg-transparent text-[17px] outline-none placeholder:text-mute"
              autoComplete="off"
            />
          </label>
          <button onClick={close} className="flex h-[52px] w-[52px] flex-none items-center justify-center rounded-full bg-ink text-paper" aria-label="Mbyll">
            <Icon name="x" />
          </button>
        </div>
        <div className="mt-8">
          {!q.trim() ? (
            <>
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-mute">Kërkimet e njohura</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {["Serum", "Anua", "Pore", "Sytë", "Maska", "Hidratim", "Medicube", "Buzë"].map((s) => (
                  <button key={s} onClick={() => setQ(s)} className="h-11 rounded-full border border-ink/15 bg-paper px-5 text-[14px] font-medium transition hover:border-ink">
                    {s}
                  </button>
                ))}
              </div>
              <p className="mt-10 text-[12px] font-bold uppercase tracking-[0.14em] text-mute">Më të shiturat</p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {best.map((p) => (
                  <ResRow key={p.id} p={p} />
                ))}
              </div>
            </>
          ) : res.length ? (
            <>
              <p className="text-[14px] text-soft">
                <span className="font-bold text-ink">{res.length}</span> produkte për “{q.trim()}”
              </p>
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {res.slice(0, 10).map((p) => (
                  <ResRow key={p.id} p={p} />
                ))}
              </div>
            </>
          ) : (
            <div className="py-12 text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blush text-rose">
                <Icon name="search" size="lg" />
              </span>
              <p className="mt-5 font-display text-[24px] font-semibold">Asnjë rezultat për “{q.trim()}”.</p>
              <p className="mt-2 text-[15px] text-soft">Provoni një markë, si Anua, ose një shqetësim, si pore.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Quiz() {
  const { catalog, addMany } = useStore();
  const [step, setStep] = useState(0);
  const [a, setA] = useState<string[]>([]);
  if (step < QUIZ.length) {
    const [q, opts] = QUIZ[step];
    return (
      <div className="qin" key={step}>
        <div className="flex gap-1.5">
          {QUIZ.map((_, i) => (
            <span key={i} className={`h-1.5 w-10 rounded-full ${i <= step ? "bg-rose" : "bg-ink/10"}`} />
          ))}
        </div>
        <p className="eyebrow mt-7">
          <Icon name="leaf" size="sm" /> Rutina juaj në 30 sekonda
        </p>
        <h3 className="mt-4 font-display text-[clamp(28px,4vw,42px)] font-semibold leading-[1.08]">{q}</h3>
        <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {opts.map(([l, v, i]) => (
            <button
              key={v}
              onClick={() => {
                const n = [...a];
                n[step] = v;
                setA(n);
                setStep(step + 1);
              }}
              className="flex items-center gap-4 rounded-[18px] border border-ink/10 bg-white/70 px-4 py-4 text-left text-[15px] font-semibold transition hover:-translate-y-0.5 hover:border-rose"
            >
              <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-blush text-rose">
                <Icon name={i} size="sm" />
              </span>
              {l}
            </button>
          ))}
        </div>
        {step > 0 && (
          <button onClick={() => setStep(step - 1)} className="mt-6 flex h-11 items-center gap-2 text-[14px] font-semibold text-soft hover:text-ink">
            <Icon name="larrow" size="sm" /> Pyetja e mëparshme
          </button>
        )}
      </div>
    );
  }
  const ps = buildQuizResult(catalog, a);
  const tot = ps.reduce((s, p) => s + p.price, 0);
  const bundle = Math.round((tot * 0.9) / 10) * 10;
  return (
    <div className="qin">
      <p className="eyebrow">
        <Icon name="check" size="sm" /> Rutina juaj është gati
      </p>
      <h3 className="mt-4 font-display text-[clamp(28px,4vw,42px)] font-semibold leading-[1.08]">
        Për lëkurë <em className="text-rose">{a[0].toLowerCase()}</em>, {ps.length} produkte në rendin e duhur.
      </h3>
      <p className="mt-3 text-[16px] leading-relaxed text-soft">{ROUTINE_LINES[a[0]]}</p>
      <ul className="mt-6 space-y-2.5">
        {ps.map((p, i) => (
          <li key={p.id} className="flex items-center gap-4 rounded-[18px] border line bg-white/60 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imgUrl(p.images[0])} alt="" className="h-[72px] w-[58px] flex-none rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-rose">{["Pastrimi", "Përgatitja", "Trajtimi", "Plus", "Plus"][i]}</p>
              <p className="font-display text-[16px] font-semibold leading-snug">
                {p.brand} {p.name}
              </p>
            </div>
            <p className="whitespace-nowrap text-[14px] font-bold">{L(p.price)}</p>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-col gap-4 rounded-[24px] bg-cocoa p-5 text-paper sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="text-[13px] text-paper/65">
            Seti i plotë <span className="line-through">{L(tot)}</span>
          </p>
          <p className="font-display text-[32px] font-semibold leading-none">
            {L(bundle)} <span className="align-middle font-sans text-[13px] font-bold text-peach">−10%</span>
          </p>
        </div>
        <button onClick={() => addMany(ps.map((p) => p.id), "Rutina juaj u shtua në shportë")} className="btn btn-light">
          <Icon name="bag" size="sm" /> Shto të gjitha
        </button>
      </div>
      <p className="mt-3 text-[13px] text-soft">Ulja 10% për setin aplikohet me kodin HAEN10 në pagesë.</p>
      <button
        onClick={() => {
          setA([]);
          setStep(0);
        }}
        className="mt-2 flex h-11 items-center gap-2 text-[14px] font-semibold text-soft hover:text-ink"
      >
        <Icon name="back" size="sm" /> Fillo nga e para
      </button>
    </div>
  );
}

function FormModal({ kind }: { kind: "visit" | "club" }) {
  const [done, setDone] = useState(false);
  const [day, setDay] = useState(1);
  const f = {
    visit: ["pin", "Studio në Tiranë", "Rezervoni një vizitë", "Zgjidhni ditën, ju presim me një konsulente pranë. Falas."],
    club: ["crown", `${STORE.name} Club`, "Bëhuni anëtar falas", "Merrni menjëherë 5% kthim në pikë dhe një dhuratë në ditëlindje."],
  }[kind];
  if (done)
    return (
      <div className="qin py-6 text-center">
        <span className="pop mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-rose text-white">
          <Icon name="check" size="lg" />
        </span>
        <p className="mt-6 font-display text-[30px] font-semibold">Faleminderit!</p>
        <p className="mt-2 text-[15px] text-soft">Do t’ju shkruajmë në WhatsApp për ta konfirmuar.</p>
      </div>
    );
  const fld = (l: string, ph: string, icon: string, type = "text") => (
    <label className="fld" style={{ ["--pad" as string]: "32px" }}>
      <span className="fi">
        <Icon name={icon} size="sm" />
      </span>
      <input type={type} placeholder={ph} required />
      <span className="fl">{l}</span>
      <span className="ok">
        <Icon name="check" size="sm" />
      </span>
    </label>
  );
  return (
    <div className="qin">
      <p className="eyebrow">
        <Icon name={f[0]} size="sm" /> {f[1]}
      </p>
      <h3 className="mt-4 font-display text-[clamp(28px,4vw,40px)] font-semibold leading-[1.1]">{f[2]}</h3>
      <p className="mt-3 text-[15px] text-soft">{f[3]}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setDone(true);
        }}
        className="mt-6 space-y-4"
      >
        {fld("Emri", "Arta", "user")}
        {fld("Telefoni", "069 000 0000", "phone", "tel")}
        {kind === "visit" && (
          <div className="flex flex-wrap gap-2 pt-2">
            {["Sot", "Nesër", "Këtë të shtunë"].map((d, i) => (
              <button type="button" key={d} onClick={() => setDay(i)} className={`h-11 rounded-full border px-5 text-[14px] font-semibold ${day === i ? "border-rose bg-blush" : "border-ink/15"}`}>
                {d}
              </button>
            ))}
          </div>
        )}
        <button className="btn btn-dark mt-4 w-full">
          {kind === "visit" ? "Rezervo vizitën" : "Bëhem anëtar"} <Icon name="arrow" size="sm" />
        </button>
      </form>
    </div>
  );
}

function Modal() {
  const { panel, close } = useStore();
  const shown = panel === "quiz" || panel === "visit" || panel === "club";
  return (
    <div
      data-lenis-prevent
      onClick={(e) => e.target === e.currentTarget && close()}
      className={`fixed inset-0 z-[55] flex items-end justify-center bg-ink/45 backdrop-blur-[8px] transition-opacity duration-500 sm:items-center sm:p-6 ${shown ? "opacity-100" : "pointer-events-none opacity-0"}`}
      aria-hidden={!shown}
    >
      {shown && (
        <div className="relative max-h-[92svh] w-full max-w-[720px] overflow-y-auto rounded-t-[32px] bg-paper p-6 pt-8 sm:rounded-[32px] sm:p-12">
          <div className="absolute right-4 top-4">
            <Close onClick={close} />
          </div>
          {panel === "quiz" ? <Quiz /> : <FormModal kind={panel as "visit" | "club"} />}
        </div>
      )}
    </div>
  );
}

function Fullscreen() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const f = () => setOn(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", f);
    return () => document.removeEventListener("fullscreenchange", f);
  }, []);
  return (
    <button
      onClick={async () => {
        try {
          if (document.fullscreenElement) await document.exitFullscreen();
          else await document.documentElement.requestFullscreen();
        } catch {}
      }}
      className="fixed bottom-6 right-6 z-30 hidden h-12 w-12 items-center justify-center rounded-full bg-ink/85 text-paper shadow-lg backdrop-blur transition hover:bg-rose lg:flex"
      title={on ? "Dil nga ekrani i plotë" : "Ekran i plotë"}
      aria-label="Ekran i plotë"
    >
      <Icon name="max" />
    </button>
  );
}

export function Overlays() {
  const { panel, close } = useStore();
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && close();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [close]);
  const veil = panel === "cart" || panel === "wish" || panel === "menu" || panel === "filters";
  return (
    <>
      <div onClick={close} className={`fixed inset-0 z-40 bg-ink/40 backdrop-blur-[6px] transition-opacity duration-500 ${veil ? "opacity-100" : "pointer-events-none opacity-0"}`} />
      <CartDrawer />
      <Menu />
      <Search />
      <Modal />
      <Fullscreen />
    </>
  );
}
