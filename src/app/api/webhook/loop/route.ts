import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export const runtime = "nodejs";

const URL_RE = /https?:\/\/\S+/i;

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== process.env.LOOP_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  if (body.event !== "message_inbound") {
    return NextResponse.json({ ok: true, skipped: true });
  }

  const phoneNumber: string = body.contact;
  const text: string = body.text ?? "";
  const url = text.match(URL_RE)?.[0] ?? null;

  const { data: user, error: userError } = await supabase
    .from("users")
    .upsert({ phone_number: phoneNumber }, { onConflict: "phone_number" })
    .select()
    .single();

  if (userError) {
    return NextResponse.json({ error: userError.message }, { status: 500 });
  }

  const { error: captureError } = await supabase.from("captures").insert({
    user_id: user.id,
    original_message: text,
    url,
    status: "pending",
  });

  if (captureError) {
    return NextResponse.json({ error: captureError.message }, { status: 500 });
  }

  const base = req.nextUrl.origin;
  await fetch(`${base}/api/process`, { method: "POST" }).catch(() => {});

  return NextResponse.json({ ok: true });
}
