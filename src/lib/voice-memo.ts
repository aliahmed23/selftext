import { randomUUID } from "crypto";
import { supabase } from "./supabase";

const BUCKET = "voice-memos";
const MAX_BYTES = 25 * 1024 * 1024;
const DOWNLOAD_TIMEOUT_MS = 30_000;
const SIGNED_URL_SECONDS = 60 * 60;

const TYPE_BY_EXTENSION: Record<string, string> = {
  m4a: "audio/mp4",
  mp4: "audio/mp4",
  mp3: "audio/mpeg",
  aac: "audio/aac",
  wav: "audio/wav",
  ogg: "audio/ogg",
  oga: "audio/ogg",
  opus: "audio/ogg",
  webm: "audio/webm",
  caf: "audio/x-caf",
  amr: "audio/amr",
};

/** The memo itself can't be used. The message is safe to show to the agent. */
export class VoiceMemoError extends Error {}

function audioType(header: string | null, url: string): string | null {
  const type = (header ?? "").split(";")[0].trim().toLowerCase();
  if (type.startsWith("audio/")) return type;
  // Voice notes are often labelled as video containers or as plain binary.
  if (type === "video/mp4") return "audio/mp4";
  if (type === "video/webm") return "audio/webm";
  if (type === "application/ogg") return "audio/ogg";
  if (type === "" || type.endsWith("/octet-stream")) {
    const extension = new URL(url).pathname.split(".").pop()?.toLowerCase() ?? "";
    return TYPE_BY_EXTENSION[extension] ?? null;
  }
  return null;
}

async function download(url: string): Promise<{ data: Buffer; type: string }> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS) });
    if (!res.ok || !res.body) {
      throw new VoiceMemoError(`voice_memo could not be downloaded (HTTP ${res.status})`);
    }

    const type = audioType(res.headers.get("content-type"), url);
    if (!type) throw new VoiceMemoError("voice_memo must link directly to an audio file");

    const chunks: Uint8Array[] = [];
    let size = 0;
    const reader = res.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) {
        await reader.cancel();
        throw new VoiceMemoError("voice_memo is larger than 25 MB");
      }
      chunks.push(value);
    }
    if (size === 0) throw new VoiceMemoError("voice_memo is an empty file");

    return { data: Buffer.concat(chunks), type };
  } catch (err) {
    if (err instanceof VoiceMemoError) throw err;
    throw new VoiceMemoError("voice_memo could not be downloaded");
  }
}

/** Copies the audio into our own storage, since the source link may expire. Returns its path. */
export async function storeVoiceMemo(url: string): Promise<string> {
  const { data, type } = await download(url);
  const extension =
    Object.keys(TYPE_BY_EXTENSION).find((ext) => TYPE_BY_EXTENSION[ext] === type) ?? "audio";
  const path = `${randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, data, { contentType: type });
  if (error) throw new Error(`Could not store voice memo: ${error.message}`);

  return path;
}

export async function removeVoiceMemo(path: string) {
  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  if (error) console.error("Could not remove voice memo", path, error.message);
}

/** The bucket is private, so playback goes through a temporary link. */
export async function signedVoiceMemoUrl(path: string): Promise<string | null> {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, SIGNED_URL_SECONDS);
  return error ? null : data.signedUrl;
}

/** Swaps the storage path for a URL the browser can play. */
export function withPlayableMemo<T extends { id: string; voice_memo: string | null }>(
  thought: T
): T {
  return thought.voice_memo
    ? { ...thought, voice_memo: `/api/thoughts/${thought.id}/audio` }
    : thought;
}
