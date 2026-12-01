"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Brand, CartLine, Category, Product } from "@/lib/types";
import { FREE_SHIPPING, SHIPPING_FEE } from "@/lib/config";

type Panel = null | "cart" | "wish" | "menu" | "search" | "quiz" | "visit" | "club" | "filters";

type Ctx = {
  catalog: Product[];
  categories: Category[];
  brands: Brand[];
  byId: (id: number) => Product | undefined;
  cart: CartLine[];
  wish: number[];
  gift: boolean;
  setGift: (v: boolean) => void;
  add: (id: number, qty?: number, note?: string) => void;
  addMany: (ids: number[], note: string) => void;
  setQty: (id: number, qty: number) => void;
  clearCart: () => void;
  toggleWish: (id: number) => void;
  panel: Panel;
  note: string;
  open: (p: Panel) => void;
  close: () => void;
  totals: { sub: number; ship: number; sav: number; count: number };
  bumpKey: number;
};

const StoreCtx = createContext<Ctx | null>(null);
export const useStore = () => {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore jashtë Store");
  return c;
};

const read = <T,>(k: string, d: T): T => {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : d;
  } catch {
    return d;
  }
};

export function Store({
  catalog,
  categories,
  brands,
  children,
}: {
  catalog: Product[];
  categories: Category[];
  brands: Brand[];
  children: React.ReactNode;
}) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wish, setWish] = useState<number[]>([]);
  const [gift, setGift] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [note, setNote] = useState("");
  const [bumpKey, setBump] = useState(0);
  const [ready, setReady] = useState(false);

  const byId = useCallback((id: number) => catalog.find((p) => p.id === id), [catalog]);

  useEffect(() => {
    setCart(read<CartLine[]>("haen-cart", []).filter((l) => catalog.some((p) => p.id === l.id)));
    setWish(read<number[]>("haen-wish", []));
    setGift(read<boolean>("haen-gift", false));
    setReady(true);
  }, [catalog]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem("haen-cart", JSON.stringify(cart));
      localStorage.setItem("haen-wish", JSON.stringify(wish));
      localStorage.setItem("haen-gift", JSON.stringify(gift));
    } catch {}
  }, [cart, wish, gift, ready]);

  const open = useCallback((p: Panel) => setPanel(p), []);
  const close = useCallback(() => {
    setPanel(null);
    setNote("");
  }, []);

  const add = useCallback((id: number, qty = 1, msg?: string) => {
    setCart((c) => {
      const f = c.find((l) => l.id === id);
      return f ? c.map((l) => (l.id === id ? { ...l, qty: l.qty + qty } : l)) : [...c, { id, qty }];
    });
    setBump((b) => b + 1);
    setNote(msg ?? "U shtua në shportë");
    setPanel("cart");
  }, []);

  const addMany = useCallback((ids: number[], msg: string) => {
    setCart((c) => {
      let n = [...c];
      for (const id of ids) {
        const f = n.find((l) => l.id === id);
        n = f ? n.map((l) => (l.id === id ? { ...l, qty: l.qty + 1 } : l)) : [...n, { id, qty: 1 }];
      }
      return n;
    });
    setBump((b) => b + 1);
    setNote(msg);
    setPanel("cart");
  }, []);

  const setQty = useCallback(
    (id: number, qty: number) =>
      setCart((c) => (qty <= 0 ? c.filter((l) => l.id !== id) : c.map((l) => (l.id === id ? { ...l, qty: Math.min(50, qty) } : l)))),
    [],
  );
  const clearCart = useCallback(() => setCart([]), []);
  const toggleWish = useCallback((id: number) => setWish((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])), []);

  const totals = useMemo(() => {
    let sub = 0,
      sav = 0,
      count = 0;
    for (const l of cart) {
      const p = byId(l.id);
      if (!p) continue;
      sub += p.price * l.qty;
      sav += p.oldPrice ? (p.oldPrice - p.price) * l.qty : 0;
      count += l.qty;
    }
    return { sub, sav, count, ship: sub === 0 || sub >= FREE_SHIPPING ? 0 : SHIPPING_FEE };
  }, [cart, byId]);

  const value: Ctx = {
    catalog,
    categories,
    brands,
    byId,
    cart,
    wish,
    gift,
    setGift,
    add,
    addMany,
    setQty,
    clearCart,
    toggleWish,
    panel,
    note,
    open,
    close,
    totals,
    bumpKey,
  };
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}
