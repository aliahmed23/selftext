import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { getOwner, parseHttpUrl, parseOption } from "@/lib/ingest";
import { THOUGHT_STATUSES } from "@/lib/types";
import {
  removeVoiceMemo,
  storeVoiceMemo,
  VoiceMemoError,
  withPlayableMemo,
} from "@/lib/voice-memo";

export const runtime = "nodejs";
export const maxDuration = 60;

const STATUS_LABELS = THOUGHT_STATUSES.map((c) => c.label).join(", ");

function badRequest(error: string) {
  return NextResponse.json({ ok: false, error }, { status: 400 });
}

// Self-describing, so an agent given only this URL can work out how to use it.
export async function GET(req: NextRequest) {
  const { origin } = req.nextUrl;
  return NextResponse.json({
    description:
      "Save a thought, to-do or note that isn't a link to SelfText. Send one POST request per thought, with a JSON body.",
    for_links: `To save a link, use ${origin}/api/ingest instead.`,
    method: "POST",
    url: `${origin}/api/ingest/thought`,
    headers: { "Content-Type": "application/json" },
    fields: {
      text: "The thought itself, word for word. Required unless voice_memo is sent. For a voice memo, send its transcription here if there is one.",
      voice_memo: "Optional. Direct URL of the audio file (http or https), up to 25 MB. The file is copied when you send it, so a link that expires later is fine.",
      category: "Optional. 1 or 2 word categorization of the thought.",
      status: `Optional. One of: ${STATUS_LABELS}. Defaults to Unreviewed.`,
      date: "Optional. When the thought was sent, as an ISO 8601 timestamp. Defaults to now.",
    },
    example: {
      text: "Call the dentist on Monday",
      category: "Health",
      date: "2026-12-25T15:00:00Z",
    },
    responses: {
      201: "Saved. Returns { ok: true, thought }.",
      400: "Invalid input. Returns { ok: false, error }; fix the field and resend.",
      422: "The voice memo could not be copied, and nothing was saved. Returns { ok: false, error }; resend with a working link, or with text only.",
      500: "Server error. Nothing was saved.",
    },
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return badRequest("body must be a JSON object");
  }

  if (body.text != null && typeof body.text !== "string") {
    return badRequest("text must be a string");
  }
  const text = body.text?.trim() || null;

  const voiceMemo = body.voice_memo ? parseHttpUrl(body.voice_memo) : null;
  if (body.voice_memo && !voiceMemo) {
    return badRequest("voice_memo must be an http(s) URL");
  }
  if (!text && !voiceMemo) return badRequest("text or voice_memo is required");

  if (body.category != null && typeof body.category !== "string") {
    return badRequest("category must be a string");
  }
  const category = body.category?.trim() || null;

  const status = body.status
    ? parseOption(body.status, THOUGHT_STATUSES)
    : "unreviewed";
  if (!status) return badRequest(`status must be one of: ${STATUS_LABELS}`);

  const date = body.date ? new Date(body.date) : new Date();
  if (Number.isNaN(date.getTime())) {
    return badRequest("date must be an ISO 8601 timestamp");
  }

  const { data: user, error: userError } = await getOwner();
  if (userError) {
    return NextResponse.json({ ok: false, error: userError.message }, { status: 500 });
  }

  let memoPath: string | null = null;
  if (voiceMemo) {
    try {
      memoPath = await storeVoiceMemo(voiceMemo);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return NextResponse.json(
        { ok: false, error: message },
        { status: err instanceof VoiceMemoError ? 422 : 500 }
      );
    }
  }

  const { data: thought, error } = await supabase
    .from("thoughts")
    .insert({
      user_id: user.id,
      text,
      voice_memo: memoPath,
      category,
      status,
      created_at: date.toISOString(),
    })
    .select()
    .single();

  if (error) {
    if (memoPath) await removeVoiceMemo(memoPath);
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, thought: withPlayableMemo(thought) }, { status: 201 });
}
