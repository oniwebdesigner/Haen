import type { Metadata, Viewport } from "next";
import { display, mobile, sans } from "@/lib/fonts";
import { STORE } from "@/lib/config";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${STORE.name} | ${STORE.tagline}`, template: `%s | ${STORE.name}` },
  description: "Kujdes koreano për lëkurën në Tiranë. Produkte origjinale nga distributorë të autorizuar, me dërgesë po atë ditë.",
};

export const viewport: Viewport = { themeColor: "#fcf7f3" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sq" className={`${display.variable} ${sans.variable} ${mobile.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
