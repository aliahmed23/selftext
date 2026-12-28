import { useEffect, useState } from "react";
import type { TranscriptMatches } from "./search";

/** Transcripts aren't loaded with the cards, so look those up on the server. */
export function useTranscriptSearch(terms: string[]) {
  const [transcripts, setTranscripts] = useState<TranscriptMatches>({});
  const [state, setState] = useState<"idle" | "searching" | "failed">("idle");
  const termsKey = terms.join(" ");

  useEffect(() => {
    if (!termsKey) {
      setState("idle");
      return;
    }
    const controller = new AbortController();
    setState("searching");
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/captures/search?q=${encodeURIComponent(termsKey)}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setTranscripts(data.matches);
        setState("idle");
      } catch {
        if (!controller.signal.aborted) setState("failed");
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [termsKey]);

  function describe(found: number): string {
    if (!termsKey) return "";
    if (state === "failed") return `${found} found (couldn't search transcripts)`;
    if (found) return `${found} found`;
    return state === "searching" ? "Searching..." : "No matches";
  }

  return { transcripts, describe };
}
