"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/lib/icons";
import { L, imgUrl } from "@/lib/format";
import { CITIES, PAYMENTS, SLOTS } from "@/lib/content";
import { STORE } from "@/lib/config";
import { useStore } from "./Store";
import { Words } from "./Words";

type F = Record<string, string>;

function Field({ k, label, ph, icon, type = "text", req, f, set, bad }: { k: string; label: string; ph: string; icon: string; type?: string; req?: boolean; f: F; set: (k: string, v: string) => void; bad?: boolean }) {
  return (
    <label className={`fld ${bad ? "bad" : ""}`} style={{ ["--pad" as string]: "32px" }}>
      <span className="fi">
        <Icon name={icon} size="sm" />
      </span>
      <input
        type={type}
        value={f[k] ?? ""}
        onChange={(e) => set(k, e.target.value)}
        placeholder={ph}
        required={req}
        pattern={type === "tel" ? "[+0-9 ]{9,}" : undefined}
        autoComplete={({ name: "name", phone: "tel", email: "email", address: "street-address" } as Record<string, string>)[k] ?? "off"}
      />
      <span className="fl">{label}</span>
      {(req || type === "email") && (
        <span className="ok">
          <Icon name="check" size="sm" />
        </span>
      )}
    </label>
  );
}

function Block({ i, t, s, k, children }: { i: string; t: string; s: string; k: number; children: React.ReactNode }) {
return (
  <div className="rv mt-6 rounded-[28px] border line bg-white/60 p-5 md:p-8" style={{ ["--d" as string]: `${k * 0.08}s` }}>
    <div className="flex items-start gap-4">
      <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-blush text-rose">
        <Icon name={i} size="sm" />
      </span>
      <div>
        <p className="font-display text-[23px] font-semibold leading-tight md:text-[26px]">{t}</p>
        <p className="mt-1 text-[14px] text-soft">{s}</p>
      </div>
    </div>
    <div className="mt-6 space-y-5">{children}</div>
  </div>
);
}

export function Checkout() {
  const { cart, byId, totals, gift, clearCart } = useStore();
  const [f, setF] = useState<F>({});
  const [city, setCity] = useState("Tiranë");
  const [slot, setSlot] = useState(SLOTS[1]);
  const [pay, setPay] = useState(PAYMENTS[0][0]);
  const [promo, setPromo] = useState({ code: "", percent: 0, msg: "" });
  const [bad, setBad] = useState<string[]>([]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<null | { number: string; total: number; name: string; city: string; slot: string }>(null);

  const set = (k: string, v: string) => {
    setF((x) => ({ ...x, [k]: v }));
    setBad((b) => b.filter((x) => x !== k));
  };
  const disc = Math.round((totals.sub * promo.percent) / 100);
  const total = totals.sub - disc + totals.ship;
  const steps: [string, string, boolean][] = [
    ["user", "Kontakti", !!(f.name && f.phone)],
    ["pin", "Adresa", !!f.address],
    ["card", "Pagesa", !!(f.name && f.phone && f.address)],
  ];

  const applyPromo = async () => {
    const code = (f.promo ?? "").trim();
    if (!code) return setPromo({ code: "", percent: 0, msg: "Shkruani një kod uljeje." });
    try {
      const r = await fetch("/api/promo", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) });
      const j = (await r.json()) as { percent: number };
      setPromo(j.percent ? { code: code.toUpperCase(), percent: j.percent, msg: `Kodi u aplikua. Kurseni ${j.percent}%.` } : { code: "", percent: 0, msg: "Ky kod nuk është i vlefshëm." });
    } catch {
      setPromo({ code: "", percent: 0, msg: "Nuk u lidhëm dot. Provoni sërish." });
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const miss = ["name", "phone", "address"].filter((k) => !(f[k] ?? "").trim());
    if (miss.length) {
      setBad(miss);
      setErr("Plotësoni emrin, telefonin dhe adresën që ta dërgojmë porosinë.");
      document.querySelector<HTMLInputElement>(".fld.bad input")?.focus();
      return;
    }
    setBusy(true);
    setErr("");
    try {
      const r = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: f.name,
          phone: f.phone,
          email: f.email,
          city,
          address: f.address,
          note: f.note,
          slot: city === "Tiranë" ? slot : "",
          payment: pay,
          gift,
          giftMsg: gift ? f.giftMsg : "",
          promoCode: promo.code,
          items: cart,
        }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Porosia nuk u dërgua.");
      setDone({ number: j.number, total: j.total, name: (f.name ?? "").split(" ")[0], city, slot });
      clearCart();
      scrollTo(0, 0);
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Porosia nuk u dërgua. Provoni sërish.");
    } finally {
      setBusy(false);
    }
  };

  if (done)
    return (
      <section className="mx-auto flex max-w-[760px] flex-col items-center px-5 py-20 text-center md:py-28">
        <span className="pop flex h-24 w-24 items-center justify-center rounded-full bg-rose text-white">
          <Icon name="check" size="lg" />
        </span>
        <h1 className="mt-10 font-display text-[clamp(36px,6vw,64px)] leading-[1.05]">
          <Words text={`Faleminderit, ${done.name || "porosia u mor"}.`} />
        </h1>
        <p className="fadein mx-auto mt-7 max-w-[520px] text-[17px] leading-[1.8] text-soft" style={{ ["--d" as string]: ".6s" }}>
          Porosia juaj po përgatitet me dorë në studio. Do t’ju telefonojmë brenda 30 minutave për të konfirmuar adresën. Paguani <strong className="text-ink">{L(done.total)}</strong> kur ta merrni.
        </p>
        <div className="fadein mt-10 grid w-full grid-cols-1 gap-3 text-left sm:grid-cols-3" style={{ ["--d" as string]: ".9s" }}>
          {[
            ["check", "Porosia u konfirmua", "Tani"],
            ["gift", "Përgatitet me dorë", "Brenda 2 orëve"],
            ["truck", "Te dera juaj", done.city === "Tiranë" ? done.slot : "1 deri 2 ditë"],
          ].map(([i, a, b], k) => (
            <div key={a} className={`rounded-[20px] p-5 ${k === 0 ? "bg-blush" : "bg-bone"}`}>
              <Icon name={i} className={k === 0 ? "text-rose" : "text-mute"} />
              <p className="mt-3 font-bold">{a}</p>
              <p className="text-[14px] text-soft">{b}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 text-[14px] text-mute">Numri i porosisë: {done.number}</p>
        <Link href="/" className="btn btn-out mt-8">
          Kthehu në kreu
        </Link>
      </section>
    );

  if (!cart.length)
    return (
      <section className="mx-auto flex max-w-[760px] flex-col items-center px-5 py-24 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-blush text-rose">
          <Icon name="bag" size="lg" />
        </span>
        <p className="mt-6 font-display text-[30px] font-semibold">Shporta është bosh.</p>
        <Link href="/dyqani" className="btn btn-dark mt-8">
          Shiko produktet <Icon name="arrow" size="sm" />
        </Link>
      </section>
    );

  const fp = { f, set };

  return (
    <>
      <div className="border-b line">
        <div className="mx-auto flex max-w-[560px] items-center gap-2 px-5 py-4 md:max-w-[1240px] md:px-12">
          {steps.map(([i, l, ok], k) => (
            <span key={l} className="contents">
              {k > 0 && <span className="h-px min-w-[10px] flex-1 bg-ink/15 md:max-w-[64px]" />}
              <span className={`flex flex-none items-center gap-1.5 text-[12px] font-bold sm:gap-2.5 sm:text-[13px] ${ok ? "text-rose" : "text-mute"}`}>
                <span className={`flex h-7 w-7 items-center justify-center rounded-full border transition sm:h-8 sm:w-8 ${ok ? "border-rose bg-rose text-white" : "border-ink/20"}`}>
                  <Icon name={ok ? "check" : i} size="sm" />
                </span>
                {l}
              </span>
            </span>
          ))}
        </div>
      </div>
      <section className="mx-auto grid max-w-[1240px] grid-cols-1 gap-10 px-5 pb-24 pt-10 md:px-12 lg:grid-cols-12">
        <form onSubmit={submit} noValidate className="lg:col-span-7">
          <h1 className="font-display text-[clamp(38px,5vw,60px)] leading-none">
            <Words text="Edhe një hap." />
          </h1>
          <div className="fadein mt-5 flex flex-wrap gap-2" style={{ ["--d" as string]: ".4s" }}>
            {[
              ["user", "Pa llogari"],
              ["cash", "Pa pagesë tani"],
              ["back", "Anulim falas"],
            ].map(([i, l]) => (
              <span key={l} className="flex items-center gap-2 rounded-full bg-bone px-3.5 py-2 text-[13px] font-semibold">
                <Icon name={i} size="sm" /> {l}
              </span>
            ))}
          </div>
          <Block i="user" t="Kush e merr porosinë" s="Ju telefonojmë vetëm për të konfirmuar dorëzimin." k={0}>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field k="name" label="Emri dhe mbiemri" ph="Arta Hoxha" icon="user" req bad={bad.includes("name")} {...fp} />
              <Field k="phone" label="Telefoni" ph="069 000 0000" icon="phone" type="tel" req bad={bad.includes("phone")} {...fp} />
            </div>
            <Field k="email" label="Email, për faturën (opsional)" ph="arta@email.com" icon="mail" type="email" {...fp} />
          </Block>
          <Block i="pin" t="Ku ta sjellim" s="Dërgojmë në të gjithë Shqipërinë." k={1}>
            <label className="fld" style={{ ["--pad" as string]: "32px" }}>
              <span className="fi">
                <Icon name="pin" size="sm" />
              </span>
              <select value={city} onChange={(e) => setCity(e.target.value)} className="appearance-none">
                {CITIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <span className="fl">Qyteti</span>
              <Icon name="chev" size="sm" className="text-mute" />
            </label>
            <Field k="address" label="Adresa e plotë" ph="Rruga, pallati, kati" icon="pin" req bad={bad.includes("address")} {...fp} />
            <Field k="note" label="Shënim për korrierin (opsional)" ph="P.sh. telefononi kur të jeni poshtë" icon="doc" {...fp} />
            {city === "Tiranë" ? (
              <div>
                <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-rose">Orari i dorëzimit</p>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {SLOTS.map((s) => (
                    <button type="button" key={s} onClick={() => setSlot(s)} className={`flex items-center gap-2.5 rounded-[14px] border px-4 py-3.5 text-left text-[14px] transition ${slot === s ? "border-rose bg-blush font-bold" : "line hover:border-ink/40"}`}>
                      <Icon name="clock" size="sm" className={slot === s ? "text-rose" : "text-mute"} />
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="flex items-center gap-3 rounded-[16px] bg-blush px-5 py-4 text-[14px]">
                <Icon name="truck" size="sm" className="text-rose" />
                Dërgesa në {city} arrin brenda një deri dy ditëve pune.
              </p>
            )}
          </Block>
          <Block i="card" t="Si dëshironi të paguani" s="Asnjë pagesë nuk merret para se ta keni porosinë në dorë." k={2}>
            {PAYMENTS.map(([n, d, i]) => (
              <label key={n} className={`flex cursor-pointer items-center gap-4 rounded-[18px] border px-4 py-4 transition ${pay === n ? "border-rose bg-blush/60" : "line hover:border-ink/40"}`}>
                <input type="radio" name="pay" checked={pay === n} onChange={() => setPay(n)} className="sr-only" />
                <span className={`flex h-5 w-5 flex-none items-center justify-center rounded-full border-2 ${pay === n ? "border-rose" : "border-ink/25"}`}>{pay === n && <span className="h-2.5 w-2.5 rounded-full bg-rose" />}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-bold">{n}</span>
                  <span className="mt-0.5 block text-[13px] text-soft">{d}</span>
                </span>
                <Icon name={i} className={pay === n ? "text-rose" : "text-mute"} />
              </label>
            ))}
            {gift && <Field k="giftMsg" label="Mesazhi në kartolinë (opsional)" ph="Gëzuar ditëlindjen, Arta" icon="gift" {...fp} />}
          </Block>
          {err && (
            <p className="mt-6 flex items-center gap-2.5 rounded-[16px] bg-blush px-5 py-4 text-[14px] font-medium text-clay">
              <Icon name="x" size="sm" /> {err}
            </p>
          )}
          <button disabled={busy} className="btn btn-dark mt-6 h-[60px] w-full text-[13px]">
            <Icon name="lock" size="sm" /> {busy ? "Duke dërguar..." : `Konfirmo, ${L(total)}`}
          </button>
          <p className="mt-4 text-center text-[14px] text-soft">Preferoni me mesazh? WhatsApp {STORE.whatsapp}</p>
        </form>
        <aside className="lg:col-span-5 lg:col-start-8 xl:col-span-4 xl:col-start-9">
          <div className="lg:sticky lg:top-28">
            <div className="rounded-[28px] bg-bone p-6">
              <p className="flex items-center justify-between font-display text-[24px] font-semibold">
                Porosia juaj <span className="font-sans text-[13px] font-bold text-mute">{totals.count} produkte</span>
              </p>
              <ul className="mt-3">
                {cart.map((l) => {
                  const p = byId(l.id);
                  if (!p) return null;
                  return (
                    <li key={l.id} className="flex items-center gap-3 border-b border-ink/10 py-3.5">
                      <span className="relative flex-none">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={imgUrl(p.images[0])} alt={p.name} className="h-[68px] w-[54px] rounded-xl object-cover" />
                        <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-rose text-[10px] font-bold text-white">{l.qty}</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-rose">{p.brand}</span>
                        <span className="block font-display text-[15px] font-semibold leading-snug">{p.name}</span>
                      </span>
                      <p className="whitespace-nowrap text-[14px] font-bold">{L(p.price * l.qty)}</p>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-5 flex gap-2">
                <label className="fld min-w-0 flex-1" style={{ height: 52, ["--pad" as string]: "28px" }}>
                  <span className="fi">
                    <Icon name="tag" size="sm" />
                  </span>
                  <input value={f.promo ?? ""} onChange={(e) => set("promo", e.target.value)} placeholder="HAEN10" className="uppercase" />
                  <span className="fl">Kodi i uljes</span>
                </label>
                <button type="button" onClick={applyPromo} className="h-[52px] flex-none rounded-full border border-ink px-5 text-[12px] font-bold uppercase tracking-[0.12em] transition hover:bg-ink hover:text-paper">
                  Apliko
                </button>
              </div>
              <p className={`mt-2 min-h-[20px] text-[13px] font-medium ${promo.percent ? "text-rose" : "text-clay"}`}>{promo.msg}</p>
              <div className="mt-2 space-y-2.5 text-[15px]">
                <div className="flex justify-between">
                  <span className="text-soft">Nëntotali</span>
                  <span>{L(totals.sub)}</span>
                </div>
                {disc > 0 && (
                  <div className="flex justify-between font-bold text-rose">
                    <span>Ulja {promo.code}</span>
                    <span>−{L(disc)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-soft">Dërgesa</span>
                  <span>{totals.ship ? L(totals.ship) : "Falas"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-soft">Mostër dhuratë</span>
                  <span>E përfshirë</span>
                </div>
                {gift && (
                  <div className="flex justify-between">
                    <span className="text-soft">Paketim dhuratë</span>
                    <span>Falas</span>
                  </div>
                )}
              </div>
              <div className="mt-5 flex items-baseline justify-between border-t border-ink/10 pt-5">
                <span className="font-bold">Totali</span>
                <span className="font-display text-[36px] font-semibold leading-none">{L(total)}</span>
              </div>
            </div>
            <div className="mt-4 space-y-3 rounded-[24px] border line p-6 text-[14px] text-soft">
              {[
                ["shield", "Çdo produkt origjinal, me faturë nga distributori."],
                ["back", "Kthim brenda 14 ditëve për produkte të pahapura."],
                ["lock", "Të dhënat tuaja përdoren vetëm për këtë porosi."],
              ].map(([i, x]) => (
                <p key={i} className="flex gap-3">
                  <Icon name={i} size="sm" className="text-rose" />
                  {x}
                </p>
              ))}
            </div>
          </div>
        </aside>
      </section>
    </>
  );
}
