import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { STORE } from "@/lib/config";
import { LoginForm } from "@/components/admin/Login";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Hyrja në panel", robots: { index: false } };

export default async function Login() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="grid min-h-svh grid-cols-1 bg-paper lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/hero.jpg" alt="" className="kb absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-cocoa/80 via-cocoa/20 to-transparent" />
        <div className="absolute bottom-12 left-12 right-12 text-paper">
          <p className="font-display text-[44px] leading-[1.05]">
            Çdo produkt, çdo porosi, <em className="text-peach">në një vend.</em>
          </p>
        </div>
      </div>
      <div className="relative flex items-center justify-center overflow-hidden px-6 py-16">
        <div className="blob right-[-10%] top-[-10%] h-[360px] w-[360px] bg-peach/60" />
        <div className="relative w-full max-w-[400px]">
          <Link href="/" className="font-display text-[30px] font-semibold tracking-[0.3em]">
            {STORE.name}
          </Link>
          <p className="mt-10 text-[12px] font-bold uppercase tracking-[0.16em] text-rose">Paneli i administrimit</p>
          <h1 className="mt-3 font-display text-[44px] leading-none">Mirë se erdhët.</h1>
          <p className="mt-4 text-[15px] text-soft">Shkruani fjalëkalimin që keni vendosur te skedari .env.</p>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
