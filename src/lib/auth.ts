import "server-only";
import { createHash, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "haen_admin";
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const token = () => sha(`${process.env.ADMIN_PASSWORD ?? ""}:${process.env.AUTH_SECRET ?? "haen"}`);

export async function isAdmin() {
  if (!process.env.ADMIN_PASSWORD) return false;
  const v = (await cookies()).get(COOKIE)?.value;
  return !!v && v === token();
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/hyr");
}

export async function signIn(password: string) {
  const expected = process.env.ADMIN_PASSWORD ?? "";
  if (!expected) return false;
  const a = Buffer.from(sha(password));
  const b = Buffer.from(sha(expected));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  (await cookies()).set(COOKIE, token(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
  return true;
}

export async function signOut() {
  (await cookies()).delete(COOKIE);
}
