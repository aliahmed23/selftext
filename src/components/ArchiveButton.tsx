"use client";

export default function ArchiveButton({
  className,
  archived,
  onClick,
  showLabel = false,
}: {
  className: string;
  /** Whether the card is already in the archive, so the button puts it back. */
  archived: boolean;
  onClick: () => void;
  showLabel?: boolean;
}) {
  const label = archived ? "Move out of archive" : "Archive";
  return (
    <button
      type="button"
      className={`delete-btn archive-btn ${className}`}
      title={label}
      aria-label={label}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <ArchiveIcon out={archived} />
      {showLabel && <span>{label}</span>}
    </button>
  );
}

export function ArchiveIcon({ out = false }: { out?: boolean }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={
          out
            ? "M3 4h18v5H3zM5 9v11h14V9M12 17v-5M9.5 14l2.5-2.5 2.5 2.5"
            : "M3 4h18v5H3zM5 9v11h14V9M10 13h4"
        }
      />
    </svg>
  );
}
