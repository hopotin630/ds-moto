import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "ds_admin_session";

function getPassword(): string {
  return process.env.ADMIN_PASSWORD || "dsmoto";
}

function getSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || "ds-moto-local-secret";
}

export function createAdminToken(): string {
  return createHmac("sha256", getSecret())
    .update(getPassword())
    .digest("hex");
}

export function verifyPassword(password: string): boolean {
  const expected = getPassword();
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function verifyToken(token: string | undefined): boolean {
  if (!token) return false;
  const expected = createAdminToken();
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const jar = await cookies();
  return verifyToken(jar.get(ADMIN_COOKIE)?.value);
}

export async function requireAdmin(): Promise<Response | null> {
  if (await isAdminAuthenticated()) return null;
  return Response.json({ error: "未授權" }, { status: 401 });
}
