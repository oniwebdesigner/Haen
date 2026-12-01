import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrder } from "@/lib/repo";
import { Icon } from "@/lib/icons";
import { L, STATUS_LABEL } from "@/lib/format";
import { orderStatusAction } from "@/app/admin/actions";
import { Flash, StatusPill, one, when, type SP } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Porosia" };

const FLOW = ["E_RE", "KONFIRMUAR", "NE_DERGIM", "DOREZUAR"];
const NEXT: Record<string, [string, string]> = {
  E_RE: ["KONFIRMUAR", "Konfirmo porosinë"],
  KONFIRMUAR: ["NE_DERGIM", "Nisu për dërgim"],
  NE_DERGIM: ["DOREZUAR", "Shëno si të dorëzuar"],
};

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: SP }) {
  const o = await getOrder(parseInt((await params).id) || 0);
  if (!o) notFound();
  const sp = await searchParams;
  const step = FLOW.indexOf(o.status);
  const wa = o.phone.replace(/[^\d]/g, "").replace(/^0/, "355");
  const nx = NEXT[o.status];
  const row = (l: string, v: React.ReactNode, c = "") => (
    <div className={`flex justify-between gap-4 py-1.5 text-[15px] ${c}`}>
      <span className="text-soft">{l}</span>
      <span className="text-right">{v}</span>
    </div>
  );
  return (
    <>
      <Link href="/admin/porosite" className="inline-flex items-center gap-2 text-[13px] font-semibold text-soft hover:text-ink">
        <Icon name="larrow" size="sm" /> Të gjitha porositë
      </Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-rose">{when(o.createdAt)}</p>
          <h1 className="mt-2 flex flex-wrap items-center gap-3 font-display text-[clamp(30px,4vw,44px)] font-semibold leading-none">
            {o.number} <StatusPill s={o.status} />
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`tel:${o.phone}`} className="flex h-11 items-center gap-2 rounded-full bg-white px-4 text-[13px] font-bold">
            <Icon name="phone" size="sm" /> Telefono
          </a>
          <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="flex h-11 items-center gap-2 rounded-full bg-white px-4 text-[13px] font-bold">
            <Icon name="chat" size="sm" /> WhatsApp
          </a>
        </div>
      </div>
      <Flash ok={one(sp.ok)} err={one(sp.err)} />

      <div className="card mt-8 p-5 md:p-7">
        {o.status === "ANULUAR" ? (
          <p className="flex items-center gap-3 text-[15px] font-semibold text-mute">
            <Icon name="x" size="sm" /> Kjo porosi është anuluar.
          </p>
        ) : (
          <div className="flex items-center gap-2">
            {FLOW.map((s, k) => (
              <span key={s} className="contents">
                {k > 0 && <span className={`h-[2px] min-w-[8px] flex-1 rounded-full ${k <= step ? "bg-rose" : "bg-ink/10"}`} />}
                <span className="flex flex-none flex-col items-center gap-2 text-center">
                  <span className={`flex h-9 w-9 items-center justify-center rounded-full ${k <= step ? "bg-rose text-white" : "bg-bone text-mute"}`}>
                    <Icon name={k <= step ? "check" : ["box", "check", "truck", "gift"][k]} size="sm" />
                  </span>
                  <span className={`hidden text-[12px] font-bold sm:block ${k <= step ? "text-ink" : "text-mute"}`}>{STATUS_LABEL[s]}</span>
                </span>
              </span>
            ))}
          </div>
        )}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-ink/5 pt-6">
          {nx && (
            <form action={orderStatusAction}>
              <input type="hidden" name="id" value={o.id} />
              <input type="hidden" name="status" value={nx[0]} />
              <button className="btn btn-dark">
                {nx[1]} <Icon name="arrow" size="sm" />
              </button>
            </form>
          )}
          <form action={orderStatusAction} className="flex gap-2">
            <input type="hidden" name="id" value={o.id} />
            <select name="status" defaultValue={o.status} className="inp h-[52px] w-auto rounded-full">
              {Object.entries(STATUS_LABEL).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <button className="h-[52px] rounded-full border border-ink/20 px-5 text-[12px] font-bold uppercase tracking-[0.1em]">Ndrysho</button>
          </form>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="card p-5 md:p-7 lg:col-span-7">
          <p className="font-display text-[22px] font-semibold">Produktet</p>
          <ul className="mt-3">
            {o.items.map((i) => (
              <li key={i.id} className="flex items-center gap-4 border-b border-ink/5 py-4">
                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-blush text-[14px] font-bold text-clay">{i.qty}×</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-rose">{i.brand}</span>
                  {i.productId ? (
                    <Link href={`/admin/produktet/${i.productId}`} className="block font-display text-[17px] font-semibold hover:text-rose">
                      {i.name}
                    </Link>
                  ) : (
                    <span className="block font-display text-[17px] font-semibold">{i.name}</span>
                  )}
                  <span className="text-[13px] text-mute">{L(i.price)} copa</span>
                </span>
                <span className="font-bold">{L(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4">
            {row("Nëntotali", L(o.subtotal))}
            {o.discount > 0 && row(`Ulja ${o.promoCode ?? ""}`, `−${L(o.discount)}`, "font-bold text-rose")}
            {row("Dërgesa", o.shipping ? L(o.shipping) : "Falas")}
            <div className="mt-3 flex items-baseline justify-between border-t border-ink/10 pt-4">
              <span className="font-bold">Totali për t’u arkëtuar</span>
              <span className="font-display text-[32px] font-semibold">{L(o.total)}</span>
            </div>
          </div>
        </div>
        <div className="space-y-4 lg:col-span-5">
          <div className="card p-5 md:p-7">
            <p className="font-display text-[22px] font-semibold">Klienti</p>
            <div className="mt-4 space-y-4 text-[15px]">
              {(
                [
                  ["user", o.name],
                  ["phone", o.phone],
                  ["mail", o.email],
                  ["pin", `${o.address}, ${o.city}`],
                  ["clock", o.slot],
                  ["card", o.payment],
                  ["doc", o.note],
                ] as [string, string | null][]
              )
                .filter(([, v]) => v)
                .map(([i, v]) => (
                  <p key={i} className="flex gap-3">
                    <Icon name={i} size="sm" className="mt-0.5 flex-none text-rose" />
                    <span className="break-words">{v}</span>
                  </p>
                ))}
            </div>
          </div>
          {o.gift && (
            <div className="card bg-blush p-5 md:p-7">
              <p className="flex items-center gap-2 font-display text-[22px] font-semibold">
                <Icon name="gift" className="text-rose" /> Paketim dhuratë
              </p>
              <p className="mt-3 text-[15px] italic text-soft">{o.giftMsg ? `“${o.giftMsg}”` : "Pa mesazh në kartolinë."}</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
