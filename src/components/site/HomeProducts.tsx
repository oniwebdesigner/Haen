"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";
import { off } from "@/lib/format";
import { ProductCard } from "./ProductCard";

export function HomeProducts({ products }: { products: Product[] }) {
  const lists: Record<string, Product[]> = {
    "Më të shiturat": products.filter((p) => p.bestseller),
    "Të rejat": products.filter((p) => p.isNew),
    "Në ulje": products.filter((p) => p.oldPrice).sort((a, b) => off(b) - off(a)),
  };
  const keys = Object.keys(lists).filter((k) => lists[k].length);
  const [tab, setTab] = useState(keys[0] ?? "Më të shiturat");
  const shown = (lists[tab]?.length ? lists[tab] : products).slice(0, 8);
  return (
    <>
      <div className="noscrollbar mt-8 flex gap-2 overflow-x-auto">
        {keys.map((k) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`h-11 flex-none rounded-full px-5 text-[14px] font-semibold transition ${k === tab ? "bg-ink text-paper" : "bg-bone text-soft hover:bg-sand"}`}
          >
            {k}
          </button>
        ))}
      </div>
      <div key={tab} className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-4 md:gap-x-6 md:gap-y-14">
        {shown.map((p, i) => (
          <ProductCard key={p.id} p={p} i={i} />
        ))}
      </div>
    </>
  );
}
