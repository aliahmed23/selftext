import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TABLES = { links: "captures", thoughts: "thoughts" } as const;

// Ids travel in the query URL, so long lists are sent in parts.
const BATCH = 100;

function unseen(table: string) {
  return supabase.from(table).select("id").is("seen_at", null).is("archived_at", null);
}

/** Ids of the links and thoughts that haven't been seen yet. */
export async function GET() {
  const [links, thoughts] = await Promise.all([unseen(TABLES.links), unseen(TABLES.thoughts)]);
  const error = links.error ?? thoughts.error;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({
    links: (links.data ?? []).map((row) => row.id),
    thoughts: (thoughts.data ?? []).map((row) => row.id),
  });
}

/** Marks cards as seen: { kind: "links" | "thoughts", ids: [...] }. */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const ids: unknown = body?.ids;
  if (
    (body?.kind !== "links" && body?.kind !== "thoughts") ||
    !Array.isArray(ids) ||
    !ids.every((id) => typeof id === "string")
  ) {
    return NextResponse.json({ error: "kind and ids are required" }, { status: 400 });
  }

  const table = TABLES[body.kind as keyof typeof TABLES];
  const seen_at = new Date().toISOString();
  for (let i = 0; i < ids.length; i += BATCH) {
    const { error } = await supabase
      .from(table)
      .update({ seen_at })
      .in("id", ids.slice(i, i + BATCH));
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }
  return NextResponse.json({ ok: true });
}
