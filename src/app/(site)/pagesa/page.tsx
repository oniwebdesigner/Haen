import type { Metadata } from "next";
import { Checkout } from "@/components/site/Checkout";

export const metadata: Metadata = { title: "Pagesa" };

export default function Page() {
  return <Checkout />;
}
