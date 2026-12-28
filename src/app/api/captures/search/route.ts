import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { searchTerms } from "@/lib/search";

export const runtime = "nodejs";

/** Finds which transcripts contain each word. Other fields are searched in the browser. */
export async function GET(req: NextRequest) {
  const terms = searchTerms(req.nextUrl.searchParams.get("q") ?? "");

  const results = await Promise.all(
    terms.map((term) =>
      supabase
        .from("captures")
        .select("id")
        .ilike("transcript", `%${term.replace(/[\\%_]/g, "\\$&")}%`)
    )
  );

  const failed = results.find((r) => r.error);
  if (failed?.error) {
    return NextResponse.json({ error: failed.error.message }, { status: 500 });
  }

  const matches = Object.fromEntries(
    terms.map((term, i) => [term, (results[i].data ?? []).map((row) => row.id)])
  );
  return NextResponse.json({ matches });
}
