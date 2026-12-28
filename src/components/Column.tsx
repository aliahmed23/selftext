"use client";

import { useDroppable } from "@dnd-kit/core";

export default function Column({
  id,
  label,
  count,
  children,
}: {
  id: string;
  label: string;
  count: number;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div ref={setNodeRef} className={`column${isOver ? " column--over" : ""}`}>
      <div className="column__header">
        <h2 className="column__title">{label}</h2>
        <span className="column__count">{count}</span>
      </div>
      <div className="column__cards">{children}</div>
    </div>
  );
}
