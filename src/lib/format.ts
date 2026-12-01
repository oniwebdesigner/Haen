export const L = (n: number) => n.toLocaleString("de-DE") + " L";
export const off = (p: { price: number; oldPrice: number | null }) =>
  p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
export const imgUrl = (id?: number) => (id ? `/api/img/${id}` : "/img/texture.jpg");
export const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
export const slugify = (s: string) =>
  norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 180);
export const STATUS_LABEL: Record<string, string> = {
  E_RE: "E re",
  KONFIRMUAR: "E konfirmuar",
  NE_DERGIM: "Në dërgim",
  DOREZUAR: "E dorëzuar",
  ANULUAR: "E anuluar",
};
