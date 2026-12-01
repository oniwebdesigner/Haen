import { NextResponse } from "next/server";
import { checkPromo } from "@/lib/repo";

export async function POST(req: Request) {
  try {
    const { code } = (await req.json()) as { code?: string };
    return NextResponse.json({ percent: await checkPromo(String(code ?? "").slice(0, 40)) });
  } catch {
    return NextResponse.json({ percent: 0 });
  }
}
