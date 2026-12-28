import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { signedVoiceMemoUrl } from "@/lib/voice-memo";

export const runtime = "nodejs";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const { data, error } = await supabase
    .from("thoughts")
    .select("voice_memo")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const url = data?.voice_memo ? await signedVoiceMemoUrl(data.voice_memo) : null;
  if (!url) {
    return NextResponse.json({ error: "voice memo not found" }, { status: 404 });
  }

  return NextResponse.redirect(url, {
    status: 302,
    headers: { "Cache-Control": "no-store" },
  });
}
