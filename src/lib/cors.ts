const LOCAL_HOSTS = ["localhost", "127.0.0.1", "capacitor"];

/**
 * İzin verilen CORS kökenini döndürür ya da null.
 * Yerel geliştirme kökenleri (herhangi bir porttaki localhost) ve Capacitor
 * kökenleri (https://localhost, capacitor://localhost) varsayılan izinli;
 * üretim kökenleri ADMIN_CORS_ORIGINS (virgülle ayrık) ile eklenebilir.
 */
export function allowedCorsOrigin(origin: string | null): string | null {
  if (!origin) return null;
  const envList = (process.env.ADMIN_CORS_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (envList.includes(origin)) return origin;
  try {
    const url = new URL(origin);
    if (LOCAL_HOSTS.includes(url.hostname)) return origin;
  } catch {
    return null;
  }
  return null;
}

export function isAllowedCorsOrigin(origin: string | null): boolean {
  return allowedCorsOrigin(origin) !== null;
}
