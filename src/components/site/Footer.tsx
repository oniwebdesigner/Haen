"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/lib/icons";
import { STORE } from "@/lib/config";
import { useStore } from "./Store";

export function Footer() {
  const { categories } = useStore();
  const [sent, setSent] = useState(false);
  const col = (t: string, ls: [string, string][]) => (
    <div>
      <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-peach">{t}</p>
      <ul className="mt-5 space-y-3 text-[15px] text-paper/75">
        {ls.map(([l, h]) => (
          <li key={l}>
            <Link href={h} className="transition hover:text-paper">
              {l}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <footer className="bg-cocoa text-paper">
      <div className="mx-auto max-w-[1440px] px-5 pt-16 md:px-12 md:pt-20">
        <div className="rv relative overflow-hidden rounded-[32px] bg-cocoal p-8 md:p-12">
          <div className="blob left-[-80px] top-[-120px] h-[300px] w-[300px] bg-rose/50" />
          <div className="blob bottom-[-140px] right-[-60px] h-[320px] w-[320px] bg-peach/30" />
          <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
            <div>
              <p className="eyebrow text-peach">
                <Icon name="mail" size="sm" /> Letra e {STORE.name}
              </p>
              <p className="mt-4 font-display text-[clamp(30px,3.6vw,46px)] leading-[1.08]">
                Merrni <em className="text-peach">10% ulje</em> në porosinë e parë.
              </p>
              <p className="mt-3 max-w-[460px] text-[15px] text-paper/70">
                Bashkë me kodin, ju njoftojmë të parët për produktet e reja. Një email në muaj, asnjë spam.
              </p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
                (e.target as HTMLFormElement).reset();
              }}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <label className="flex h-14 w-full flex-none items-center gap-3 rounded-full bg-paper/10 px-5 ring-1 ring-paper/15 focus-within:ring-peach sm:w-auto sm:flex-1">
                <Icon name="mail" size="sm" className="text-paper/60" />
                <input required type="email" placeholder="Adresa juaj e email-it" className="h-full w-full min-w-0 bg-transparent text-paper outline-none placeholder:text-paper/45" />
              </label>
              <button className="btn btn-light h-14">
                {sent ? (
                  <>
                    <Icon name="check" size="sm" /> Faleminderit
                  </>
                ) : (
                  <>
                    Dua kodin <Icon name="arrow" size="sm" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 py-16 md:grid-cols-12">
          <div className="col-span-2 md:col-span-4">
            <p className="font-display text-[30px] font-semibold tracking-[0.32em]">{STORE.name}</p>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.3em] text-paper/55">{STORE.tagline}, Tiranë</p>
            <p className="mt-6 max-w-[340px] text-[15px] leading-relaxed text-paper/70">
              Kujdes koreano për lëkurën, i përzgjedhur produkt pas produkti dhe i garantuar origjinal.
            </p>
            <div className="mt-7 flex gap-2.5">
              {[["ig", "Instagram"], ["fb", "Facebook"], ["tiktok", "TikTok"]].map(([n, l]) => (
                <a key={n} href="#" className="flex h-11 w-11 items-center justify-center rounded-full bg-paper/10 transition hover:bg-peach hover:text-cocoa" aria-label={l}>
                  <Icon name={n} size="sm" />
                </a>
              ))}
            </div>
          </div>
          <div className="md:col-span-2">{col("Dyqani", categories.map((c) => [c.name, `/dyqani?kategoria=${c.slug}`]))}</div>
          <div className="md:col-span-2">
            {col("Ndihmë", [
              ["Dërgesat", "/#ndihme"],
              ["Kthimet", "/#ndihme"],
              ["Pagesa në dorëzim", "/#ndihme"],
              ["Shporta", "/shporta"],
            ])}
          </div>
          <div className="col-span-2 md:col-span-4">
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-peach">Studio</p>
            <ul className="mt-5 space-y-3.5 text-[15px] text-paper/80">
              {[
                ["pin", STORE.city],
                ["clock", STORE.hours],
                ["chat", `WhatsApp ${STORE.whatsapp}`],
                ["mail", STORE.email],
              ].map(([i, t]) => (
                <li key={i} className="flex items-center gap-3">
                  <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-paper/10 text-peach">
                    <Icon name={i} size="sm" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex flex-col gap-5 border-t border-paper/10 py-7 text-[13px] text-paper/55 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {STORE.name}. Të gjitha të drejtat e rezervuara.
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              ["cash", "Cash në dorëzim"],
              ["card", "Kartë në dorëzim"],
              ["lock", "Pagesë e sigurt"],
            ].map(([i, t]) => (
              <span key={i} className="flex items-center gap-2 rounded-full border border-paper/15 px-3.5 py-1.5 text-paper/75">
                <Icon name={i} size="sm" /> {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
