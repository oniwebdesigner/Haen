import Link from "next/link";
import { STORE } from "@/lib/config";

export default function NotFound() {
  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-paper px-6 text-center">
      <div className="blob left-[10%] top-[15%] h-[360px] w-[360px] bg-peach/60" />
      <div className="blob bottom-[10%] right-[10%] h-[300px] w-[300px] bg-rose/25" />
      <div className="relative">
        <Link href="/" className="logo font-display text-[26px] font-semibold tracking-[0.3em]">
          {STORE.name}
        </Link>
        <h1 className="mt-10 font-display text-[clamp(44px,8vw,96px)] leading-none">
          Kjo faqe <em className="text-rose">nuk ekziston.</em>
        </h1>
        <p className="mx-auto mt-6 max-w-[420px] text-[16px] text-soft">Ndoshta produkti është hequr ose adresa është shkruar gabim.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/dyqani" className="btn btn-dark">
            Shiko dyqanin
          </Link>
          <Link href="/" className="btn btn-out">
            Kreu
          </Link>
        </div>
      </div>
    </main>
  );
}
