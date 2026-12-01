import type { Metadata } from "next";
import Link from "next/link";
import { listOrders, orderCounts } from "@/lib/repo";
import { Icon } from "@/lib/icons";
import { L, STATUS_LABEL } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";
import { Empty, PageHead, StatusPill, one, when, type SP } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Porositë" };

export default async function Orders({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const st = one(sp.status);
  const status = (Object.keys(STATUS_LABEL).includes(st) ? st : undefined) as OrderStatus | undefined;
  const q = one(sp.q).trim();
  const [list, counts] = await Promise.all([listOrders(status, q || undefined), orderCounts()]);
  const all = Object.values(counts).reduce((a, b) => a + b, 0);
  const href = (s?: string) => {
    const p = new URLSearchParams();
    if (s) p.set("status", s);
    if (q) p.set("q", q);
    const x = p.toString();
    return x ? `/admin/porosite?${x}` : "/admin/porosite";
  };
  return (
    <>
      <PageHead eyebrow={`${all} gjithsej`} title="Porositë" />
      <div className="noscrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
        {[["", "Të gjitha", all] as const, ...Object.entries(STATUS_LABEL).map(([k, v]) => [k, v, counts[k] ?? 0] as const)].map(([k, l, n]) => (
          <Link key={k || "all"} href={href(k || undefined)} className={`flex h-10 flex-none items-center gap-2 rounded-full px-4 text-[14px] font-semibold transition ${(status ?? "") === k ? "bg-ink text-paper" : "bg-white text-soft hover:text-ink"}`}>
            {l}
            <span className={`rounded-full px-1.5 text-[12px] ${(status ?? "") === k ? "bg-paper/15" : k === "E_RE" && n ? "bg-rose text-white" : "bg-bone"}`}>{n}</span>
          </Link>
        ))}
      </div>
      <form className="mt-4 flex gap-2">
        {status && <input type="hidden" name="status" value={status} />}
        <label className="relative flex-1">
          <Icon name="search" size="sm" className="absolute left-4 top-1/2 -translate-y-1/2 text-mute" />
          <input name="q" defaultValue={q} placeholder="Numri, emri ose telefoni" className="inp pl-11" />
        </label>
        <button className="h-[50px] flex-none rounded-2xl bg-ink px-5 text-[13px] font-bold text-paper">Kërko</button>
      </form>
      <div className="card mt-4 overflow-hidden">
        {list.length ? (
          <ul>
            {list.map((o, k) => (
              <li key={o.id} className={k ? "border-t border-ink/5" : ""}>
                <Link href={`/admin/porosite/${o.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-4 transition hover:bg-bone/60 md:px-6">
                  <span className="w-[92px] flex-none text-[13px] font-bold text-rose">{o.number}</span>
                  <span className="min-w-[150px] flex-1">
                    <span className="block text-[15px] font-semibold">{o.name}</span>
                    <span className="block text-[13px] text-mute">
                      {o.phone} · {o.city}
                    </span>
                  </span>
                  <span className="hidden w-[120px] text-[13px] text-soft md:block">{when(o.createdAt)}</span>
                  <span className="hidden w-[90px] text-[13px] text-soft sm:block">{o.items.reduce((a, i) => a + i.qty, 0)} produkte</span>
                  <StatusPill s={o.status} />
                  <span className="ml-auto w-[100px] text-right font-display text-[18px] font-semibold">{L(o.total)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Empty icon="box" title="Asnjë porosi këtu." text={q || status ? "Ndryshoni filtrin ose kërkimin." : "Porositë nga dyqani shfaqen këtu sapo të vijnë."} />
        )}
      </div>
    </>
  );
}
