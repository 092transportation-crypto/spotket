/**
 * Admin session auth: a stateless, HMAC-signed cookie (no session store,
 * no auth dependency). The cookie value is `${expiry}.${hmac}` where hmac =
 * HMAC-SHA256(SESSION_SECRET, "admin." + expiry) — forging it requires
 * knowing SESSION_SECRET. Verified in proxy.ts on every /admin and
 * /api/admin/* request, server-side only.
 */
import { createHash, createHmac, scryptSync, timingSafeEqual } from "crypto";

export const SESSION_COOKIE = "spotket_admin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function sign(expiry: number): string {
  const secret = process.env.SESSION_SECRET || "";
  return createHmac("sha256", secret).update(`admin.${expiry}`).digest("hex");
}

/** Returns the cookie value to set after a successful password check. */
export function createSessionToken(): string {
  const expiry = Date.now() + SESSION_TTL_MS;
  return `${expiry}.${sign(expiry)}`;
}

/** Verifies a session cookie value. False on missing/malformed/expired/forged. */
export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token || !process.env.SESSION_SECRET) return false;
  const [expiryStr, mac] = token.split(".");
  const expiry = Number(expiryStr);
  if (!expiry || !mac || Date.now() > expiry) return false;
  const expectedMac = sign(expiry);
  const a = Buffer.from(mac);
  const b = Buffer.from(expectedMac);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/**
 * Admin password check.
 *   ADMIN_DASHBOARD_PASSWORD_HASH  scrypt:N:r:p:<salt b64url>:<hash b64url>
 *                                  (preferred; set with `node scripts/set-admin-password.mjs`)
 *   ADMIN_DASHBOARD_PASSWORD       plain-text fallback (legacy), only if no hash is set
 * The hash uses ":" separators because Next.js expands "$" inside .env files.
 */
export function checkAdminPassword(submitted: string): boolean {
  if (!submitted) return false;
  const stored = process.env.ADMIN_DASHBOARD_PASSWORD_HASH;
  if (stored) {
    const m = stored.match(/^scrypt:(\d+):(\d+):(\d+):([\w-]+):([\w-]+)$/);
    if (!m) return false;
    const [, N, r, p, salt, hash] = m;
    const expected = Buffer.from(hash, "base64url");
    const actual = scryptSync(submitted, Buffer.from(salt, "base64url"), expected.length, {
      N: Number(N),
      r: Number(r),
      p: Number(p),
      maxmem: 128 * Number(N) * Number(r) * 2,
    });
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  }
  const legacy = process.env.ADMIN_DASHBOARD_PASSWORD;
  if (!legacy) return false;
  // Compare digests so the check doesn't reveal the password's length.
  const a = createHash("sha256").update(submitted).digest();
  const b = createHash("sha256").update(legacy).digest();
  return timingSafeEqual(a, b);
}

/** Verifies the Authorization header Vercel Cron sends when CRON_SECRET is set. */
export function verifyCronAuth(authHeader: string | null): boolean {
  const expected = process.env.CRON_SECRET;
  if (!expected) return false;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return false;
  const token = authHeader.slice("Bearer ".length);
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
