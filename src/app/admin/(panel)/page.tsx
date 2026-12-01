import Link from "next/link";
import { getStats } from "@/lib/repo";
import { Icon } from "@/lib/icons";
import { L } from "@/lib/format";
import { Empty, PageHead, StatusPill, when } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const s = await getStats();
  const max = Math.max(1, ...s.days.map((d) => d.total));
  const week = s.days.reduce((a, d) => a + d.total, 0);
  const tiles: [string, string, string, string, string?][] = [
    ["cash", "Shitjet sot", L(s.revenueToday), `${s.ordersToday} porosi`],
    ["chart", "Shitjet këtë muaj", L(s.revenueMonth), `${s.ordersMonth} porosi`],
    ["box", "Porosi të reja", String(s.pending), "Presin konfirmim", "/admin/porosite?status=E_RE"],
    ["grid", "Produkte aktive", String(s.productsActive), s.lowStock ? `${s.lowStock} me stok të ulët` : "Stoku në rregull", "/admin/produktet"],
  ];
  return (
    <>
      <PageHead
        eyebrow={new Intl.DateTimeFormat("sq-AL", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Tirane" }).format(new Date())}
        title="Mirë se erdhët."
        right={
          <Link href="/admin/produktet/i-ri" className="btn btn-dark">
            <Icon name="plus" size="sm" /> Produkt i ri
          </Link>
        }
      />
      <div className="mt-8 grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        {tiles.map(([i, l, v, sub, href], k) => {
          const body = (
            <>
              <div className="flex items-center justify-between">
                <span className={`flex h-11 w-11 items-center justify-center rounded-full ${k === 2 && s.pending ? "bg-rose text-white" : "bg-blush text-rose"}`}>
                  <Icon name={i} size="sm" />
                </span>
                {href && <Icon name="arrow" size="sm" className="text-mute" />}
              </div>
              <p className="mt-5 text-[13px] font-semibold text-soft">{l}</p>
              <p className="mt-1 font-display text-[clamp(24px,3vw,34px)] font-semibold leading-tight">{v}</p>
              <p className={`mt-1 text-[13px] ${k === 3 && s.lowStock ? "font-bold text-clay" : "text-mute"}`}>{sub}</p>
            </>
          );
          return href ? (
            <Link key={l} href={href} className="card lift block p-5 md:p-6">
              {body}
            </Link>
          ) : (
            <div key={l} className="card p-5 md:p-6">
              {body}
            </div>
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="card p-6 xl:col-span-2">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="font-display text-[24px] font-semibold">7 ditët e fundit</p>
              <p className="text-[14px] text-soft">Pa porositë e anuluara</p>
            </div>
            <p className="font-display text-[28px] font-semibold">{L(week)}</p>
          </div>
          <div className="mt-8 flex h-[220px] items-end gap-2 md:gap-4">
            {s.days.map((d, k) => (
              <div key={d.label + k} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-[11px] font-bold text-soft opacity-0 transition group-hover:opacity-100">{d.total ? L(d.total) : ""}</span>
                <div
                  className={`w-full max-w-[56px] rounded-t-[12px] rounded-b-[4px] transition-all duration-700 ${k === s.days.length - 1 ? "bg-rose" : "bg-peach group-hover:bg-rose/70"}`}
                  style={{ height: `${Math.max(3, (d.total / max) * 100)}%` }}
                />
                <span className="text-[12px] font-semibold capitalize text-mute">{d.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-6">
          <p className="font-display text-[24px] font-semibold">Më të shiturat</p>
          <p className="text-[14px] text-soft">Që nga fillimi, sipas copëve</p>
          {s.top.length ? (
            <ul className="mt-6 space-y-4">
              {s.top.map((t, k) => {
                const top = s.top[0].qty || 1;
                return (
                  <li key={t.name}>
                    <div className="flex justify-between gap-3 text-[14px]">
                      <span className="truncate font-semibold">{t.name}</span>
                      <span className="flex-none text-soft">{t.qty} copë</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-bone">
                      <div className={`h-full rounded-full ${k ? "bg-peach" : "bg-rose"}`} style={{ width: `${(t.qty / top) * 100}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-8 text-[14px] text-mute">Ende pa shitje.</p>
          )}
        </div>
      </div>

      <div className="card mt-4 overflow-hidden">
        <div className="flex items-center justify-between p-6 pb-2">
          <p className="font-display text-[24px] font-semibold">Porositë e fundit</p>
          <Link href="/admin/porosite" className="flex items-center gap-2 text-[13px] font-bold">
            <span className="uline">Të gjitha</span> <Icon name="arrow" size="sm" />
          </Link>
        </div>
        {s.recent.length ? (
          <ul>
            {s.recent.map((o) => (
              <li key={o.id} className="border-t border-ink/5">
                <Link href={`/admin/porosite/${o.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-6 py-4 transition hover:bg-bone/60">
                  <span className="w-[92px] flex-none text-[13px] font-bold text-rose">{o.number}</span>
                  <span className="min-w-[140px] flex-1">
                    <span className="block text-[15px] font-semibold">{o.name}</span>
                    <span className="block text-[13px] text-mute">
                      {o.city} · {when(o.createdAt)}
                    </span>
                  </span>
                  <StatusPill s={o.status} />
                  <span className="ml-auto text-right font-display text-[18px] font-semibold">{L(o.total)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Empty icon="box" title="Ende pa porosi." text="Sapo të vijë porosia e parë nga dyqani, do ta shihni këtu." />
        )}
      </div>
    </>
  );
}
