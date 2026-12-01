"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/lib/icons";
import { MSGS } from "@/lib/content";
import { STORE } from "@/lib/config";
import { useStore } from "./Store";

export function Announcement() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % MSGS.length), 4200);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="relative z-40 bg-cocoa text-paper">
      <div className="mx-auto flex h-9 max-w-[1440px] items-center justify-center px-4">
        <div key={i} className="fadein flex items-center gap-2.5 truncate text-[12px] font-medium tracking-wide text-paper/90">
          <Icon name={MSGS[i][0]} size="sm" />
          <span className="truncate">{MSGS[i][1]}</span>
        </div>
      </div>
    </div>
  );
}

const NAV: [string, string][] = [
  ["Dyqani", "/dyqani"],
  ["Më të shiturat", "/#produktet"],
  ["Rutina", "/#rutina"],
  ["Origjinaliteti", "/#origjinaliteti"],
];

export function Header() {
  const path = usePathname();
  const { open, totals, wish, bumpKey } = useStore();
  const over = path === "/";
  const [solid, setSolid] = useState(!over);

  useEffect(() => {
    if (!over) return setSolid(true);
    const on = () => setSolid(scrollY > 40);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, [over]);

  const cls = !over
    ? "sticky glass border-x-0 border-t-0 border-b-[rgba(42,28,25,.08)]"
    : solid
      ? "fixed glass border-x-0 border-t-0 border-b-[rgba(42,28,25,.08)]"
      : "absolute border-b border-transparent";

  return (
    <header className={`${cls} left-0 right-0 top-0 z-30 transition-colors duration-500`}>
      <div className="mx-auto grid h-[72px] max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-4 md:h-[78px] md:px-12">
        <div className="flex items-center gap-7">
          <button onClick={() => open("menu")} className="-ml-1 flex h-11 w-11 items-center justify-center lg:hidden" aria-label="Menu">
            <Icon name="menu" />
          </button>
          <nav className="hidden items-center gap-8 text-[14px] font-semibold lg:flex">
            {NAV.map(([l, h]) => (
              <Link key={l} href={h} className="py-2 opacity-80 transition hover:opacity-100">
                <span className="uline">{l}</span>
              </Link>
            ))}
          </nav>
        </div>
        <Link href="/" className="flex flex-col items-center leading-none">
          <span className="font-display text-[25px] font-semibold tracking-[0.32em] md:text-[30px]">{STORE.name}</span>
          <span className="mt-1.5 hidden text-[9px] font-bold uppercase tracking-[0.3em] text-soft sm:block">{STORE.tagline}</span>
        </Link>
        <div className="flex items-center justify-end gap-0.5 md:gap-1">
          <button
            onClick={() => open("search")}
            className="flex h-11 w-11 items-center justify-center md:w-auto md:gap-2 md:rounded-full md:border md:border-ink/15 md:px-4 md:transition md:hover:border-ink"
            aria-label="Kërko"
          >
            <Icon name="search" />
            <span className="hidden text-[13px] font-semibold xl:inline">Kërko</span>
          </button>
          <button onClick={() => open("wish")} className="relative hidden h-11 w-11 items-center justify-center sm:flex" aria-label="Të preferuarat">
            <Icon name="heart" />
            {wish.length > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose" />}
          </button>
          <button onClick={() => open("cart")} className="relative flex h-11 w-11 items-center justify-center" aria-label="Shporta">
            <Icon name="bag" />
            <span key={bumpKey} className={`${bumpKey ? "bump" : ""} absolute right-0.5 top-0.5 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-rose px-1 text-[10px] font-bold text-white`}>
              {totals.count}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
