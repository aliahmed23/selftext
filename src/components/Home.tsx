"use client";

import { useState } from "react";
import Board from "./Board";
import ThoughtsBoard from "./ThoughtsBoard";

type View = "links" | "thoughts";

const VIEWS: { id: View; label: string }[] = [
  { id: "links", label: "Links" },
  { id: "thoughts", label: "Thoughts" },
];

export default function Home() {
  const [view, setView] = useState<View>("links");

  const toggle = (
    <div className="view-toggle" role="group" aria-label="Choose what to show">
      {VIEWS.map((v) => (
        <button
          key={v.id}
          type="button"
          className="view-toggle__btn"
          aria-pressed={view === v.id}
          onClick={() => setView(v.id)}
        >
          {v.label}
        </button>
      ))}
    </div>
  );

  return view === "links" ? <Board toggle={toggle} /> : <ThoughtsBoard toggle={toggle} />;
}
