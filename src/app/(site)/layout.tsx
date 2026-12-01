import { brands, catalog, categories } from "@/lib/data";
import { Store } from "@/components/site/Store";
import { Announcement, Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Overlays } from "@/components/site/Overlays";
import { Motion, Preloader } from "@/components/site/Motion";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [c, cats, b] = await Promise.all([catalog(), categories(), brands()]);
  return (
    <Store catalog={c} categories={cats} brands={b}>
      <div className="grain">
        <Preloader />
        <Motion />
        <Announcement />
        <div className="relative">
          <Header />
          <main>{children}</main>
        </div>
        <Footer />
        <Overlays />
      </div>
    </Store>
  );
}
