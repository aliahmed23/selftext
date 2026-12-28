import type { Capture, Thought } from "./types";

export const MAX_TERMS = 8;

/** Lowercased, de-duplicated words. A card has to match all of them. */
export function searchTerms(query: string): string[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return [...new Set(words)].slice(0, MAX_TERMS);
}

/** For each term, the ids of captures whose transcript contains it. */
export type TranscriptMatches = Record<string, string[]>;

export function matchesSearch(
  capture: Capture,
  terms: string[],
  transcripts: TranscriptMatches
): boolean {
  const text = [
    capture.title,
    capture.category,
    capture.summary,
    capture.user_notes,
    capture.url,
    capture.original_message,
  ]
    .filter(Boolean)
    .join("\n")
    .toLowerCase();

  return terms.every(
    (term) => text.includes(term) || transcripts[term]?.includes(capture.id)
  );
}

export function thoughtMatchesSearch(thought: Thought, terms: string[]): boolean {
  const text = `${thought.text ?? ""}\n${thought.category ?? ""}`.toLowerCase();
  return terms.every((term) => text.includes(term));
}
