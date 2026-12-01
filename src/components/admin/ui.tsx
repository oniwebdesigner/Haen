import Link from "next/link";
import { Icon } from "@/lib/icons";
import { STATUS_LABEL } from "@/lib/format";

export function PageHead({ eyebrow, title, right }: { eyebrow: string; title: string; right?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-rose">{eyebrow}</p>
        <h1 className="mt-2 font-display text-[clamp(32px,4vw,46px)] font-semibold leading-none">{title}</h1>
      </div>
      {right}
    </div>
  );
}

export function Flash({ ok, err }: { ok?: string; err?: string }) {
  if (!ok && !err) return null;
  return (
    <p className={`pop mt-6 flex items-center gap-3 rounded-2xl px-5 py-4 text-[14px] font-medium ${err ? "bg-blush text-clay" : "bg-[#eaf3ea] text-[#2f6b3a]"}`}>
      <Icon name={err ? "x" : "check"} size="sm" />
      {err || ok}
    </p>
  );
}

const TONE: Record<string, string> = {
  E_RE: "bg-rose text-white",
  KONFIRMUAR: "bg-peach text-cocoa",
  NE_DERGIM: "bg-[#e7e0f5] text-[#4b3b7a]",
  DOREZUAR: "bg-[#e2efe3] text-[#2f6b3a]",
  ANULUAR: "bg-bone text-mute",
};

export function StatusPill({ s }: { s: string }) {
  return <span className={`inline-flex h-7 items-center whitespace-nowrap rounded-full px-3 text-[12px] font-bold ${TONE[s] ?? "bg-bone"}`}>{STATUS_LABEL[s] ?? s}</span>;
}

export function Empty({ icon, title, text, href, cta }: { icon: string; title: string; text: string; href?: string; cta?: string }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-blush text-rose">
        <Icon name={icon} />
      </span>
      <p className="mt-5 font-display text-[24px] font-semibold">{title}</p>
      <p className="mt-1 max-w-[360px] text-[14px] text-soft">{text}</p>
      {href && (
        <Link href={href} className="btn btn-dark mt-6">
          {cta}
        </Link>
      )}
    </div>
  );
}

export const when = (d: Date) =>
  new Intl.DateTimeFormat("sq-AL", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Tirane" }).format(new Date(d));

export type SP = Promise<Record<string, string | string[] | undefined>>;
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
