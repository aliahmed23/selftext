import { useEffect, useState } from "react";
import type { View } from "@/components/Header";

type NewIds = Record<"links" | "thoughts", string[]>;

const NONE: NewIds = { links: [], thoughts: [] };

/** Coming back after this long counts as opening the site again. */
const AWAY_MS = 10 * 60 * 1000;

/**
 * Counts what's new since the last visit. A tab's cards are marked seen once that
 * tab is opened, but its count stays up until the next visit.
 */
export function useNewCards(view: View) {
  const [visit, setVisit] = useState(0);
  const [newIds, setNewIds] = useState<NewIds>(NONE);

  // Phones often bring back the open page instead of loading it again.
  useEffect(() => {
    let hiddenAt: number | null = null;
    function handleVisibility() {
      if (document.visibilityState === "hidden") {
        hiddenAt = Date.now();
      } else {
        if (hiddenAt !== null && Date.now() - hiddenAt >= AWAY_MS) setVisit((v) => v + 1);
        hiddenAt = null;
      }
    }
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setNewIds(NONE);
    fetch("/api/new", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : NONE))
      .then(setNewIds)
      .catch(() => {}); // The counts are a nicety; the boards work without them.
    return () => controller.abort();
  }, [visit]);

  useEffect(() => {
    if (view === "archive" || newIds[view].length === 0) return;
    fetch("/api/new", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: view, ids: newIds[view] }),
    }).catch(() => {});
  }, [view, newIds]);

  return {
    /** Changes with each visit, so the boards can reload. */
    visit,
    counts: { links: newIds.links.length, thoughts: newIds.thoughts.length },
  };
}
