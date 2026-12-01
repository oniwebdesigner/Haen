import "server-only";
import { prisma } from "./prisma";
import { FREE_SHIPPING, SHIPPING_FEE } from "./config";
import { slugify } from "./format";
import type {
  AdminProduct,
  Brand,
  Category,
  OrderInput,
  OrderRow,
  OrderStatus,
  Product,
  ProductInput,
  PromoRow,
  Stats,
} from "./types";

/* Të gjitha lidhjet me databazën janë në këtë skedar. */

const productInclude = {
  brand: { select: { name: true, slug: true } },
  category: { select: { name: true, slug: true } },
  images: { select: { id: true }, orderBy: [{ position: "asc" as const }, { id: "asc" as const }] },
};

type DbProduct = {
  id: number;
  slug: string;
  name: string;
  size: string;
  price: number;
  oldPrice: number | null;
  badge: string | null;
  skinTypes: string;
  bestseller: boolean;
  isNew: boolean;
  stock: number;
  tagline: string;
  benefits: string;
  howTo: string;
  ingredients: string;
  active: boolean;
  sortOrder: number;
  brandId: number;
  categoryId: number;
  brand: { name: string; slug: string };
  category: { name: string; slug: string };
  images: { id: number }[];
};

function toProduct(p: DbProduct): Product {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    brand: p.brand.name,
    brandSlug: p.brand.slug,
    category: p.category.name,
    categorySlug: p.category.slug,
    size: p.size,
    price: p.price,
    oldPrice: p.oldPrice,
    badge: p.badge,
    skin: p.skinTypes.split(",").map((s) => s.trim()).filter(Boolean),
    images: p.images.map((i) => i.id),
    bestseller: p.bestseller,
    isNew: p.isNew,
    stock: p.stock,
    tagline: p.tagline,
    benefits: p.benefits.split("\n").map((s) => s.trim()).filter(Boolean),
    howTo: p.howTo,
    ingredients: p.ingredients,
  };
}

/* ---------- dyqani ---------- */

export async function getCatalog(): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    where: { active: true },
    include: productInclude,
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });
  return rows.map(toProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const p = await prisma.product.findFirst({ where: { slug, active: true }, include: productInclude });
  return p ? toProduct(p) : null;
}

export async function getBrands(): Promise<Brand[]> {
  const rows = await prisma.brand.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });
  return rows.map((b) => ({ id: b.id, name: b.name, slug: b.slug, sortOrder: b.sortOrder, count: b._count.products }));
}

export async function getCategories(): Promise<Category[]> {
  const rows = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });
  return rows.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    introTitle: c.introTitle,
    introText: c.introText,
    sortOrder: c.sortOrder,
    count: c._count.products,
  }));
}

export async function getImage(id: number) {
  const img = await prisma.productImage.findUnique({ where: { id }, select: { data: true, mime: true } });
  return img ? { data: Buffer.from(img.data), mime: img.mime } : null;
}

export async function checkPromo(code: string): Promise<number> {
  const c = code.trim().toUpperCase();
  if (!c) return 0;
  const p = await prisma.promoCode.findUnique({ where: { code: c } });
  if (!p || !p.active) return 0;
  if (p.expiresAt && p.expiresAt < new Date()) return 0;
  if (p.maxUses !== null && p.usedCount >= p.maxUses) return 0;
  return Math.max(0, Math.min(90, p.percent));
}

export async function createOrder(input: OrderInput) {
  const ids = [...new Set(input.items.map((i) => i.id))];
  const products = await prisma.product.findMany({
    where: { id: { in: ids }, active: true },
    include: { brand: { select: { name: true } } },
  });
  const lines = input.items
    .map((i) => ({ p: products.find((x) => x.id === i.id), qty: Math.max(1, Math.min(50, Math.floor(i.qty))) }))
    .filter((l): l is { p: (typeof products)[number]; qty: number } => !!l.p);
  if (!lines.length) throw new Error("Shporta është bosh.");
  const gone = lines.find((l) => l.p.stock <= 0);
  if (gone) throw new Error(`${gone.p.name} sapo mbaroi. Hiqeni nga shporta dhe provoni sërish.`);

  const subtotal = lines.reduce((s, l) => s + l.p.price * l.qty, 0);
  const percent = input.promoCode ? await checkPromo(input.promoCode) : 0;
  const discount = Math.round((subtotal * percent) / 100);
  const shipping = subtotal >= FREE_SHIPPING ? 0 : SHIPPING_FEE;
  const total = subtotal - discount + shipping;
  const number = "HN" + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).slice(2, 4).toUpperCase();

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        number,
        name: input.name,
        phone: input.phone,
        email: input.email || null,
        city: input.city,
        address: input.address,
        note: input.note || null,
        slot: input.slot || null,
        payment: input.payment,
        gift: input.gift,
        giftMsg: input.giftMsg || null,
        promoCode: percent ? input.promoCode!.trim().toUpperCase() : null,
        subtotal,
        discount,
        shipping,
        total,
        items: {
          create: lines.map((l) => ({ productId: l.p.id, name: l.p.name, brand: l.p.brand.name, price: l.p.price, qty: l.qty })),
        },
      },
    });
    for (const l of lines) {
      if (l.p.stock > 0) {
        await tx.product.update({ where: { id: l.p.id }, data: { stock: Math.max(0, l.p.stock - l.qty) } });
      }
    }
    if (percent) {
      await tx.promoCode.update({ where: { code: input.promoCode!.trim().toUpperCase() }, data: { usedCount: { increment: 1 } } });
    }
    return { number: order.number, total: order.total };
  });
}

/* ---------- admin: statistika ---------- */

export async function getStats(): Promise<Stats> {
  const now = new Date();
  const startDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const start7 = new Date(startDay.getTime() - 6 * 86400000);
  const valid = { not: "ANULUAR" as const };

  const [today, month, pending, productsActive, lowStock, week, top, recent] = await Promise.all([
    prisma.order.aggregate({ where: { createdAt: { gte: startDay }, status: valid }, _sum: { total: true }, _count: true }),
    prisma.order.aggregate({ where: { createdAt: { gte: startMonth }, status: valid }, _sum: { total: true }, _count: true }),
    prisma.order.count({ where: { status: "E_RE" } }),
    prisma.product.count({ where: { active: true } }),
    prisma.product.count({ where: { active: true, stock: { lte: 3 } } }),
    prisma.order.findMany({ where: { createdAt: { gte: start7 }, status: valid }, select: { createdAt: true, total: true } }),
    prisma.orderItem.groupBy({
      by: ["name"],
      where: { order: { status: valid } },
      _sum: { qty: true },
      orderBy: { _sum: { qty: "desc" } },
      take: 5,
    }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { items: true } }),
  ]);

  const dayNames = ["Die", "Hën", "Mar", "Mër", "Enj", "Pre", "Sht"];
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start7.getTime() + i * 86400000);
    const next = new Date(d.getTime() + 86400000);
    return {
      label: dayNames[d.getDay()],
      total: week.filter((o) => o.createdAt >= d && o.createdAt < next).reduce((s, o) => s + o.total, 0),
    };
  });

  return {
    revenueToday: today._sum.total ?? 0,
    revenueMonth: month._sum.total ?? 0,
    ordersToday: today._count,
    ordersMonth: month._count,
    pending,
    productsActive,
    lowStock,
    days,
    top: top.map((t) => ({ name: t.name, qty: t._sum.qty ?? 0 })),
    recent: recent as OrderRow[],
  };
}

/* ---------- admin: produktet ---------- */

export async function adminProducts(q?: string): Promise<AdminProduct[]> {
  const rows = await prisma.product.findMany({
    where: q ? { OR: [{ name: { contains: q } }, { brand: { name: { contains: q } } }] } : undefined,
    include: productInclude,
    orderBy: [{ sortOrder: "asc" }, { id: "desc" }],
  });
  return rows.map((p) => ({ ...toProduct(p), active: p.active, sortOrder: p.sortOrder, brandId: p.brandId, categoryId: p.categoryId }));
}

export async function adminProduct(id: number): Promise<AdminProduct | null> {
  const p = await prisma.product.findUnique({ where: { id }, include: productInclude });
  return p ? { ...toProduct(p), active: p.active, sortOrder: p.sortOrder, brandId: p.brandId, categoryId: p.categoryId } : null;
}

async function uniqueSlug(base: string, id?: number) {
  const root = slugify(base) || "produkt";
  let slug = root;
  for (let i = 2; ; i++) {
    const hit = await prisma.product.findUnique({ where: { slug }, select: { id: true } });
    if (!hit || hit.id === id) return slug;
    slug = `${root}-${i}`;
  }
}

export async function saveProduct(input: ProductInput, id?: number) {
  const slug = await uniqueSlug(input.slug || input.name, id);
  const data = { ...input, slug };
  if (id) {
    await prisma.product.update({ where: { id }, data });
    return id;
  }
  const p = await prisma.product.create({ data });
  return p.id;
}

export async function deleteProduct(id: number) {
  await prisma.product.delete({ where: { id } });
}

export async function addImages(productId: number, files: { data: Buffer; mime: string }[]) {
  const last = await prisma.productImage.findFirst({ where: { productId }, orderBy: { position: "desc" } });
  let pos = (last?.position ?? -1) + 1;
  for (const f of files) {
   await prisma.productImage.create({ data: { productId, data: new Uint8Array(f.data), mime: f.mime, position: pos++ } });
  }
}

export async function deleteImage(id: number) {
  await prisma.productImage.delete({ where: { id } });
}

export async function makeMainImage(productId: number, imageId: number) {
  const imgs = await prisma.productImage.findMany({ where: { productId }, orderBy: [{ position: "asc" }, { id: "asc" }] });
  const ordered = [imageId, ...imgs.map((i) => i.id).filter((i) => i !== imageId)];
  await prisma.$transaction(ordered.map((imgId, i) => prisma.productImage.update({ where: { id: imgId }, data: { position: i } })));
}

/* ---------- admin: porositë ---------- */

export async function listOrders(status?: OrderStatus, q?: string): Promise<OrderRow[]> {
  const rows = await prisma.order.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(q ? { OR: [{ number: { contains: q } }, { name: { contains: q } }, { phone: { contains: q } }] } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: { items: true },
    take: 200,
  });
  return rows as OrderRow[];
}

export async function getOrder(id: number): Promise<OrderRow | null> {
  const o = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  return (o as OrderRow) ?? null;
}

export async function setOrderStatus(id: number, status: OrderStatus) {
  await prisma.order.update({ where: { id }, data: { status } });
}

export async function orderCounts() {
  const rows = await prisma.order.groupBy({ by: ["status"], _count: true });
  return Object.fromEntries(rows.map((r) => [r.status, r._count])) as Record<string, number>;
}

/* ---------- admin: markat dhe kategoritë ---------- */

export async function saveBrand(name: string, sortOrder: number, id?: number) {
  const slug = slugify(name);
  if (id) await prisma.brand.update({ where: { id }, data: { name, slug, sortOrder } });
  else await prisma.brand.create({ data: { name, slug, sortOrder } });
}

export async function deleteBrand(id: number) {
  const n = await prisma.product.count({ where: { brandId: id } });
  if (n) throw new Error("Kjo markë ka produkte. Zhvendosini ose fshijini ato fillimisht.");
  await prisma.brand.delete({ where: { id } });
}

export async function saveCategory(
  d: { name: string; introTitle: string | null; introText: string | null; sortOrder: number },
  id?: number,
) {
  const slug = slugify(d.name);
  if (id) await prisma.category.update({ where: { id }, data: { ...d, slug } });
  else await prisma.category.create({ data: { ...d, slug } });
}

export async function deleteCategory(id: number) {
  const n = await prisma.product.count({ where: { categoryId: id } });
  if (n) throw new Error("Kjo kategori ka produkte. Zhvendosini ose fshijini ato fillimisht.");
  await prisma.category.delete({ where: { id } });
}

/* ---------- admin: kodet e uljes ---------- */

export async function listPromos(): Promise<PromoRow[]> {
  return prisma.promoCode.findMany({ orderBy: { createdAt: "desc" } });
}

export async function createPromo(d: { code: string; percent: number; maxUses: number | null; expiresAt: Date | null }) {
  await prisma.promoCode.create({ data: { ...d, code: d.code.trim().toUpperCase() } });
}

export async function togglePromo(id: number) {
  const p = await prisma.promoCode.findUnique({ where: { id } });
  if (p) await prisma.promoCode.update({ where: { id }, data: { active: !p.active } });
}

export async function deletePromo(id: number) {
  await prisma.promoCode.delete({ where: { id } });
}
