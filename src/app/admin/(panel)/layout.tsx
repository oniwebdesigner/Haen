import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { orderCounts } from "@/lib/repo";
import { STORE } from "@/lib/config";
import { AdminNav } from "@/components/admin/Nav";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { default: "Paneli", template: `%s | Paneli ${STORE.name}` }, robots: { index: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const counts = await orderCounts();
  return (
    <div className="min-h-svh bg-[#f9f1ec]">
      <AdminNav name={STORE.name} pending={counts.E_RE ?? 0} />
      <main className="px-4 pb-20 pt-8 md:px-8 lg:ml-[272px] lg:px-12 lg:pt-12">
        <div className="mx-auto max-w-[1200px]">{children}</div>
      </main>
    </div>
  );
}
