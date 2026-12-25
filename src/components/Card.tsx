"use client";

import { useDraggable } from "@dnd-kit/core";
import type { Capture } from "@/lib/types";
import { formatDate } from "@/lib/date";
import Thumb from "./Thumb";

export default function Card({
  capture,
  onOpen,
  onContextMenu,
}: {
  capture: Capture;
  onOpen: (id: string) => void;
  onContextMenu: (e: React.MouseEvent, id: string) => void;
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
      onContextMenu={(e) => onContextMenu(e, capture.id)}
    >
      <Thumb id={capture.id} src={capture.thumbnail} className="card__thumb" />
      {capture.url && (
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
      )}
      <div className="card__title-bar">
        <p className="card__title">{title}</p>
        <p className="card__meta">
          {capture.category && <span className="card__category">{capture.category}</span>}
          <span>{formatDate(capture.created_at)}</span>
        </p>
      </div>
    </div>
  );
}
