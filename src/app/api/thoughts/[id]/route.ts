import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { parseOption } from "@/lib/ingest";
import { THOUGHT_STATUSES } from "@/lib/types";
import { removeVoiceMemo, withPlayableMemo } from "@/lib/voice-memo";

export const runtime = "nodejs";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "invalid JSON body" }, { status: 400 });
  }

  const update: { text?: string | null; category?: string | null; status?: string; archived_at?: string | null } = {};

  if (typeof body.text === "string") update.text = body.text.trim() || null;
  if (typeof body.category === "string") update.category = body.category.trim() || null;
  if (typeof body.archived === "boolean") {
    update.archived_at = body.archived ? new Date().toISOString() : null;
  }
  if (body.status !== undefined) {
    const status = parseOption(body.status, THOUGHT_STATUSES);
    if (!status) {
      return NextResponse.json({ error: "invalid status" }, { status: 400 });
    }
    update.status = status;
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "no valid fields to update" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("thoughts")
    .update(update)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ thought: withPlayableMemo(data) });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const { data, error } = await supabase
    .from("thoughts")
    .delete()
    .eq("id", id)
    .select("voice_memo")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (data?.voice_memo) await removeVoiceMemo(data.voice_memo);

  return NextResponse.json({ ok: true });
}
