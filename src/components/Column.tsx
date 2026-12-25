"use client";

import { useDroppable } from "@dnd-kit/core";
import type { Capture } from "@/lib/types";
import Card from "./Card";

export default function Column({
  id,
  label,
  captures,
  onOpen,
  onContextMenu,
  onDelete,
}: {
  id: string;
  label: string;
  captures: Capture[];
  onOpen: (id: string) => void;
  onContextMenu: (e: React.MouseEvent, id: string) => void;
  onDelete: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div ref={setNodeRef} className={`column${isOver ? " column--over" : ""}`}>
      <div className="column__header">
        <h2 className="column__title">{label}</h2>
        <span className="column__count">{captures.length}</span>
      </div>
      <div className="column__cards">
        {captures.map((capture) => (
          <Card
            key={capture.id}
            capture={capture}
            onOpen={onOpen}
            onContextMenu={onContextMenu}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
}
