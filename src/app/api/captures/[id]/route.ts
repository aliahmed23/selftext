import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { REVIEW_STATUSES } from "@/lib/types";

export const runtime = "nodejs";

const ALLOWED_STATUSES = new Set<string>(REVIEW_STATUSES.map((s) => s.id));

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const { data, error } = await supabase
    .from("captures")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  return NextResponse.json({ capture: data });
}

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

  const update: Record<string, string | null> = {};

  if (typeof body.title === "string") update.title = body.title;
  if (typeof body.url === "string") update.url = body.url;
  if (typeof body.user_notes === "string") update.user_notes = body.user_notes;
  if (typeof body.category === "string") update.category = body.category.trim() || null;
  if (typeof body.summary === "string") update.summary = body.summary.trim() || null;
  if (typeof body.thumbnail === "string") update.thumbnail = body.thumbnail.trim() || null;
  if (typeof body.archived === "boolean") {
    update.archived_at = body.archived ? new Date().toISOString() : null;
  }
  if (typeof body.review_status === "string") {
    if (!ALLOWED_STATUSES.has(body.review_status)) {
      return NextResponse.json({ error: "invalid review_status" }, { status: 400 });
    }
    update.review_status = body.review_status;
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
