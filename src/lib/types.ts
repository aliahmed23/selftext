export type ReviewStatus = "unreviewed" | "reviewing" | "banger" | "hall_of_fame";

export const REVIEW_STATUSES: { id: ReviewStatus; label: string }[] = [
  { id: "unreviewed", label: "Unreviewed" },
  { id: "reviewing", label: "Reviewing" },
  { id: "banger", label: "Banger" },
  { id: "hall_of_fame", label: "Hall of Fame" },
];

/** Earlier names the text agent may still send. */
export const OLD_REVIEW_STATUSES: { id: ReviewStatus; label: string }[] = [
  { id: "reviewing", label: "Eh fine" },
  { id: "hall_of_fame", label: "Wall of Fame" },
];

export interface Capture {
  id: string;
  /** When the text was sent over. Shown as Date. */
  created_at: string;
  original_message: string;
  url: string | null;
  title: string | null;
  domain: string | null;
  /** Paragraph describing the content. */
  summary: string | null;
  /** 1-2 word categorization of the content. */
  category: string | null;
  /** Image URL for the content. */
  thumbnail: string | null;
  tags: string[] | null;
  user_notes: string | null;
  generated_action: string | null;
  /** Bot processing state (pending/processed/error), not the user's Status. */
  status: string;
  processed_at: string | null;
  /** The user's Status. */
  review_status: ReviewStatus;
  /** When it was archived, or null if it's on the board. */
  archived_at: string | null;
}

export type ThoughtStatus = "unreviewed" | "processed" | "bangers";

export const THOUGHT_STATUSES: { id: ThoughtStatus; label: string }[] = [
  { id: "unreviewed", label: "Unreviewed" },
  // Stored as "processed" (its original name); shown as "Eh fine".
  { id: "processed", label: "Eh fine" },
  { id: "bangers", label: "Bangers" },
];

export interface Thought {
  id: string;
  /** When the thought was sent. Shown as Date Sent. */
  created_at: string;
  text: string | null;
  /** URL that plays our stored copy of the audio. */
  voice_memo: string | null;
  /** 1-2 word label chosen by the agent. */
  category: string | null;
  status: ThoughtStatus;
  /** When it was archived, or null if it's on the board. */
  archived_at: string | null;
}
