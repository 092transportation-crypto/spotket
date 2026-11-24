import type { NextRequest } from "next/server";
import { leadByUnsubscribeToken, suppressEmail } from "@/lib/outreach/db";

export const dynamic = "force-dynamic";

/**
 * Public, no login. Both GET (the link in the email body) and POST (RFC 8058
 * one-click from Gmail/Yahoo/Apple Mail via the List-Unsubscribe-Post header)
 * unsubscribe immediately — no confirmation step, no form. The address goes
 * on outreach_suppressions and is never contacted again.
 */
async function unsubscribe(token: string | null): Promise<"ok" | "invalid" | "error"> {
  if (!token || !/^[a-f0-9]{16,128}$/i.test(token)) return "invalid";
  try {
    const lead = await leadByUnsubscribeToken(token);
    if (!lead) return "invalid";
    if (lead.email) await suppressEmail(lead.email);
    return "ok";
  } catch (err) {
    console.error("unsubscribe failed:", (err as Error).message);
    return "error";
  }
}

function page(title: string, message: string, status: number): Response {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title></head>
<body style="font-family:Arial,Helvetica,sans-serif;background:#f6f7f9;color:#111;margin:0;padding:48px 16px;">
<div style="max-width:480px;margin:0 auto;background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:28px;">
<h1 style="font-size:20px;margin:0 0 10px;">${title}</h1><p style="margin:0;line-height:1.6;color:#374151;">${message}</p></div></body></html>`;
  return new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

export async function GET(request: NextRequest) {
  const result = await unsubscribe(request.nextUrl.searchParams.get("t"));
  if (result === "ok") return page("You're unsubscribed", "You won't receive any more emails from Spotket outreach. Sorry for the interruption.", 200);
  if (result === "invalid") return page("Link not recognized", "This unsubscribe link isn't valid. Reply to the email with \"unsubscribe\" and you'll be removed by hand.", 400);
  return page("Something went wrong", "We couldn't process this right now. Please try the link again, or reply to the email with \"unsubscribe\".", 500);
}

export async function POST(request: NextRequest) {
  const result = await unsubscribe(request.nextUrl.searchParams.get("t"));
  return new Response(result === "ok" ? "Unsubscribed" : "Invalid", { status: result === "ok" ? 200 : result === "invalid" ? 400 : 500 });
}
