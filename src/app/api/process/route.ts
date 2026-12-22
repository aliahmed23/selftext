import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { sendLoopMessage } from "@/lib/loop";
import { fetchTweetData, isXUrl } from "@/lib/supadata";
import { extractLinkBase } from "@/lib/link";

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
    const phoneNumber = (capture as { users: { phone_number: string } }).users
      .phone_number;

    try {
      if (capture.url && isXUrl(capture.url)) {
        const tweet = await fetchTweetData(capture.url);

        await supabase
          .from("captures")
          .update({
            domain: "x.com",
            title: tweet.author,
            summary: tweet.text,
            category: "tweet",
            status: "processed",
            processed_at: new Date().toISOString(),
          })
          .eq("id", capture.id);

        await sendLoopMessage(phoneNumber, "Nice, Twitter link data stored.");
      } else if (capture.url) {
        const base = extractLinkBase(capture.url);
        const label = base.charAt(0).toUpperCase() + base.slice(1);

        await supabase
          .from("captures")
          .update({
            domain: base,
            category: base,
            status: "processed",
            processed_at: new Date().toISOString(),
          })
          .eq("id", capture.id);

        await sendLoopMessage(phoneNumber, `Nice, ${label} link stored.`);
      } else {
        await supabase
          .from("captures")
          .update({
            category: "not_link",
            status: "processed",
            processed_at: new Date().toISOString(),
          })
          .eq("id", capture.id);

        await sendLoopMessage(phoneNumber, "don't think that's a link");
      }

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
