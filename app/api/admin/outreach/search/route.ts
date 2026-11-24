import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { OutreachDbError, insertLeadsSkipDuplicates } from "@/lib/outreach/db";
import { searchPlaces } from "@/lib/outreach/places";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// POST { query: "dentists Columbia MD" } -> searches Google Places, saves new leads, skips duplicates.
export async function POST(request: NextRequest) {
  let query = "";
  try {
    const body = (await request.json()) as { query?: unknown };
    query = String(body.query ?? "").trim().slice(0, 200);
  } catch {
    return NextResponse.json({ detail: "Invalid request body" }, { status: 400 });
  }
  if (query.length < 3) return NextResponse.json({ detail: "Enter a business type and city, e.g. \"dentists Columbia MD\"." }, { status: 400 });

  try {
    const places = await searchPlaces(query);
    const added = await insertLeadsSkipDuplicates(
      places.map((p) => ({ ...p, search_query: query, status: "new" as const, email_status: p.website ? ("pending" as const) : ("none" as const) })),
    );
    return NextResponse.json({ found: places.length, added, duplicates: places.length - added });
  } catch (err) {
    const status = err instanceof OutreachDbError ? 502 : 500;
    return NextResponse.json({ detail: (err as Error).message }, { status });
  }
}
