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

/** Matches a label ("Eh fine") or id ("eh_fine"), in any case. */
export function parseOption<T extends string>(
  value: unknown,
  options: { id: T; label: string }[]
): T | null {
  if (typeof value !== "string") return null;
  const id = value.trim().toLowerCase().replace(/[\s-]+/g, "_");
  return options.find((o) => o.id === id)?.id ?? null;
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
