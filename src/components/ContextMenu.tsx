"use client";

import { useEffect, useRef } from "react";

export default function ContextMenu({
  x,
  y,
  onArchive,
  onDelete,
  onClose,
}: {
  x: number;
  y: number;
  onArchive: () => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handlePointerDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKey);
    };
  }, [onClose]);

  return (
    <div ref={ref} className="context-menu" style={{ top: y, left: x }}>
      <button type="button" className="context-menu__item" onClick={onArchive}>
        Archive
      </button>
      <button
        type="button"
        className="context-menu__item context-menu__item--danger"
        onClick={onDelete}
      >
        Delete
      </button>
    </div>
  );
}
