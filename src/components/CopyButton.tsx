"use client";

import { useEffect, useState } from "react";

export default function CopyButton({
  text,
  className,
  label,
  title = "Copy link",
}: {
  text: string;
  className: string;
  /** Visible text. Leave out for an icon-only button. */
  label?: string;
  title?: string;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 1500);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy(e: React.MouseEvent) {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  const message = state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy" : null;

  return (
    <button
      type="button"
      className={className}
      title={message ?? title}
      aria-label={message ?? title}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={copy}
    >
      {state === "copied" ? (
        <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 13l4 4L19 7" />
        </svg>
      ) : (
        <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path d="M5 15V6a2 2 0 0 1 2-2h8" />
        </svg>
      )}
      {label && <span>{message ?? label}</span>}
    </button>
  );
}
