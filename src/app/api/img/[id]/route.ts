import { getImage } from "@/lib/repo";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = parseInt((await params).id);
  if (!id) return new Response("Not found", { status: 404 });
  const img = await getImage(id);
  if (!img) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(img.data), {
    headers: { "content-type": img.mime, "cache-control": "public, max-age=31536000, immutable" },
  });
}
