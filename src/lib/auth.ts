import { SignJWT, jwtVerify } from "jose";
import { cookies, headers } from "next/headers";
import { timingSafeEqual } from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

const COOKIE = "nm_admin";
const DEVICE_COOKIE = "nm_device";

function jwtSecret() {
  const s = process.env.AUTH_SECRET || "";
  if (s.length >= 32) return new TextEncoder().encode(s);
  if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET tanımlı değil veya çok kısa (en az 32 karakter gerekli).");
  return new TextEncoder().encode(s || "dev-secret-change-me");
}

export async function getEffectiveDeviceKey(): Promise<string> {
  try {
    const row = await prisma.setting.findUnique({ where: { key: "adminDeviceKey" } });
    if (row && typeof row.value === "string") {
      return row.value.trim();
    }
  } catch {}
  return (process.env.ADMIN_DEVICE_KEY || "").trim();
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

async function cookieSecure() {
  let secure = process.env.NODE_ENV === "production";
  try {
    const h = await headers();
    const proto = (h.get("x-forwarded-proto") || "").split(",")[0]?.trim().toLowerCase();
    const host = (h.get("x-forwarded-host") || h.get("host") || "").toLowerCase();
    const isLocal = host.startsWith("localhost") || host.startsWith("127.");
    secure = proto === "https" || isLocal;
  } catch {}
  return secure;
}

function safeKeyEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export async function isDeviceAuthorized() {
  const key = await getEffectiveDeviceKey();
  if (!key) return process.env.NODE_ENV !== "production"; // dev fallback
  const jar = await cookies();
  const token = jar.get(DEVICE_COOKIE)?.value;
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, jwtSecret());
    return typeof payload.dk === "string" && safeKeyEqual(payload.dk, key);
  } catch {
    return false;
  }
}

export async function authorizeDevice(providedKey: string) {
  const key = await getEffectiveDeviceKey();
  if (!key || !safeKeyEqual(providedKey, key)) return false;
  const token = await new SignJWT({ dk: key, t: "device" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("365d")
    .sign(jwtSecret());
  const jar = await cookies();
  jar.set(DEVICE_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: await cookieSecure(),
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return true;
}

export async function createSession(payload: { id: string; email: string; name: string; tv?: number }) {
  const token = await signSessionToken(payload);
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: await cookieSecure(),
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return token;
}

/** Yalnızca token üretir (mobil uygulama Bearer kullanır, çerez yazmaz). */
export async function signSessionToken(payload: { id: string; email: string; name: string; tv?: number }) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(jwtSecret());
}

export async function clearSession() {
  const jar = await cookies();
  jar.set(COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
}

export async function getSession() {
  const jar = await cookies();
  let token = jar.get(COOKIE)?.value;
  if (!token) {
    // Mobil uygulama: Authorization: Bearer <token>
    const h = await headers();
    const auth = h.get("authorization") || "";
    const m = auth.match(/^Bearer\s+(.+)$/i);
    token = m ? m[1].trim() : undefined;
  }
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, jwtSecret());
    return payload as { id: string; email: string; name: string; tv?: number };
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const deviceOk = await isDeviceAuthorized();
  if (!deviceOk) return null;
  const session = await getSession();
  if (!session) return null;
  const admin = await prisma.admin.findUnique({ where: { id: session.id } });
  if (!admin) return null;
  // Oturum sürümü uyuşmazsa oturum iptal edilmiş demektir (bkz. revoke-sessions).
  if ((session.tv ?? 0) !== (admin.tokenVersion ?? 0)) return null;
  return admin;
}
