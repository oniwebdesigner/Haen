import { NextResponse } from "next/server";
import { createOrder } from "@/lib/repo";
import type { OrderInput } from "@/lib/types";

const s = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ error: "Kërkesë e pavlefshme." }, { status: 400 });
  }
  const items = Array.isArray(b.items)
    ? (b.items as { id: unknown; qty: unknown }[])
        .map((i) => ({ id: Number(i.id), qty: Math.min(20, Math.max(1, Math.floor(Number(i.qty) || 0))) }))
        .filter((i) => Number.isInteger(i.id) && i.id > 0)
        .slice(0, 50)
    : [];
  const input: OrderInput = {
    name: s(b.name, 120),
    phone: s(b.phone, 40),
    email: s(b.email, 160) || undefined,
    city: s(b.city, 60),
    address: s(b.address, 300),
    note: s(b.note, 500) || undefined,
    slot: s(b.slot, 60) || undefined,
    payment: s(b.payment, 60),
    gift: b.gift === true,
    giftMsg: s(b.giftMsg, 300) || undefined,
    promoCode: s(b.promoCode, 40) || undefined,
    items,
  };
  if (!input.name || !input.phone || !input.address || !input.city) return NextResponse.json({ error: "Plotësoni emrin, telefonin dhe adresën." }, { status: 400 });
  if (!/^[+0-9 ()-]{9,}$/.test(input.phone)) return NextResponse.json({ error: "Numri i telefonit nuk duket i saktë." }, { status: 400 });
  if (!items.length) return NextResponse.json({ error: "Shporta është bosh." }, { status: 400 });
  try {
    const r = await createOrder(input);
    return NextResponse.json(r);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Porosia nuk u dërgua." }, { status: 400 });
  }
}
