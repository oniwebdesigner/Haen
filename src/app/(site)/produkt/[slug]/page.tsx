import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug } from "@/lib/repo";
import { catalog } from "@/lib/data";
import { ProductView, RecentlyViewed } from "@/components/site/ProductView";
import { ProductCard } from "@/components/site/ProductCard";
import { SectionHead } from "@/components/site/Section";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  return p ? { title: `${p.brand} ${p.name}`, description: p.tagline } : { title: "Produkti nuk u gjet" };
}

export default async function ProductPage({ params }: Props) {
  const p = await getProductBySlug((await params).slug);
  if (!p) notFound();
  const all = await catalog();
  const rel = all.filter((x) => x.id !== p.id && x.category !== p.category && x.skin.some((s) => p.skin.includes(s))).slice(0, 4);
  return (
    <>
      <ProductView key={p.id} p={p} />
      {rel.length > 0 && (
        <section className="bg-bone">
          <div className="mx-auto max-w-[1440px] px-5 py-20 md:px-12 md:py-24">
            <SectionHead icon="leaf" eyebrow="Bashkë punojnë më mirë" title="Plotësojeni" accent="rutinën." />
            <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-4 md:gap-6">
              {rel.map((x, i) => (
                <ProductCard key={x.id} p={x} i={i} />
              ))}
            </div>
          </div>
        </section>
      )}
      <RecentlyViewed current={p.id} />
    </>
  );
}
