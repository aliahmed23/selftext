import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { isLink } from "@/lib/llm";
import { sendLoopMessage } from "@/lib/loop";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST() {
  const { data: captures, error } = await supabase
    .from("captures")
    .select("*, users(phone_number)")
    .eq("status", "pending");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const results = [];

  for (const capture of captures ?? []) {
    try {
      const linkDetected = await isLink(capture.original_message);
      const reply = linkDetected ? "nice link!" : "don't think that's a link";

      await supabase
        .from("captures")
        .update({
          category: linkDetected ? "link" : "not_link",
          status: "processed",
          processed_at: new Date().toISOString(),
        })
        .eq("id", capture.id);

      const phoneNumber = (capture as { users: { phone_number: string } }).users
        .phone_number;

      await sendLoopMessage(phoneNumber, reply);

      results.push({ id: capture.id, status: "processed" });
    } catch (err) {
      await supabase
        .from("captures")
        .update({ status: "error" })
        .eq("id", capture.id);
      results.push({ id: capture.id, status: "error", error: String(err) });
    }
  }

  return NextResponse.json({ ok: true, results });
}
