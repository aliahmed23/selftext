"use client";

import { useState } from "react";
import ArchiveBoard from "./ArchiveBoard";
import Board from "./Board";
import type { View } from "./Header";
import ThoughtsBoard from "./ThoughtsBoard";

export default function Home() {
  const [view, setView] = useState<View>("links");
  const nav = { view, onChange: setView };

  if (view === "archive") return <ArchiveBoard nav={nav} />;
  return view === "links" ? <Board nav={nav} /> : <ThoughtsBoard nav={nav} />;
}
