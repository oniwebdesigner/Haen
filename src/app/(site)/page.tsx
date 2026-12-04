import Link from "next/link";
import { catalog, brands } from "@/lib/data";
import { Icon } from "@/lib/icons";
import { L, imgUrl } from "@/lib/format";
import { CONCERNS } from "@/lib/content";
import { STORE } from "@/lib/config";
import { Words } from "@/components/site/Words";
import { SectionHead } from "@/components/site/Section";
import { Open } from "@/components/site/Open";
import { HomeProducts } from "@/components/site/HomeProducts";
import { RoutineFinder } from "@/components/site/RoutineFinder";
import { Lab3D } from "@/components/site/Lab3D";
import { LotChecker } from "@/components/site/LotChecker";

export const dynamic = "force-dynamic";

const PERKS: [string, string, string][] = [
  ["cash", "Paguani kur ta merrni", "Cash ose kartë, te dera"],
  ["clock", "E keni po sot", "Në Tiranë, para 14:00"],
  ["gift", "Mostër dhe paketim falas", "Në çdo porosi"],
  ["back", "Kthim pa pyetje", "14 ditë, produkte të pahapura"],
];

export default async function Home() {
  const [products, allBrands] = await Promise.all([catalog(), brands()]);
  const heroPicks = [...products.filter((p) => p.bestseller), ...products.filter((p) => !p.bestseller)].filter((p) => p.images.length).slice(0, 3);
  const brandNames = allBrands.filter((b) => b.count > 0).map((b) => b);
  const half = Math.ceil(brandNames.length / 2);
  const rows = [brandNames.slice(0, half), brandNames.slice(half)].filter((r) => r.length);

  return (
    <>
      {/* hero */}
      <section className="relative -mt-[72px] overflow-hidden bg-[#f8ece5] pt-[72px] md:-mt-[78px] md:pt-[78px]">
        <div className="blob left-[-10%] top-[5%] h-[420px] w-[420px] bg-peach/70" />
        <div className="blob bottom-[-10%] right-[20%] h-[460px] w-[460px] bg-rose/25" style={{ animationDelay: "-6s" }} />
        <div className="blob right-[-5%] top-[10%] h-[320px] w-[320px] bg-blush" style={{ animationDelay: "-10s" }} />
        <div className="relative mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 px-5 pb-12 pt-8 md:min-h-[min(860px,calc(100svh-114px))] md:grid-cols-12 md:gap-12 md:px-12 md:py-16">
          <div className="md:col-span-6">
            <p className="fadein eyebrow" style={{ ["--d" as string]: ".2s" }}>
              <Icon name="shield" size="sm" /> Distributor i autorizuar në Tiranë
            </p>
            <h1 className="mt-5 font-display text-[clamp(40px,6.6vw,88px)] leading-[1.02]">
              <Words text="Origjinale." base={0.2} />
              <br />
              <Words text="E garantuar." base={0.35} />
              <br />
              <span className="text-rose">
                <Words text="Te dera juaj sot." base={0.55} />
              </span>
            </h1>
            <p className="fadein mt-6 max-w-[480px] text-[16px] leading-[1.7] text-soft md:text-[17px]" style={{ ["--d" as string]: "1s" }}>
              Produktet koreane për të cilat flasin të gjithë, të sjella nga distributorët e autorizuar. Pa kopje, pa produkte të skaduara, pa surpriza.
            </p>
            <div className="fadein mt-7 w-full max-w-[480px]" style={{ ["--d" as string]: "1.1s" }}>
              <Open panel="search" className="glass flex h-14 w-full items-center gap-3 rounded-full px-5 text-left text-[15px] text-soft shadow-[0_20px_40px_-30px_rgba(42,28,25,.6)] transition hover:bg-paper">
                <Icon name="search" className="text-rose" />
                <span className="flex-1 truncate">Kërkoni produkt, markë ose shqetësim</span>
                <span className="hidden rounded-full bg-ink px-3 py-1 text-[11px] font-bold text-paper sm:inline">Kërko</span>
              </Open>
            </div>
            <div className="fadein mt-5 flex flex-wrap gap-3" style={{ ["--d" as string]: "1.2s" }}>
              <Link href="/dyqani" className="btn btn-dark max-sm:flex-1">
                Shiko dyqanin <Icon name="arrow" size="sm" />
              </Link>
              <Open panel="quiz" className="btn btn-out max-sm:flex-1">
                <Icon name="leaf" size="sm" /> Kuizi i lëkurës
              </Open>
            </div>
          </div>
          {heroPicks.length > 0 && (
            <div className="grid grid-cols-3 gap-2.5 md:col-span-6 md:h-[600px] md:grid-cols-2 md:grid-rows-2 md:gap-4">
              {heroPicks.map((p, k) => (
                <Link
                  key={p.id}
                  href={`/produkt/${p.slug}`}
                  style={{ ["--d" as string]: `${0.5 + k * 0.15}s` }}
                  className={`up group relative block aspect-[3/4] overflow-hidden rounded-[20px] bg-bone shadow-[0_30px_60px_-36px_rgba(42,28,25,.55)] md:aspect-auto md:rounded-[28px] ${k === 0 ? "md:row-span-2" : ""}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imgUrl(p.images[0])} alt={p.name} className="absolute inset-0 h-full w-full object-cover transition duration-[1.6s] md:group-hover:scale-105" />
                  {k === 0 && (
                    <span className="glass absolute left-2 top-2 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] md:left-4 md:top-4 md:px-3.5 md:py-1.5 md:text-[11px]">
                      <Icon name="crown" size="xs" className="text-rose" /> <span className="hidden sm:inline">Më i shituri</span><span className="sm:hidden">Top</span>
                    </span>
                  )}
                  <span className="glass absolute inset-x-1.5 bottom-1.5 rounded-[14px] px-2.5 py-2 md:inset-x-3 md:bottom-3 md:flex md:items-center md:gap-3 md:rounded-[20px] md:px-4 md:py-3">
                    <span className="min-w-0 md:flex-1">
                      <span className="hidden text-[10px] font-bold uppercase tracking-[0.14em] text-rose md:block">{p.brand}</span>
                      <span className="hidden truncate font-display text-[16px] font-semibold leading-snug md:block">{p.name}</span>
                      <span className="block text-[12px] font-bold md:mt-0.5 md:text-[14px]">{L(p.price)}</span>
                    </span>
                    <span className="hidden h-10 w-10 flex-none items-center justify-center rounded-full bg-ink text-paper transition group-hover:bg-rose md:flex">
                      <Icon name="arrow" size="sm" />
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* përfitimet */}
      <section className="border-b line bg-paper">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-2.5 px-5 py-5 md:grid-cols-4 md:gap-0 md:px-12 md:py-0">
          {PERKS.map(([i, a, b], k) => (
            <div key={a} className={`rv flex flex-col gap-3 rounded-[18px] bg-bone p-4 md:flex-row md:items-center md:gap-4 md:rounded-none md:bg-transparent md:px-8 md:py-8 ${k ? "md:border-l md:line" : ""}`} style={{ ["--d" as string]: `${k * 0.08}s` }}>
              <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-blush text-rose md:h-12 md:w-12">
                <Icon name={i} size="sm" />
              </span>
              <div>
                <p className="text-[14px] font-bold leading-snug md:text-[15px]">{a}</p>
                <p className="mt-0.5 text-[12px] leading-snug text-soft md:text-[13px]">{b}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* produktet */}
      <section id="produktet" className="mx-auto max-w-[1440px] px-5 py-20 md:px-12 md:py-28">
        <SectionHead
          icon="crown"
          eyebrow="Në dyqan tani"
          title="Ato që klientët"
          accent="i blejnë sërish"
          right={
            <Link href="/dyqani" className="rv hidden items-center gap-2 text-[13px] font-bold uppercase tracking-[0.12em] md:flex">
              <span className="uline">Të gjitha produktet</span>
              <Icon name="arrow" size="sm" />
            </Link>
          }
        />
        <HomeProducts products={products} />
        <div className="mt-10 flex justify-center md:hidden">
          <Link href="/dyqani" className="btn btn-dark">
            Të gjitha produktet <Icon name="arrow" size="sm" />
          </Link>
        </div>
      </section>

      {/* markat */}
      {rows.length > 0 && (
        <section className="relative overflow-hidden bg-linear-to-b from-bone to-paper py-20 md:py-24">
          <div className="blob left-[8%] top-[10%] h-[340px] w-[340px] bg-peach/60" />
          <div className="blob bottom-0 right-[10%] h-[300px] w-[300px] bg-rose/30" style={{ animationDelay: "-6s" }} />
          <div className="relative mx-auto max-w-[1440px] px-5 md:px-12">
            <SectionHead center icon="shield" eyebrow="Markat që i besojnë miliona" title="Të gjitha origjinale." accent="Të gjitha në një vend." />
          </div>
          <div className="marqwrap fade-edges relative mt-12 space-y-4">
            {rows.map((row, r) => (
              <div key={r} className={`marq ${r ? "rev" : ""}`}>
                {[0, 1, 2].flatMap((k) =>
                  row.map((b) => (
                    <Link
                      key={`${k}-${b.id}`}
                      href={`/dyqani?marka=${b.slug}`}
                      className="glass flex h-[68px] items-center gap-3 whitespace-nowrap rounded-full px-8 font-display text-[clamp(22px,2.6vw,34px)] font-medium text-ink shadow-[0_10px_30px_-20px_rgba(42,28,25,.5)] transition duration-500 hover:bg-ink hover:text-paper md:h-[84px] md:px-10"
                    >
                      <span className="h-2 w-2 rounded-full bg-rose" />
                      {b.name}
                    </Link>
                  )),
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* shqetësimet */}
      <section id="shqetesimet" className="mx-auto max-w-[1440px] px-5 py-20 md:px-12 md:py-28">
        <SectionHead
          icon="pore"
          eyebrow="Sipas shqetësimit"
          title="Çfarë ju shqetëson?"
          accent="Fillojmë nga aty."
          right={<p className="rv max-w-[360px] text-[16px] leading-relaxed text-soft">Zgjidhni shqetësimin kryesor dhe ju tregojmë vetëm produktet që e trajtojnë.</p>}
        />
        <div className="mt-10 grid grid-cols-2 gap-3 md:mt-12 md:grid-cols-5 md:gap-5">
          {CONCERNS.map(([i, t, d, skin, img], n) => {
            const match = skin ? products.find((p) => p.skin.includes(skin)) : products.find((p) => p.category === "Sytë");
            const pic = match ? imgUrl(match.images[0]) : img;
            const href = skin ? `/dyqani?lekura=${encodeURIComponent(skin)}` : "/dyqani?kategoria=syte";
            const wide = n === CONCERNS.length - 1 && CONCERNS.length % 2 === 1;
            return (
              <Link
                key={t}
                href={href}
                data-concern
                className={`rv lift group relative block overflow-hidden rounded-[22px] bg-bone md:aspect-[3/4] md:rounded-[24px] ${wide ? "col-span-2 aspect-[2/1] md:col-span-1" : "aspect-[3/4]"}`}
                style={{ ["--d" as string]: `${(n % 2) * 0.07}s` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pic} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-[1.6s] md:group-hover:scale-105" />
                <span className="glass absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-rose md:left-4 md:top-4 md:h-11 md:w-11">
                  <Icon name={i} size="sm" />
                </span>
                <span className="glass-dark absolute inset-x-2 bottom-2 rounded-[16px] p-3 text-paper md:inset-x-3 md:bottom-3 md:rounded-[18px] md:p-4">
                  <span className="flex items-center justify-between gap-2">
                    <span className="block font-display text-[15px] font-semibold leading-tight md:text-[19px]">{t}</span>
                    <Icon name="arrow" size="sm" className="flex-none md:hidden" />
                  </span>
                  <span className="mt-1 hidden text-[13px] text-paper/80 md:block">{d}</span>
                  <span className="mt-3 hidden items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] md:flex">
                    Shiko produktet <Icon name="arrow" size="sm" />
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* rutina */}
      <section id="rutina" className="bg-bone">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 px-5 py-20 md:grid-cols-12 md:px-12 md:py-28">
          <div className="md:col-span-4">
            <p className="eyebrow rv">
              <Icon name="leaf" size="sm" /> Rutina juaj
            </p>
            <h2 className="split mt-5 font-display text-[clamp(34px,4.4vw,56px)] leading-[1.04]">
              <Words text="Nuk e dini nga t’ia nisni?" />
              <em className="text-rose">
                <Words text="Na tregoni lëkurën tuaj." base={0.25} />
              </em>
            </h2>
            <p className="rv mt-6 max-w-[380px] text-[16px] leading-[1.8] text-soft">Tre produkte, në rendin e duhur. Kaq mjafton që ta shihni ndryshimin brenda katër javësh.</p>
            <Open panel="quiz" className="rv btn btn-rose mt-8">
              <Icon name="leaf" size="sm" /> Bëni kuizin e lëkurës
            </Open>
            <div className="imgrv mt-10 hidden aspect-[3/4] max-w-[380px] overflow-hidden rounded-[24px] md:block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/ritual.jpg" alt="Aplikimi i esencës mbi lëkurë" className="h-full w-full object-cover" />
            </div>
          </div>
          <div className="md:col-span-7 md:col-start-6">
            <RoutineFinder />
          </div>
        </div>
      </section>

      {/* 3D */}
      <section className="relative overflow-hidden bg-[#f8ece5]">
        <div className="blob left-[30%] top-[20%] h-[420px] w-[420px] bg-peach/70" />
        <div className="blob bottom-[5%] right-[5%] h-[300px] w-[300px] bg-rose/25" style={{ animationDelay: "-8s" }} />
        <div className="relative mx-auto max-w-[1440px] px-5 py-20 md:px-12 md:py-24">
          <Lab3D />
        </div>
      </section>

      {/* origjinaliteti */}
      <section id="origjinaliteti" className="bg-cocoa text-paper">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 md:grid-cols-12">
          <div className="relative min-h-[360px] overflow-hidden md:col-span-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img data-par src="/img/seoul.jpg" alt="Oborr hanok në Seul" className="absolute inset-x-0 -top-[10%] h-[120%] w-full object-cover" />
            <div className="absolute inset-0 bg-linear-to-t from-cocoa/60 to-transparent md:hidden" />
          </div>
          <div className="px-5 py-16 md:col-span-6 md:px-16 md:py-24">
            <p className="eyebrow rv text-peach">
              <Icon name="shield" size="sm" /> Garancia jonë
            </p>
            <h2 className="split mt-5 font-display text-[clamp(34px,4.2vw,54px)] leading-[1.06]">
              <Words text="Në treg ka shumë kopje." />
              <em className="text-peach">
                <Words text="Këtu nuk do të gjeni asnjë." base={0.25} />
              </em>
            </h2>
            <div className="mt-10 space-y-7">
              {[
                ["doc", "Faturë origjine për çdo produkt", "Punojmë vetëm me distributorë të autorizuar. Dokumentet jua tregojmë kur t’i kërkoni."],
                ["scan", "Kod loti i kontrolluar", "Para se të dalë në raft, kontrollojmë kodin, datën e prodhimit dhe paketimin."],
                ["shield", "Paratë mbrapsht", "Nëse vërtetohet se një produkt nuk është origjinal, ju kthejmë paratë e plota."],
              ].map(([i, t, d], k) => (
                <div key={t} className="rv flex gap-5" style={{ ["--d" as string]: `${0.1 + k * 0.1}s` }}>
                  <span className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-paper/10 text-peach">
                    <Icon name={i} />
                  </span>
                  <div>
                    <p className="font-display text-[21px] font-semibold">{t}</p>
                    <p className="mt-1.5 max-w-[440px] text-[15px] leading-relaxed text-paper/75">{d}</p>
                  </div>
                </div>
              ))}
            </div>
            <LotChecker />
          </div>
        </div>
      </section>

      {/* paketimi */}
      <section id="ndihme" className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-12 px-5 py-20 md:grid-cols-12 md:px-12 md:py-28">
        <div className="imgrv tilt relative aspect-[4/5] overflow-hidden rounded-[28px] md:col-span-6" data-tilt>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/packaging.jpg" alt="Kuti dhurate me produkte dhe fjongo" className="h-full w-full object-cover" loading="lazy" />
          <span className="glass absolute bottom-5 left-5 flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-bold">
            <Icon name="gift" size="sm" /> Paketim dhuratë, falas
          </span>
        </div>
        <div className="md:col-span-5 md:col-start-8">
          <p className="eyebrow rv">
            <Icon name="gift" size="sm" /> Hapja e kutisë
          </p>
          <h2 className="split mt-5 font-display text-[clamp(34px,4.4vw,56px)] leading-[1.04]">
            <Words text="Çdo porosi," />
            <em className="text-rose">
              <Words text="e mbështjellë me dorë." base={0.15} />
            </em>
          </h2>
          <p className="rv mt-6 max-w-[460px] text-[16px] leading-[1.8] text-soft">Çdo porosi përgatitet në studio, e kontrolluar një nga një, dhe vjen gati për t’u dhuruar.</p>
          <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              ["gift", "Kuti e fortë", "Që ruhet edhe pasi mbaron produkti."],
              ["leaf", "Letër mëndafshi", "Pa plastikë, pa tepri."],
              ["doc", "Kartolinë me dorë", "Shkruani mesazhin, e shkruajmë ne."],
              ["drop", "Mostër për ju", "Sipas tipit të lëkurës suaj."],
            ].map(([i, t, d], k) => (
              <li key={t} className="rv flex gap-4 rounded-[20px] bg-bone p-5" style={{ ["--d" as string]: `${0.1 + k * 0.07}s` }}>
                <Icon name={i} className="text-rose" />
                <div>
                  <p className="font-bold">{t}</p>
                  <p className="mt-1 text-[14px] text-soft">{d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* klubi */}
      <section className="relative overflow-hidden bg-linear-to-br from-blush via-bone to-paper">
        <div className="blob right-[10%] top-[10%] h-[380px] w-[380px] bg-peach/60" />
        <div className="relative mx-auto max-w-[1440px] px-5 py-20 md:px-12 md:py-28">
          <SectionHead
            icon="crown"
            eyebrow={`${STORE.name} Club`}
            title="Sa më shumë kujdeseni,"
            accent="aq më shumë ju kthehet."
            right={<p className="rv max-w-[380px] text-[16px] leading-[1.8] text-soft">Anëtarësimi është falas. Çdo blerje mbledh pikë që i përdorni si ulje.</p>}
          />
          <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
            {(
              [
                ["leaf", "Anëtar", "Me regjistrimin", ["5% e çdo blerjeje kthehet në pikë", "Mostër shtesë në çdo porosi", "Dhuratë në ditëlindje"]],
                ["drop", "I preferuar", "Pas 20.000 L në vit", ["7% kthim në pikë", "Dërgesë falas gjithmonë", "Akses i hershëm te të rejat"]],
                ["crown", "Atelier", "Pas 50.000 L në vit", ["10% kthim në pikë", "Konsulencë private në studio", "Ftesa për mbrëmjet e lansimit"]],
              ] as [string, string, string, string[]][]
            ).map(([i, t, s, ps], k) => (
              <div key={t} data-tilt className={`rv lift tilt flex flex-col rounded-[28px] p-8 ${k === 2 ? "bg-cocoa text-paper" : "glass"}`} style={{ ["--d" as string]: `${k * 0.1}s` }}>
                <div className="flex items-center justify-between">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-full ${k === 2 ? "bg-peach text-cocoa" : "bg-blush text-rose"}`}>
                    <Icon name={i} />
                  </span>
                  {k === 2 && <span className="rounded-full bg-paper/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-peach">Niveli më i lartë</span>}
                </div>
                <p className="mt-8 font-display text-[32px] font-semibold leading-none">{t}</p>
                <p className={`mt-2 text-[14px] ${k === 2 ? "text-paper/65" : "text-soft"}`}>{s}</p>
                <ul className={`mt-7 space-y-3.5 border-t pt-6 ${k === 2 ? "border-paper/15" : "line"}`}>
                  {ps.map((x) => (
                    <li key={x} className="flex gap-3 text-[15px]">
                      <span className={`mt-1 flex h-5 w-5 flex-none items-center justify-center rounded-full ${k === 2 ? "bg-peach text-cocoa" : "bg-rose text-white"}`}>
                        <Icon name="check" size="xs" />
                      </span>
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="rv mt-12 flex justify-center">
            <Open panel="club" className="btn btn-dark">
              Bëhuni anëtar falas <Icon name="arrow" size="sm" />
            </Open>
          </div>
        </div>
      </section>

      {/* studio */}
      <section className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-5 py-20 md:grid-cols-12 md:px-12 md:py-28">
        <div className="md:order-2 md:col-span-5 md:col-start-8">
          <p className="eyebrow rv">
            <Icon name="pin" size="sm" /> Studio në Tiranë
          </p>
          <h2 className="split mt-5 font-display text-[clamp(34px,4.4vw,56px)] leading-[1.04]">
            <Words text="Ejani, provoni," />
            <em className="text-rose">
              <Words text="pastaj vendosni." base={0.15} />
            </em>
          </h2>
          <p className="rv mt-6 max-w-[440px] text-[16px] leading-[1.8] text-soft">
            Në studio i provoni produktet në lëkurë para se t’i blini, me një nga konsulentet tona pranë. Konsulenca është falas.
          </p>
          <div className="rv mt-8 space-y-2.5">
            {[
              ["pin", "Adresa", STORE.city],
              ["clock", "Orari", STORE.hours],
              ["chat", "WhatsApp", STORE.whatsapp],
            ].map(([i, a, b]) => (
              <div key={a} className="flex items-center gap-4 rounded-[18px] bg-bone px-5 py-4">
                <Icon name={i} size="sm" className="text-rose" />
                <span className="w-24 flex-none text-[12px] font-bold uppercase tracking-[0.1em] text-mute">{a}</span>
                <span className="text-[15px] font-medium">{b}</span>
              </div>
            ))}
          </div>
          <Open panel="visit" className="rv btn btn-dark mt-8">
            Rezervo një vizitë <Icon name="arrow" size="sm" />
          </Open>
        </div>
        <div className="imgrv relative aspect-[4/3] overflow-hidden rounded-[28px] md:order-1 md:col-span-7 md:aspect-auto md:min-h-[560px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/studio.jpg" alt="Studio konsulence me tavolinë travertini" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        </div>
      </section>
    </>
  );
}
