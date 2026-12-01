export type Product = {
  id: number;
  slug: string;
  name: string;
  brand: string;
  brandSlug: string;
  category: string;
  categorySlug: string;
  size: string;
  price: number;
  oldPrice: number | null;
  badge: string | null;
  skin: string[];
  images: number[];
  bestseller: boolean;
  isNew: boolean;
  stock: number;
  tagline: string;
  benefits: string[];
  howTo: string;
  ingredients: string;
};

export type Brand = { id: number; name: string; slug: string; sortOrder: number; count: number };
export type Category = {
  id: number;
  name: string;
  slug: string;
  introTitle: string | null;
  introText: string | null;
  sortOrder: number;
  count: number;
};

export type CartLine = { id: number; qty: number };

export type OrderInput = {
  name: string;
  phone: string;
  email?: string;
  city: string;
  address: string;
  note?: string;
  slot?: string;
  payment: string;
  gift: boolean;
  giftMsg?: string;
  promoCode?: string;
  items: CartLine[];
};

export type OrderStatus = "E_RE" | "KONFIRMUAR" | "NE_DERGIM" | "DOREZUAR" | "ANULUAR";

export type OrderRow = {
  id: number;
  number: string;
  name: string;
  phone: string;
  email: string | null;
  city: string;
  address: string;
  note: string | null;
  slot: string | null;
  payment: string;
  gift: boolean;
  giftMsg: string | null;
  promoCode: string | null;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  createdAt: Date;
  items: { id: number; productId: number | null; name: string; brand: string; price: number; qty: number }[];
};

export type PromoRow = {
  id: number;
  code: string;
  percent: number;
  active: boolean;
  maxUses: number | null;
  usedCount: number;
  expiresAt: Date | null;
};

export type AdminProduct = Product & { active: boolean; sortOrder: number; brandId: number; categoryId: number };

export type ProductInput = {
  name: string;
  slug?: string;
  brandId: number;
  categoryId: number;
  size: string;
  price: number;
  oldPrice: number | null;
  stock: number;
  badge: string | null;
  tagline: string;
  benefits: string;
  howTo: string;
  ingredients: string;
  skinTypes: string;
  bestseller: boolean;
  isNew: boolean;
  active: boolean;
  sortOrder: number;
};

export type Stats = {
  revenueToday: number;
  revenueMonth: number;
  ordersToday: number;
  ordersMonth: number;
  pending: number;
  productsActive: number;
  lowStock: number;
  days: { label: string; total: number }[];
  top: { name: string; qty: number }[];
  recent: OrderRow[];
};
