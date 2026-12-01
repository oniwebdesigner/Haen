import { PrismaClient } from "@prisma/client";
import { readFileSync } from "fs";
import { join } from "path";

const prisma = new PrismaClient();
const data = JSON.parse(readFileSync(join(__dirname, "seed-data.json"), "utf8"));
const slugify = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

async function main() {
  const existing = await prisma.product.count();
  if (existing > 0) {
    console.log(`Databaza ka tashmë ${existing} produkte. Seed-i nuk u ekzekutua.`);
    return;
  }
  const cats: Record<string, number> = {};
  for (const c of data.categories) {
    const r = await prisma.category.create({ data: { ...c, slug: slugify(c.name) } });
    cats[c.name] = r.id;
  }
  const brands: Record<string, number> = {};
  for (const b of data.brands) {
    const r = await prisma.brand.create({ data: { ...b, slug: slugify(b.name) } });
    brands[b.name] = r.id;
  }
  for (const p of data.products) {
    const { key, brand, category, image, ...rest } = p;
    const created = await prisma.product.create({
      data: { ...rest, slug: slugify(`${brand} ${p.name}`), brandId: brands[brand], categoryId: cats[category] },
    });
    const bytes = new Uint8Array(readFileSync(join(__dirname, "seed-images", `${image}.jpg`)));
    await prisma.productImage.create({ data: { productId: created.id, data: bytes, mime: "image/jpeg", position: 0 } });
    console.log("Shtova", brand, p.name, key);
  }
  await prisma.promoCode.upsert({ where: { code: "HAEN10" }, update: {}, create: { code: "HAEN10", percent: 10 } });
  console.log("Gati: kategoritë, markat, produktet dhe kodi HAEN10.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
