"use client";

import { useDraggable } from "@dnd-kit/core";
import type { Thought } from "@/lib/types";
import { formatDate } from "@/lib/date";
import ArchiveButton from "./ArchiveButton";
import CopyButton from "./CopyButton";
import DeleteButton from "./DeleteButton";
import VoiceMemo from "./VoiceMemo";

export default function ThoughtCard({
  thought,
  onOpen,
  onDelete,
  onArchive,
}: {
  thought: Thought;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
  /** Archives the thought, or puts it back if it's archived. */
  onArchive: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: thought.id,
  });

  const style: React.CSSProperties = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`, zIndex: 10 }
    : {};

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`card thought${isDragging ? " card--dragging" : ""}`}
      onClick={() => onOpen(thought.id)}
    >
      <p className={`thought__text${thought.text ? "" : " field-value--muted"}`}>
        {thought.text || "Voice memo"}
      </p>
      {thought.voice_memo && <VoiceMemo src={thought.voice_memo} />}
      {thought.category && <p className="card__category thought__category">{thought.category}</p>}
      <div className="thought__footer">
        <p className="card__meta">Date Sent: {formatDate(thought.created_at)}</p>
        <div className="thought__actions">
          {thought.text && (
            <CopyButton text={thought.text} className="delete-btn card__copy" title="Copy text" />
          )}
          <ArchiveButton
            className="card__archive"
            archived={thought.archived_at !== null}
            onClick={() => onArchive(thought.id)}
          />
          <DeleteButton className="thought__delete" onDelete={() => onDelete(thought.id)} />
        </div>
      </div>
    </div>
  );
}
