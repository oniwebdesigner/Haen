import { off } from "./format";
import { SORTS } from "./content";
import type { Product } from "./types";

export type ShopQuery = { cat: string; skins: string[]; brands: string[]; sort: number };

export function parseShop(sp: Record<string, string | string[] | undefined>): ShopQuery {
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : (sp[k] as string | undefined)) ?? "";
  const list = (k: string) => one(k).split(",").map((s) => s.trim()).filter(Boolean);
  const sort = Math.max(0, Math.min(SORTS.length - 1, parseInt(one("rend") || "0") || 0));
  return { cat: one("kategoria"), skins: list("lekura"), brands: list("marka"), sort };
}

export function shopHref(q: ShopQuery, patch: Partial<ShopQuery>) {
  const n = { ...q, ...patch };
  const p = new URLSearchParams();
  if (n.cat) p.set("kategoria", n.cat);
  if (n.skins.length) p.set("lekura", n.skins.join(","));
  if (n.brands.length) p.set("marka", n.brands.join(","));
  if (n.sort) p.set("rend", String(n.sort));
  const s = p.toString();
  return s ? `/dyqani?${s}` : "/dyqani";
}

export const toggle = (a: string[], v: string) => (a.includes(v) ? a.filter((x) => x !== v) : [...a, v]);

export function filterProducts(all: Product[], q: ShopQuery) {
  let l = all.filter((p) => !q.cat || p.categorySlug === q.cat);
  if (q.brands.length) l = l.filter((p) => q.brands.includes(p.brandSlug));
  if (q.skins.length) l = l.filter((p) => p.skin.some((s) => q.skins.includes(s)));
  if (q.sort === 0) l = [...l].sort((a, b) => Number(b.bestseller) - Number(a.bestseller));
  if (q.sort === 1) l = [...l].sort((a, b) => a.price - b.price);
  if (q.sort === 2) l = [...l].sort((a, b) => b.price - a.price);
  if (q.sort === 3) l = [...l].sort((a, b) => off(b) - off(a));
  return l;
}
