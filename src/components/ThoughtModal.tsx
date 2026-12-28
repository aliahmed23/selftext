"use client";

import { useEffect, useRef, useState } from "react";
import { THOUGHT_STATUSES, type Thought, type ThoughtStatus } from "@/lib/types";
import { formatDate } from "@/lib/date";
import ArchiveButton from "./ArchiveButton";
import CopyButton from "./CopyButton";
import DeleteButton from "./DeleteButton";
import VoiceMemo from "./VoiceMemo";

type Patch = Partial<Pick<Thought, "text" | "category" | "status">>;

export default function ThoughtModal({
  thought,
  onClose,
  onDelete,
  onArchive,
  onChange,
}: {
  thought: Thought;
  onClose: () => void;
  onDelete: () => void;
  /** Archives the card, or puts it back if it's archived. */
  onArchive: () => void;
  onChange: (patch: Patch) => void;
}) {
  const [saveState, setSaveState] = useState<"saved" | "saving" | "failed">("saved");
  const pending = useRef<Patch>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function save() {
    if (timer.current) clearTimeout(timer.current);
    const patch = pending.current;
    if (Object.keys(patch).length === 0) return;
    pending.current = {};

    const res = await fetch(`/api/thoughts/${thought.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
      keepalive: true,
    }).catch(() => null);

    if (!res?.ok) {
      // Keep the edit so the next save retries it, without undoing newer typing.
      pending.current = { ...patch, ...pending.current };
      setSaveState("failed");
    } else if (Object.keys(pending.current).length === 0) {
      setSaveState("saved");
    }
  }

  function change(patch: Patch) {
    onChange(patch);
    pending.current = { ...pending.current, ...patch };
    setSaveState("saving");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(save, 600);
  }

  function close() {
    save();
    onClose();
  }

  function handleArchive() {
    save();
    onArchive();
  }

  function handleDelete() {
    if (timer.current) clearTimeout(timer.current);
    pending.current = {};
    onDelete();
  }

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  });

  return (
    <div className="modal-overlay" onClick={close}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="Thought"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal__body">
          <div className="thought-modal__header">
            <p className="field-label">Thought</p>
            <button
              type="button"
              className="thought-modal__close"
              aria-label="Close"
              onClick={close}
            >
              &times;
            </button>
          </div>
          <textarea
            className="field-textarea thought-modal__text"
            aria-label="Thought"
            value={thought.text ?? ""}
            onChange={(e) => change({ text: e.target.value })}
          />

          {thought.voice_memo && (
            <div>
              <p className="field-label">Voice memo</p>
              <VoiceMemo src={thought.voice_memo} />
            </div>
          )}

          <div>
            <p className="field-label">Status</p>
            <select
              className="field-input"
              aria-label="Status"
              value={thought.status}
              onChange={(e) => change({ status: e.target.value as ThoughtStatus })}
            >
              {THOUGHT_STATUSES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="field-label">Category</p>
            <input
              className="field-input"
              aria-label="Category"
              value={thought.category ?? ""}
              onChange={(e) => change({ category: e.target.value })}
              placeholder="1 or 2 words"
            />
          </div>

          <div>
            <p className="field-label">Date Sent</p>
            <p className="field-value">{formatDate(thought.created_at)}</p>
          </div>

          {thought.text && (
            <div className="link-actions">
              <CopyButton text={thought.text} className="btn" label="Copy" title="Copy text" />
            </div>
          )}

          <div className="modal__footer">
            <div className="modal__tools">
              <DeleteButton className="modal__delete" onDelete={handleDelete} />
              <ArchiveButton
                className="modal__archive"
                archived={thought.archived_at !== null}
                onClick={handleArchive}
                showLabel
              />
            </div>
            <span className="save-indicator" role="status">
              {saveState === "saving"
                ? "Saving..."
                : saveState === "failed"
                  ? "Couldn't save"
                  : "Saved"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
