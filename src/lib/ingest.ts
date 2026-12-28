import { supabase } from "./supabase";

export function parseHttpUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

/** Matches a label ("Hall of Fame") or id ("hall_of_fame"), in any case. */
export function parseOption<T extends string>(
  value: unknown,
  options: { id: T; label: string }[]
): T | null {
  if (typeof value !== "string") return null;
  const normalize = (s: string) => s.trim().toLowerCase().replace(/[\s-]+/g, "_");
  const wanted = normalize(value);
  return options.find((o) => o.id === wanted || normalize(o.label) === wanted)?.id ?? null;
}

/** Single-user app: anything an agent sends belongs to the first (only) user. */
export function getOwner() {
  return supabase
    .from("users")
    .select("id")
    .order("created_at", { ascending: true })
    .limit(1)
    .single();
}
