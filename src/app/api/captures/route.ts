import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export const runtime = "nodejs";

export async function GET() {
  const { data, error } = await supabase
    .from("captures")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const captures = (data ?? []).map((c) => ({
    ...c,
    review_status: c.review_status ?? "unreviewed",
  }));

  return NextResponse.json({ captures });
}
