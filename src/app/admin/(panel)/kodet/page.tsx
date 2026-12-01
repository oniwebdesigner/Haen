import type { Metadata } from "next";
import { listPromos } from "@/lib/repo";
import { Icon } from "@/lib/icons";
import { createPromoAction, deletePromoAction, togglePromoAction } from "@/app/admin/actions";
import { Empty, Flash, PageHead, one, type SP } from "@/components/admin/ui";
import { ConfirmButton, Submit } from "@/components/admin/Client";

export const metadata: Metadata = { title: "Kodet e uljes" };

const day = (d: Date) => new Intl.DateTimeFormat("sq-AL", { day: "numeric", month: "short", year: "numeric" }).format(new Date(d));

export default async function Promos({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const list = await listPromos();
  const now = new Date();
  return (
    <>
      <PageHead eyebrow="Për fushata dhe klientë besnikë" title="Kodet e uljes" />
      <Flash ok={one(sp.ok)} err={one(sp.err)} />
      <div className="mt-8 grid grid-cols-1 gap-4 xl:grid-cols-12">
        <form action={createPromoAction} className="card h-fit space-y-4 p-5 md:p-7 xl:col-span-4">
          <p className="font-display text-[24px] font-semibold">Kod i ri</p>
          <div>
            <label className="lbl">Kodi</label>
            <input name="code" required placeholder="VERA15" className="inp font-bold uppercase tracking-[0.1em]" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="lbl">Ulja (%)</label>
              <input name="percent" type="number" min={1} max={90} required defaultValue={10} className="inp" />
            </div>
            <div>
              <label className="lbl">Përdorime max</label>
              <input name="maxUses" type="number" min={0} placeholder="Pa limit" className="inp" />
            </div>
          </div>
          <div>
            <label className="lbl">Skadon më (opsionale)</label>
            <input name="expiresAt" type="date" className="inp" />
          </div>
          <Submit className="btn btn-dark w-full">
            <Icon name="plus" size="sm" /> Krijo kodin
          </Submit>
        </form>
        <div className="card overflow-hidden xl:col-span-8">
          {list.length ? (
            <ul>
              {list.map((p, k) => {
                const expired = !!p.expiresAt && new Date(p.expiresAt) < now;
                const full = p.maxUses !== null && p.usedCount >= p.maxUses;
                const live = p.active && !expired && !full;
                return (
                  <li key={p.id} className={`flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 md:px-6 ${k ? "border-t border-ink/5" : ""}`}>
                    <span className={`flex h-12 min-w-[64px] items-center justify-center rounded-2xl px-3 font-display text-[20px] font-semibold ${live ? "bg-rose text-white" : "bg-bone text-mute"}`}>{p.percent}%</span>
                    <span className="min-w-[150px] flex-1">
                      <span className="block font-bold tracking-[0.08em]">{p.code}</span>
                      <span className="block text-[13px] text-mute">
                        Përdorur {p.usedCount}
                        {p.maxUses !== null ? ` nga ${p.maxUses}` : " herë"}
                        {p.expiresAt ? ` · skadon ${day(p.expiresAt)}` : ""}
                      </span>
                    </span>
                    {(expired || full) && <span className="rounded-full bg-bone px-3 py-1 text-[12px] font-bold text-mute">{expired ? "Skaduar" : "Mbaruar"}</span>}
                    <form action={togglePromoAction}>
                      <input type="hidden" name="id" value={p.id} />
                      <button title={p.active ? "Çaktivizo" : "Aktivizo"} className={`relative h-7 w-12 rounded-full transition ${p.active ? "bg-rose" : "bg-ink/20"}`}>
                        <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${p.active ? "left-6" : "left-1"}`} />
                      </button>
                    </form>
                    <form action={deletePromoAction}>
                      <input type="hidden" name="id" value={p.id} />
                      <ConfirmButton msg={`Ta fshijmë kodin ${p.code}?`} className="flex h-10 w-10 items-center justify-center rounded-full text-clay hover:bg-blush">
                        <Icon name="trash" size="sm" />
                      </ConfirmButton>
                    </form>
                  </li>
                );
              })}
            </ul>
          ) : (
            <Empty icon="gift" title="Ende pa kode." text="Krijoni kodin e parë, p.sh. për Instagramin ose për klientët besnikë." />
          )}
        </div>
      </div>
    </>
  );
}
