import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { BOARD_COLUMNS } from "@/lib/types";

export const runtime = "nodejs";

const ALLOWED_COLUMNS = new Set<string>(BOARD_COLUMNS.map((c) => c.id));

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON body" }, { status: 400 });
  }

  const update: Record<string, string> = {};

  if (typeof body.title === "string") update.title = body.title;
  if (typeof body.url === "string") update.url = body.url;
  if (typeof body.user_notes === "string") update.user_notes = body.user_notes;
  if (typeof body.board_column === "string") {
    if (!ALLOWED_COLUMNS.has(body.board_column)) {
      return NextResponse.json({ error: "invalid board_column" }, { status: 400 });
    }
    update.board_column = body.board_column;
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "no valid fields to update" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("captures")
    .update(update)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ capture: data });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const { error } = await supabase.from("captures").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
