"use client";

import { useDraggable } from "@dnd-kit/core";
import type { Capture } from "@/lib/types";
import { formatDate } from "@/lib/date";
import ArchiveButton from "./ArchiveButton";
import CopyButton from "./CopyButton";
import DeleteButton from "./DeleteButton";
import Thumb from "./Thumb";

export default function Card({
  capture,
  onOpen,
  onContextMenu,
  onDelete,
  onArchive,
}: {
  capture: Capture;
  onOpen: (id: string) => void;
  onContextMenu?: (e: React.MouseEvent, id: string) => void;
  onDelete: (id: string) => void;
  /** Archives the card, or puts it back if it's archived. */
  onArchive: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: capture.id,
  });

  const style: React.CSSProperties = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        zIndex: 10,
      }
    : {};

  const title = capture.title || capture.url || capture.original_message || "Untitled";

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`card${isDragging ? " card--dragging" : ""}`}
      onClick={() => onOpen(capture.id)}
      onContextMenu={(e) => onContextMenu?.(e, capture.id)}
    >
      <Thumb id={capture.id} src={capture.thumbnail} className="card__thumb" />
      <div className="card__tools">
        <DeleteButton className="card__delete" onDelete={() => onDelete(capture.id)} />
        <ArchiveButton
          className="card__archive"
          archived={capture.archived_at !== null}
          onClick={() => onArchive(capture.id)}
        />
      </div>
      {capture.url && (
        <div className="card__actions">
          <CopyButton text={capture.url} className="card__link-btn card__copy" />
          <button
            type="button"
            className="card__link-btn"
            title="Open link"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              window.open(capture.url!, "_blank", "noopener,noreferrer");
            }}
          >
            &#8599;
          </button>
        </div>
      )}
      <div className="card__title-bar">
        <p className="card__title">{title}</p>
        {capture.category && <p className="card__category">{capture.category}</p>}
        <p className="card__meta">
          Date Sent: {formatDate(capture.created_at)}
        </p>
      </div>
    </div>
  );
}
