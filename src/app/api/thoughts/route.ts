import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { withPlayableMemo } from "@/lib/voice-memo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Cards on the board, or the archived ones with ?archived=true. */
export async function GET(req: NextRequest) {
  const archived = req.nextUrl.searchParams.get("archived") === "true";

  const query = supabase
    .from("thoughts")
    .select("id, created_at, text, voice_memo, category, status, archived_at");
  const { data, error } = await (archived
    ? query.not("archived_at", "is", null)
    : query.is("archived_at", null)
  ).order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ thoughts: (data ?? []).map(withPlayableMemo) });
}
