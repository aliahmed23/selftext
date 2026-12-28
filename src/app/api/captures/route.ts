import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export const runtime = "nodejs";

// Transcripts can be long, so they're loaded per card from /api/captures/[id].
const LIST_COLUMNS =
  "id, created_at, original_message, url, title, domain, summary, category, thumbnail, tags, user_notes, generated_action, status, processed_at, review_status, archived_at";

/** Cards on the board, or the archived ones with ?archived=true. */
export async function GET(req: NextRequest) {
  const archived = req.nextUrl.searchParams.get("archived") === "true";

  const query = supabase
    .from("captures")
    .select(LIST_COLUMNS);
  const { data, error } = await (archived
    ? query.not("archived_at", "is", null)
    : query.is("archived_at", null)
  ).order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const captures = (data ?? []).map((c) => ({
    ...c,
    review_status: c.review_status ?? "unreviewed",
  }));

  return NextResponse.json({ captures });
}
