"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, signIn, signOut } from "@/lib/auth";
import * as repo from "@/lib/repo";
import type { OrderStatus, ProductInput } from "@/lib/types";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const int = (f: FormData, k: string) => {
  const n = parseInt(str(f, k).replace(/[^\d-]/g, ""));
  return Number.isFinite(n) ? n : 0;
};
const go = (path: string, msg: string, bad = false): never => redirect(`${path}${path.includes("?") ? "&" : "?"}${bad ? "err" : "ok"}=${encodeURIComponent(msg)}`);
const fresh = () => revalidatePath("/", "layout");
const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Diçka shkoi keq.");

/* hyrja */

export async function loginAction(_: string | null, f: FormData) {
  if (!process.env.ADMIN_PASSWORD) return "ADMIN_PASSWORD nuk është vendosur te .env.";
  if (!(await signIn(str(f, "password")))) {
    await new Promise((r) => setTimeout(r, 600));
    return "Fjalëkalimi nuk është i saktë.";
  }
  redirect("/admin");
}

export async function logoutAction() {
  await signOut();
  redirect("/admin/hyr");
}

/* produktet */

const IMG_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

async function images(f: FormData) {
  const files = f.getAll("images").filter((x): x is File => x instanceof File && x.size > 0);
  const out: { data: Buffer; mime: string }[] = [];
  for (const file of files) {
    if (!IMG_TYPES.includes(file.type)) throw new Error("Lejohen vetëm foto JPG, PNG, WEBP ose AVIF.");
    if (file.size > 4 * 1024 * 1024) throw new Error(`${file.name} është më e madhe se 4 MB.`);
    out.push({ data: Buffer.from(await file.arrayBuffer()), mime: file.type });
  }
  return out;
}

export async function saveProductAction(f: FormData) {
  await requireAdmin();
  const id = int(f, "id") || undefined;
  const back = id ? `/admin/produktet/${id}` : "/admin/produktet/i-ri";
  const old = int(f, "oldPrice");
  const input: ProductInput = {
    name: str(f, "name"),
    slug: str(f, "slug") || undefined,
    brandId: int(f, "brandId"),
    categoryId: int(f, "categoryId"),
    size: str(f, "size"),
    price: int(f, "price"),
    oldPrice: old > 0 ? old : null,
    stock: Math.max(0, int(f, "stock")),
    badge: str(f, "badge") || null,
    tagline: str(f, "tagline"),
    benefits: str(f, "benefits"),
    howTo: str(f, "howTo"),
    ingredients: str(f, "ingredients"),
    skinTypes: f.getAll("skinTypes").map(String).join(","),
    bestseller: f.get("bestseller") === "on",
    isNew: f.get("isNew") === "on",
    active: f.get("active") === "on",
    sortOrder: int(f, "sortOrder"),
  };
  if (!input.name || !input.brandId || !input.categoryId || input.price <= 0) go(back, "Plotësoni emrin, markën, kategorinë dhe çmimin.", true);
  let pid: number;
  try {
    const files = await images(f);
    pid = await repo.saveProduct(input, id);
    if (files.length) await repo.addImages(pid, files);
  } catch (e) {
    return go(back, errMsg(e), true);
  }
  fresh();
  go(`/admin/produktet/${pid}`, id ? "Ndryshimet u ruajtën." : "Produkti u shtua.");
}

export async function deleteProductAction(f: FormData) {
  await requireAdmin();
  await repo.deleteProduct(int(f, "id"));
  fresh();
  go("/admin/produktet", "Produkti u fshi.");
}

export async function toggleProductAction(f: FormData) {
  await requireAdmin();
  const p = await repo.adminProduct(int(f, "id"));
  if (p) {
    await repo.saveProduct(
      {
        name: p.name,
        slug: p.slug,
        brandId: p.brandId,
        categoryId: p.categoryId,
        size: p.size,
        price: p.price,
        oldPrice: p.oldPrice,
        stock: p.stock,
        badge: p.badge,
        tagline: p.tagline,
        benefits: p.benefits.join("\n"),
        howTo: p.howTo,
        ingredients: p.ingredients,
        skinTypes: p.skin.join(","),
        bestseller: p.bestseller,
        isNew: p.isNew,
        active: !p.active,
        sortOrder: p.sortOrder,
      },
      p.id,
    );
  }
  fresh();
  revalidatePath("/admin/produktet");
}

export async function deleteImageAction(f: FormData) {
  await requireAdmin();
  await repo.deleteImage(int(f, "imageId"));
  fresh();
  go(`/admin/produktet/${int(f, "id")}`, "Fotoja u hoq.");
}

export async function mainImageAction(f: FormData) {
  await requireAdmin();
  await repo.makeMainImage(int(f, "id"), int(f, "imageId"));
  fresh();
  go(`/admin/produktet/${int(f, "id")}`, "Fotoja kryesore u ndryshua.");
}

/* porositë */

const STATUSES: OrderStatus[] = ["E_RE", "KONFIRMUAR", "NE_DERGIM", "DOREZUAR", "ANULUAR"];

export async function orderStatusAction(f: FormData) {
  await requireAdmin();
  const s = str(f, "status") as OrderStatus;
  if (!STATUSES.includes(s)) return;
  await repo.setOrderStatus(int(f, "id"), s);
  revalidatePath("/admin", "layout");
  go(`/admin/porosite/${int(f, "id")}`, "Statusi u përditësua.");
}

/* markat dhe kategoritë */

export async function saveBrandAction(f: FormData) {
  await requireAdmin();
  const name = str(f, "name");
  if (!name) go("/admin/markat", "Shkruani emrin e markës.", true);
  try {
    await repo.saveBrand(name, int(f, "sortOrder"), int(f, "id") || undefined);
  } catch {
    go("/admin/markat", "Një markë me këtë emër ekziston.", true);
  }
  fresh();
  go("/admin/markat", "Marka u ruajt.");
}

export async function deleteBrandAction(f: FormData) {
  await requireAdmin();
  try {
    await repo.deleteBrand(int(f, "id"));
  } catch (e) {
    go("/admin/markat", errMsg(e), true);
  }
  fresh();
  go("/admin/markat", "Marka u fshi.");
}

export async function saveCategoryAction(f: FormData) {
  await requireAdmin();
  const name = str(f, "name");
  if (!name) go("/admin/markat", "Shkruani emrin e kategorisë.", true);
  try {
    await repo.saveCategory({ name, introTitle: str(f, "introTitle") || null, introText: str(f, "introText") || null, sortOrder: int(f, "sortOrder") }, int(f, "id") || undefined);
  } catch {
    go("/admin/markat", "Një kategori me këtë emër ekziston.", true);
  }
  fresh();
  go("/admin/markat", "Kategoria u ruajt.");
}

export async function deleteCategoryAction(f: FormData) {
  await requireAdmin();
  try {
    await repo.deleteCategory(int(f, "id"));
  } catch (e) {
    go("/admin/markat", errMsg(e), true);
  }
  fresh();
  go("/admin/markat", "Kategoria u fshi.");
}

/* kodet e uljes */

export async function createPromoAction(f: FormData) {
  await requireAdmin();
  const code = str(f, "code").toUpperCase().replace(/\s+/g, "");
  const percent = int(f, "percent");
  if (!/^[A-Z0-9_-]{3,30}$/.test(code)) go("/admin/kodet", "Kodi duhet të ketë 3 deri 30 shkronja ose shifra.", true);
  if (percent < 1 || percent > 90) go("/admin/kodet", "Ulja duhet të jetë nga 1% deri 90%.", true);
  const max = int(f, "maxUses");
  const exp = str(f, "expiresAt");
  try {
    await repo.createPromo({ code, percent, maxUses: max > 0 ? max : null, expiresAt: exp ? new Date(`${exp}T23:59:59`) : null });
  } catch {
    go("/admin/kodet", "Ky kod ekziston tashmë.", true);
  }
  revalidatePath("/admin/kodet");
  go("/admin/kodet", `Kodi ${code} u krijua.`);
}

export async function togglePromoAction(f: FormData) {
  await requireAdmin();
  await repo.togglePromo(int(f, "id"));
  revalidatePath("/admin/kodet");
}

export async function deletePromoAction(f: FormData) {
  await requireAdmin();
  await repo.deletePromo(int(f, "id"));
  go("/admin/kodet", "Kodi u fshi.");
}
