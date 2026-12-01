"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/lib/icons";
import { L, imgUrl } from "@/lib/format";
import { ROUTINE_LINES, buildRoutine } from "@/lib/content";
import { useStore } from "./Store";

const STEPS = ["Pastrimi", "Trajtimi", "Përfundimi"];

export function RoutineFinder() {
  const { catalog, addMany } = useStore();
  const [skin, setSkin] = useState("E yndyrshme");
  const rp = buildRoutine(catalog, skin);
  const tot = rp.reduce((s, p) => s + p.price, 0);
  const bundle = Math.round((tot * 0.9) / 10) * 10;
  return (
    <>
      <div className="noscrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
        {Object.keys(ROUTINE_LINES).map((s) => (
          <button
            key={s}
            onClick={() => setSkin(s)}
            className={`h-11 flex-none rounded-full border px-5 text-[14px] font-semibold transition ${s === skin ? "border-ink bg-ink text-paper" : "border-ink/15 bg-paper text-soft hover:border-ink/50"}`}
          >
            {s}
          </button>
        ))}
      </div>
      <p key={skin} className="fadein mt-8 font-display text-[clamp(22px,2.6vw,30px)] leading-[1.35]">
        {ROUTINE_LINES[skin]}
      </p>
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
        {rp.map((p, i) => (
          <Link
            key={skin + p.id}
            href={`/produkt/${p.slug}`}
            className="fadein group flex items-center gap-4 rounded-[22px] bg-paper p-3 sm:block sm:bg-transparent sm:p-0"
            style={{ ["--d" as string]: `${i * 0.1}s` }}
          >
            <div className="zoom relative aspect-square w-24 flex-none overflow-hidden rounded-[18px] bg-paper sm:w-full sm:rounded-[22px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imgUrl(p.images[0])} alt={p.name} className="h-full w-full object-cover" />
              <span className="glass absolute left-2 top-2 hidden rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] sm:block">{STEPS[i]}</span>
            </div>
            <div className="sm:mt-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-rose">
                <span className="sm:hidden">{STEPS[i]}, </span>
                {p.brand}
              </p>
              <p className="mt-1 font-display text-[17px] font-semibold leading-snug transition group-hover:text-rose md:text-[19px]">{p.name}</p>
              <p className="mt-1.5 text-[14px] font-bold">{L(p.price)}</p>
            </div>
          </Link>
        ))}
      </div>
      <div className="mt-8 flex flex-col gap-5 rounded-[24px] bg-paper p-6 md:flex-row md:items-center md:justify-between md:p-8">
        <div className="flex items-center gap-5">
          <span className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-blush text-rose">
            <Icon name="gift" />
          </span>
          <div>
            <p className="text-[14px] text-soft">
              Rutina e plotë <span className="ml-1 text-mute line-through">{L(tot)}</span>
            </p>
            <p className="font-display text-[32px] font-semibold leading-none">
              {L(bundle)} <span className="ml-1 align-middle font-sans text-[13px] font-bold text-rose">−10% me HAEN10</span>
            </p>
          </div>
        </div>
        <button onClick={() => addMany(rp.map((p) => p.id), "Rutina u shtua në shportë")} className="btn btn-dark">
          <Icon name="bag" size="sm" /> Shto rutinën
        </button>
      </div>
    </>
  );
}
