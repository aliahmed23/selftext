import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { extractLinkBase } from "@/lib/link";
import { getOwner, parseHttpUrl, parseOption } from "@/lib/ingest";
import { OLD_REVIEW_STATUSES, REVIEW_STATUSES } from "@/lib/types";

export const runtime = "nodejs";

const TEXT_FIELDS = ["title", "category", "summary", "transcript", "notes"] as const;

function badRequest(error: string) {
  return NextResponse.json({ ok: false, error }, { status: 400 });
}

// Self-describing, so an agent given only this URL can work out how to use it.
export async function GET(req: NextRequest) {
  return NextResponse.json({
    description:
      "Save a link to SelfText. Send one POST request per link, with a JSON body.",
    for_thoughts: `For a thought, to-do or note that isn't a link, use ${req.nextUrl.origin}/api/ingest/thought instead.`,
    method: "POST",
    url: `${req.nextUrl.origin}/api/ingest`,
    headers: { "Content-Type": "application/json" },
    fields: {
      url: "Required. The link to the content (http or https).",
      title: "Optional. Short title of the content.",
      category: "Optional. 1 or 2 word categorization of the content.",
      summary: "Optional. One paragraph describing the content.",
      transcript: "Optional. Full transcript of the content, as one plain text string.",
      thumbnail: "Optional. Direct URL of a thumbnail image (http or https).",
      status: `Optional. One of: ${REVIEW_STATUSES.map((s) => s.label).join(", ")}. Defaults to Unreviewed.`,
      date: "Optional. When the link was sent, as an ISO 8601 timestamp. Defaults to now.",
      notes: "Optional. Any extra notes.",
    },
    example: {
      url: "https://example.com/article",
      title: "How to brew better coffee",
      category: "Coffee",
      summary: "A practical guide to grind size, water temperature and brew time.",
      transcript: "Welcome back. Today we are talking about coffee...",
      thumbnail: "https://example.com/image.jpg",
      status: "Unreviewed",
      date: "2026-12-25T15:00:00Z",
    },
    responses: {
      201: "Saved. Returns { ok: true, capture }.",
      400: "Invalid input. Returns { ok: false, error }; fix the field and resend.",
      500: "Server error. Nothing was saved.",
    },
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return badRequest("body must be a JSON object");
  }

  const url = parseHttpUrl(body.url);
  if (!url) return badRequest("url is required and must be an http(s) URL");

  const text: Record<string, string | null> = {};
  for (const field of TEXT_FIELDS) {
    const value = body[field] ?? null;
    if (value !== null && typeof value !== "string") {
      return badRequest(`${field} must be a string`);
    }
    text[field] = value?.trim() || null;
  }

  const thumbnail = body.thumbnail ? parseHttpUrl(body.thumbnail) : null;
  if (body.thumbnail && !thumbnail) {
    return badRequest("thumbnail must be an http(s) URL");
  }

  const reviewStatus = body.status
    ? parseOption(body.status, [...REVIEW_STATUSES, ...OLD_REVIEW_STATUSES])
    : "unreviewed";
  if (!reviewStatus) {
    return badRequest(
      `status must be one of: ${REVIEW_STATUSES.map((s) => s.label).join(", ")}`
    );
  }

  const now = new Date();
  const date = body.date ? new Date(body.date) : now;
  if (Number.isNaN(date.getTime())) {
    return badRequest("date must be an ISO 8601 timestamp");
  }

  const { data: user, error: userError } = await getOwner();

  if (userError) {
    return NextResponse.json({ ok: false, error: userError.message }, { status: 500 });
  }

  const { data: capture, error } = await supabase
    .from("captures")
    .insert({
      user_id: user.id,
      original_message: url,
      url,
      domain: extractLinkBase(url),
      title: text.title,
      category: text.category,
      summary: text.summary,
      transcript: text.transcript,
      user_notes: text.notes,
      thumbnail,
      review_status: reviewStatus,
      created_at: date.toISOString(),
      // Already complete, so the text bot doesn't pick it up and reply.
      status: "processed",
      processed_at: now.toISOString(),
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, capture }, { status: 201 });
}
