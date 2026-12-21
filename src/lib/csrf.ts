/**
 * Origin/Referer adayının izinli hostlardan birine ait olup olmadığını doğrular.
 * Aday yoksa (tarayıcı dışı istek) true döner; "null" ve çözülemeyen değerler reddedilir.
 */
export function isAllowedOriginHost(candidate: string | null, allowedHosts: string[]): boolean {
  if (!candidate) return true;
  if (candidate === "null") return false;
  let host: string;
  try {
    host = new URL(candidate).host;
  } catch {
    return false;
  }
  return allowedHosts.some((h) => h && h === host);
}
