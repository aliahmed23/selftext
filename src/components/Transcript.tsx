"use client";

import { useEffect, useState } from "react";
import CopyButton from "./CopyButton";

type State =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "ready"; text: string | null };

export default function Transcript({ captureId }: { captureId: string }) {
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    setState({ kind: "loading" });
    fetch(`/api/captures/${captureId}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => setState({ kind: "ready", text: data.capture.transcript ?? null }))
      .catch(() => {
        if (!controller.signal.aborted) setState({ kind: "error" });
      });
    return () => controller.abort();
  }, [captureId]);

  if (state.kind === "ready" && state.text) {
    return (
      <details className="transcript">
        <summary className="transcript__toggle">Transcript</summary>
        <div className="transcript__text">{state.text}</div>
        <CopyButton text={state.text} className="btn" label="Copy transcript" title="Copy transcript" />
      </details>
    );
  }

  return (
    <div>
      <p className="field-label">Transcript</p>
      <p className="field-value field-value--muted">
        {state.kind === "loading"
          ? "Loading..."
          : state.kind === "error"
            ? "Couldn't load the transcript"
            : "No transcript"}
      </p>
    </div>
  );
}
