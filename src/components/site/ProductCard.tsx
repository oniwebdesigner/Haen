"use client";

import Link from "next/link";
import { Icon } from "@/lib/icons";
import { L, imgUrl, off } from "@/lib/format";
import type { Product } from "@/lib/types";
import { useStore } from "./Store";

const ALT: Record<string, string> = { Pastrues: "/img/texture.jpg", Serume: "/img/texture.jpg", Buzë: "/img/texture.jpg" };

/** Ruan pozicionin e fotos që faqja e produktit ta hapë me animacion. */
export function rememberFlip(el: HTMLElement | null) {
  const img = el?.querySelector("img");
  if (!img) return;
  const r = img.getBoundingClientRect();
  if (r.width > 40) (window as unknown as { __flip?: { src: string; r: DOMRect } }).__flip = { src: img.currentSrc || img.src, r };
}

export function ProductCard({ p, i = 0, className = "" }: { p: Product; i?: number; className?: string }) {
  const { add, wish, toggleWish } = useStore();
  const w = wish.includes(p.id);
  const href = `/produkt/${p.slug}`;
  const alt = p.images[1] ? imgUrl(p.images[1]) : ALT[p.category] ?? "/img/ritual.jpg";
  const out = p.stock <= 0;
  return (
    <div className={`card rv group ${className}`} style={{ ["--d" as string]: `${(i % 4) * 0.08}s` }}>
      <div className="tilt relative aspect-[4/5] overflow-hidden rounded-[22px] bg-bone" data-tilt>
        <Link href={href} onClick={(e) => rememberFlip(e.currentTarget)} className="zoom absolute inset-0 block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imgUrl(p.images[0])} alt={p.name} className="h-full w-full object-cover" loading="lazy" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={alt} alt="" className="alt absolute inset-0 h-full w-full object-cover" loading="lazy" />
        </Link>
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {p.badge && <span className="glass rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em]">{p.badge}</span>}
          {p.oldPrice ? <span className="rounded-full bg-rose px-2.5 py-1 text-[11px] font-bold text-white">−{off(p)}%</span> : null}
          {out && <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-paper">Mbaroi</span>}
        </div>
        <button
          onClick={() => toggleWish(p.id)}
          className={`glass absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full transition hover:scale-110 ${w ? "text-rose" : ""}`}
          aria-label="Ruaj"
        >
          <Icon name="heart" size="sm" fill={w} />
        </button>
        {!out && (
          <>
            <button
              onClick={() => add(p.id, 1, `${p.name} u shtua`)}
              className="quick absolute inset-x-3 bottom-3 hidden h-12 items-center justify-center gap-2.5 rounded-full bg-ink text-[11px] font-bold uppercase tracking-[0.14em] text-paper transition-colors hover:bg-rose md:flex"
            >
              <Icon name="bag" size="sm" /> Shto në shportë
            </button>
            <button
              onClick={() => add(p.id, 1, `${p.name} u shtua`)}
              className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-ink text-paper shadow-lg md:hidden"
              aria-label="Shto në shportë"
            >
              <Icon name="plus" size="sm" />
            </button>
          </>
        )}
      </div>
      <Link href={href} className="block pt-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-rose">{p.brand}</p>
        <h3 className="mt-1.5 font-display text-[17px] font-semibold leading-[1.3] md:text-[19px]">{p.name}</h3>
      </Link>
      <div className="mt-2.5 flex flex-wrap items-baseline gap-x-2.5 text-[14px]">
        <span className="font-bold">{L(p.price)}</span>
        {p.oldPrice ? <span className="text-[13px] text-mute line-through">{L(p.oldPrice)}</span> : null}
        <span className="ml-auto hidden text-[12px] text-mute sm:inline">{p.size}</span>
      </div>
    </div>
  );
}
