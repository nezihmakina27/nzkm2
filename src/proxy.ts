import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { isAllowedOriginHost } from "@/lib/csrf";
import { allowedCorsOrigin, isAllowedCorsOrigin } from "@/lib/cors";

const MUTATING = new Set(["POST", "PUT", "PATCH", "DELETE"]);

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

function getIp(req: NextRequest) {
  return (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
    req.headers.get("x-real-ip") || "local";
}

function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    // lazy cleanup
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) { if (v.resetAt <= now) buckets.delete(k); }
    }
    return null;
  }
  b.count += 1;
  if (b.count > limit) {
    const retry = Math.max(1, Math.ceil((b.resetAt - now) / 1000));
    return retry;
  }
  return null;
}

function withCors(res: NextResponse, corsOrigin: string | null) {
  if (corsOrigin) {
    res.headers.set("Access-Control-Allow-Origin", corsOrigin);
    res.headers.set("Access-Control-Allow-Credentials", "true");
    res.headers.set("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
    res.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-API-Key");
    res.headers.set("Access-Control-Max-Age", "86400");
    res.headers.append("Vary", "Origin");
  }
  return res;
}

function forbidden(corsOrigin: string | null) {
  return withCors(NextResponse.json({ error: "İstek doğrulanamadı." }, { status: 403 }), corsOrigin);
}

function tooMany(corsOrigin: string | null, retry: number) {
  const res = withCors(NextResponse.json({ error: "Çok fazla istek. Lütfen biraz bekleyin." }, { status: 429 }), corsOrigin);
  res.headers.set("Retry-After", String(retry));
  return res;
}

async function hasValidSessionCookie(req: NextRequest) {
  const token = req.cookies.get("nm_admin")?.value;
  if (!token) return false;
  const secret = process.env.AUTH_SECRET || "";
  if (process.env.NODE_ENV === "production" && secret.length < 32) return false;
  try {
    await jwtVerify(token, new TextEncoder().encode(secret.length >= 32 ? secret : (secret || "dev-secret-change-me")));
    return true;
  } catch {
    return false;
  }
}

export default async function proxy(req: NextRequest) {
  const origin = req.headers.get("origin");
  const corsOrigin = allowedCorsOrigin(origin);
  const ip = getIp(req);
  const path = req.nextUrl.pathname;

  // Orijinal upload dosyalari public degil (dogrulanmis admin JWT gerekli)
  if (path.startsWith("/uploads/originals/")) {
    if (!(await hasValidSessionCookie(req))) {
      return new NextResponse("Not Found", { status: 404 });
    }
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    res.headers.set("Cache-Control", "private, no-store");
    res.headers.set("x-pathname", path);
    return res;
  }

  // Hotlink ve dogrudan sekmede resim indirme korumasi (/uploads/*)
  if (path.startsWith("/uploads/")) {
    const referer = req.headers.get("referer");
    const fetchDest = (req.headers.get("sec-fetch-dest") || "").toLowerCase();
    const forwarded = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
    const allowedHosts = [req.nextUrl.host, forwarded ?? "", "nezihmakina27.com", "www.nezihmakina27.com", "localhost:3000", "127.0.0.1:43891"];

    // Baska bir siteden hotlink (Referer baska domain ise) engelle
    if (referer && !isAllowedOriginHost(referer, allowedHosts)) {
      return new NextResponse("Forbidden", { status: 403 });
    }
    // Tarayici adres cubugundan dogrudan resim acma girisimini engelle (admin haric)
    if (fetchDest === "document" && !(await hasValidSessionCookie(req))) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noimageindex");
    res.headers.set("x-pathname", path);
    return res;
  }

  // Sayfa rotalarında sadece pathname header'ı ekle (rate-limit/CSRF API'ye özeldir)
  const isApi = path.startsWith("/api/");
  if (!isApi) {
    const res = NextResponse.next();
    res.headers.set("x-pathname", path);
    return res;
  }

  if (req.method === "OPTIONS" && corsOrigin) {
    return withCors(new NextResponse(null, { status: 204 }), corsOrigin);
  }

  // Rate limits (ard arda gelen istekleri engelle)
  const isAuth = path.startsWith("/api/auth/login");
  const isMarket = path.startsWith("/api/market-rates") || path.startsWith("/api/binance-markets") || path.startsWith("/api/harem-altin");
  const isMutating = MUTATING.has(req.method);
  const limit = isAuth ? 15 : isMutating ? 60 : isMarket ? 600 : 180;
  const windowMs = 60_000;
  const key = `${ip}:${isAuth ? "auth" : isMutating ? "mut" : isMarket ? "market" : "read"}`;
  const retry = rateLimit(key, limit, windowMs);
  if (retry) return tooMany(corsOrigin, retry);

  if (!isMutating) return withCors(NextResponse.next(), corsOrigin);

  // Harici /api/v1/* istekleri API anahtari veya Bearer token ile kendi yetki kontrolunu yapar
  if (path.startsWith("/api/v1/") && (req.headers.get("x-api-key") || req.headers.get("authorization") || req.nextUrl.searchParams.has("apiKey") || req.nextUrl.searchParams.has("api_key"))) {
    return withCors(NextResponse.next(), corsOrigin);
  }

  const candidate = origin ?? req.headers.get("referer");
  const forwarded = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const sameHost = isAllowedOriginHost(candidate, [req.nextUrl.host, forwarded ?? ""]);
  if (!sameHost && !isAllowedCorsOrigin(candidate)) return forbidden(corsOrigin);

  return withCors(NextResponse.next(), corsOrigin);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
