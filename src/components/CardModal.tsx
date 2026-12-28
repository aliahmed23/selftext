"use client";

import { useEffect, useRef, useState } from "react";
import { REVIEW_STATUSES, type Capture, type ReviewStatus } from "@/lib/types";
import { formatDate } from "@/lib/date";
import ArchiveButton from "./ArchiveButton";
import CopyButton from "./CopyButton";
import DeleteButton from "./DeleteButton";
import Thumb from "./Thumb";
import Transcript from "./Transcript";

export default function CardModal({
  capture,
  onClose,
  onDelete,
  onArchive,
  onSaved,
}: {
  capture: Capture;
  onClose: () => void;
  onDelete: () => void;
  /** Archives the card, or puts it back if it's archived. */
  onArchive: () => void;
  onSaved: (patch: Partial<Capture>) => void;
}) {
  const [title, setTitle] = useState(capture.title ?? "");
  const [url, setUrl] = useState(capture.url ?? "");
  const [notes, setNotes] = useState(capture.user_notes ?? "");
  const [category, setCategory] = useState(capture.category ?? "");
  const [summary, setSummary] = useState(capture.summary ?? "");
  const [thumbnail, setThumbnail] = useState(capture.thumbnail ?? "");
  const [reviewStatus, setReviewStatus] = useState<ReviewStatus>(capture.review_status);
  const [editingLinks, setEditingLinks] = useState(false);
  const [saving, setSaving] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const firstRun = useRef(true);
  const pendingSave = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setSaving(true);
    const save = async () => {
      pendingSave.current = null;
      const patch = {
        title,
        url,
        user_notes: notes,
        category,
        summary,
        thumbnail,
        review_status: reviewStatus,
      };
      try {
        const res = await fetch(`/api/captures/${capture.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
          keepalive: true,
        });
        if (res.ok) {
          onSaved(patch);
        }
      } finally {
        setSaving(false);
      }
    };
    pendingSave.current = save;
    debounceRef.current = setTimeout(save, 600);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, url, notes, category, summary, thumbnail, reviewStatus]);

  // Closing or archiving right after an edit still saves it.
  useEffect(() => () => pendingSave.current?.(), []);

  function handleDelete() {
    pendingSave.current = null;
    onDelete();
  }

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
          {capture.url ? (
            <a
              href={capture.url}
              target="_blank"
              rel="noopener noreferrer"
              title="Open link"
              aria-label="Open link"
              className="modal__thumb-link"
            >
              <Thumb id={capture.id} src={capture.thumbnail} className="modal__thumb" />
            </a>
          ) : (
            <Thumb id={capture.id} src={capture.thumbnail} className="modal__thumb" />
          )}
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

          <div className="link-actions">
            {url && (
              <>
                <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn--primary">
                  Link <span aria-hidden="true">&#8599;</span>
                </a>
                <CopyButton text={url} className="btn" label="Copy" />
              </>
            )}
            {thumbnail && (
              <a href={thumbnail} target="_blank" rel="noopener noreferrer" className="btn">
                Thumbnail
              </a>
            )}
            <button
              type="button"
              className="btn btn--quiet"
              aria-expanded={editingLinks}
              onClick={() => setEditingLinks((open) => !open)}
            >
              {editingLinks ? "Done" : "Edit links"}
            </button>
          </div>

          {editingLinks && (
            <>
              <div>
                <p className="field-label">Link</p>
                <input
                  className="field-input"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://"
                />
              </div>
              <div>
                <p className="field-label">Thumbnail</p>
                <input
                  className="field-input"
                  value={thumbnail}
                  onChange={(e) => setThumbnail(e.target.value)}
                  placeholder="Image URL"
                />
              </div>
            </>
          )}

          <div>
            <p className="field-label">Status</p>
            <select
              className="field-input"
              aria-label="Status"
              value={reviewStatus}
              onChange={(e) => setReviewStatus(e.target.value as ReviewStatus)}
            >
              {REVIEW_STATUSES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="field-label">Category</p>
            <input
              className="field-input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="1 or 2 words"
            />
          </div>

          <div>
            <p className="field-label">Summary</p>
            <textarea
              className="field-textarea"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="What this is about"
            />
          </div>

          <Transcript captureId={capture.id} />

          <div>
            <p className="field-label">Date Sent</p>
            <p className="field-value">{formatDate(capture.created_at)}</p>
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

          <div className="modal__footer">
            <div className="modal__tools">
              <DeleteButton className="modal__delete" onDelete={handleDelete} />
              <ArchiveButton
                className="modal__archive"
                archived={capture.archived_at !== null}
                onClick={onArchive}
                showLabel
              />
            </div>
            <span className="save-indicator">{saving ? "Saving..." : "Saved"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
