import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { withPlayableMemo } from "@/lib/voice-memo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const { data, error } = await supabase
    .from("thoughts")
    .select("id, created_at, text, voice_memo, category, status")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ thoughts: (data ?? []).map(withPlayableMemo) });
}
