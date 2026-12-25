"use client";

import { useState } from "react";

/** Trash can that asks for a second click, since deleting is permanent. */
export default function DeleteButton({
  className,
  onDelete,
}: {
  className: string;
  onDelete: () => void;
}) {
  const [confirming, setConfirming] = useState(false);

  return (
    <button
      type="button"
      className={`delete-btn ${className}${confirming ? " delete-btn--confirm" : ""}`}
      title={confirming ? "Click again to delete" : "Delete"}
      aria-label={confirming ? "Click again to delete" : "Delete"}
      onPointerDown={(e) => e.stopPropagation()}
      onPointerLeave={() => setConfirming(false)}
      onBlur={() => setConfirming(false)}
      onClick={(e) => {
        e.stopPropagation();
        if (confirming) onDelete();
        else setConfirming(true);
      }}
    >
      <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
      </svg>
      {confirming && <span>Delete?</span>}
    </button>
  );
}
