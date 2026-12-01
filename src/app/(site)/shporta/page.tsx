import type { Metadata } from "next";
import { CartPage } from "@/components/site/CartPage";

export const metadata: Metadata = { title: "Shporta" };

export default function Page() {
  return <CartPage />;
}
