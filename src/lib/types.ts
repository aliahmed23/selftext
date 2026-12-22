export type BoardColumn = "review" | "completed" | "wall_of_fame";

export const BOARD_COLUMNS: { id: BoardColumn; label: string }[] = [
  { id: "review", label: "Review" },
  { id: "completed", label: "Completed" },
  { id: "wall_of_fame", label: "Wall of Fame" },
];

export interface Capture {
  id: string;
  created_at: string;
  original_message: string;
  url: string | null;
  title: string | null;
  domain: string | null;
  summary: string | null;
  category: string | null;
  tags: string[] | null;
  user_notes: string | null;
  generated_action: string | null;
  status: string;
  processed_at: string | null;
  board_column: BoardColumn;
}
