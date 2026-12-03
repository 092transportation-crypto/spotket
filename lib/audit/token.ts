/** Signed, compressed copy of an audit result: the report form sends it back so the email matches what was shown. */
import { createHmac, timingSafeEqual } from "node:crypto";
import { deflateRawSync, inflateRawSync } from "node:zlib";
import type { AuditResult } from "./run";
import type { CompetitorRow } from "./competitors";

export type SealedAudit = { result: AuditResult; competitors: CompetitorRow[] };

const secret = () => process.env.SESSION_SECRET || process.env.CRON_SECRET || "";
const sign = (body: string) => createHmac("sha256", `audit:${secret()}`).update(body).digest("base64url");

export function seal(payload: unknown, ttlMs = 24 * 60 * 60_000): string | null {
  if (!secret()) return null;
  const body = deflateRawSync(Buffer.from(JSON.stringify({ p: payload, exp: Date.now() + ttlMs }))).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function unseal<T>(token: unknown): T | null {
  if (typeof token !== "string" || !secret() || token.length > 200_000) return null;
  const [body, mac] = token.split(".");
  if (!body || !mac) return null;
  const want = Buffer.from(sign(body));
  const got = Buffer.from(mac);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  try {
    const d = JSON.parse(inflateRawSync(Buffer.from(body, "base64url")).toString());
    return d.exp > Date.now() ? (d.p as T) : null;
  } catch {
    return null;
  }
}
