"use client";

import { useEffect, useRef, useState } from "react";
import type { Capture } from "@/lib/types";
import { pastelForId } from "@/lib/pastel";

export default function CardModal({
  capture,
  onClose,
  onSaved,
}: {
  capture: Capture;
  onClose: () => void;
  onSaved: (patch: Partial<Capture>) => void;
}) {
  const [title, setTitle] = useState(capture.title ?? "");
  const [url, setUrl] = useState(capture.url ?? "");
  const [notes, setNotes] = useState(capture.user_notes ?? "");
  const [saving, setSaving] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const firstRun = useRef(true);

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setSaving(true);
    debounceRef.current = setTimeout(async () => {
      const patch = { title, url, user_notes: notes };
      try {
        const res = await fetch(`/api/captures/${capture.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        if (res.ok) {
          onSaved(patch);
        }
      } finally {
        setSaving(false);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, 600);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, url, notes]);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__wrap">
          <div className="modal__thumb" style={{ background: pastelForId(capture.id) }} />
          <button type="button" className="modal__close" onClick={onClose}>
            &times;
          </button>
        </div>
        <div className="modal__body">
          <div>
            <p className="field-label">Title</p>
            <input
              className="field-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Untitled"
            />
          </div>

          <div>
            <p className="field-label">Link</p>
            <input
              className="field-input"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://"
            />
            {url && (
              <a href={url} target="_blank" rel="noopener noreferrer" className="field-link">
                {url}
              </a>
            )}
          </div>

          <div>
            <p className="field-label">Notes</p>
            <textarea
              className="field-textarea"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes about this link..."
            />
          </div>

          <span className="save-indicator">{saving ? "Saving..." : "Saved"}</span>
        </div>
      </div>
    </div>
  );
}
