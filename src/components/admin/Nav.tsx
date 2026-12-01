"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/lib/icons";
import { logoutAction } from "@/app/admin/actions";

const LINKS: [string, string, string][] = [
  ["/admin", "chart", "Paneli"],
  ["/admin/porosite", "box", "Porositë"],
  ["/admin/produktet", "grid", "Produktet"],
  ["/admin/markat", "tag", "Markat dhe kategoritë"],
  ["/admin/kodet", "gift", "Kodet e uljes"],
];

export function AdminNav({ name, pending }: { name: string; pending: number }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const on = (h: string) => (h === "/admin" ? path === h : path.startsWith(h));
  const links = (
    <nav className="space-y-1">
      {LINKS.map(([h, i, l]) => (
        <Link key={h} href={h} onClick={() => setOpen(false)} className={`flex h-12 items-center gap-3 rounded-2xl px-4 text-[14px] font-semibold transition ${on(h) ? "bg-paper text-ink" : "text-paper/70 hover:bg-paper/10 hover:text-paper"}`}>
          <Icon name={i} size="sm" className={on(h) ? "text-rose" : ""} />
          <span className="flex-1">{l}</span>
          {h === "/admin/porosite" && pending > 0 && <span className="flex h-6 min-w-[24px] items-center justify-center rounded-full bg-rose px-1.5 text-[11px] font-bold text-white">{pending}</span>}
        </Link>
      ))}
    </nav>
  );
  const foot = (
    <div className="space-y-1 border-t border-paper/10 pt-4">
      <Link href="/" target="_blank" className="flex h-11 items-center gap-3 rounded-2xl px-4 text-[14px] text-paper/70 hover:bg-paper/10 hover:text-paper">
        <Icon name="ext" size="sm" /> Shiko dyqanin
      </Link>
      <form action={logoutAction}>
        <button className="flex h-11 w-full items-center gap-3 rounded-2xl px-4 text-[14px] text-paper/70 hover:bg-paper/10 hover:text-paper">
          <Icon name="logout" size="sm" /> Dil
        </button>
      </form>
    </div>
  );
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[272px] flex-col gap-8 overflow-y-auto bg-cocoa p-5 text-paper lg:flex">
        <Link href="/admin" className="px-4 pt-3">
          <span className="block font-display text-[26px] font-semibold tracking-[0.3em]">{name}</span>
          <span className="mt-1 block text-[11px] font-bold uppercase tracking-[0.16em] text-peach">Paneli</span>
        </Link>
        <div className="flex-1">{links}</div>
        {foot}
      </aside>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between bg-cocoa px-4 text-paper lg:hidden">
        <Link href="/admin" className="font-display text-[22px] font-semibold tracking-[0.3em]">
          {name}
        </Link>
        <button onClick={() => setOpen(!open)} className="relative flex h-11 w-11 items-center justify-center rounded-full bg-paper/10" aria-label="Menyja">
          <Icon name={open ? "x" : "menu"} size="sm" />
          {pending > 0 && !open && <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-rose" />}
        </button>
      </header>
      {open && (
        <div className="fixed inset-x-0 bottom-0 top-16 z-30 flex flex-col gap-6 overflow-y-auto bg-cocoa p-4 text-paper lg:hidden">
          {links}
          {foot}
        </div>
      )}
    </>
  );
}
