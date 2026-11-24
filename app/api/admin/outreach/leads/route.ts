import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSendConfig } from "@/lib/outreach/config";
import { listLeads, sendStats } from "@/lib/outreach/db";

export const dynamic = "force-dynamic";

// GET ?status=&email=&q= -> leads + today's send stats + which env keys are configured (names only, never values).
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  try {
    const [leads, stats] = await Promise.all([
      listLeads({ status: sp.get("status") || undefined, email: sp.get("email") || undefined, q: sp.get("q") || undefined }),
      sendStats(),
    ]);
    const { config, missing } = getSendConfig();
    return NextResponse.json({
      leads,
      stats,
      setup: {
        places: Boolean(process.env.GOOGLE_PLACES_API_KEY),
        gemini: Boolean(process.env.GEMINI_API_KEY),
        sendingReady: Boolean(config),
        sendingMissing: missing,
        fromEmail: config?.fromEmail ?? null,
      },
    });
  } catch (err) {
    return NextResponse.json({ detail: (err as Error).message }, { status: 502 });
  }
}
