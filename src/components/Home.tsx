"use client";

import { useState } from "react";
import ArchiveBoard from "./ArchiveBoard";
import Board from "./Board";
import type { View } from "./Header";
import ThoughtsBoard from "./ThoughtsBoard";
import { useNewCards } from "@/lib/useNewCards";

export default function Home() {
  const [view, setView] = useState<View>("links");
  const { visit, counts } = useNewCards(view);
  const nav = { view, onChange: setView, newCounts: counts };

  if (view === "archive") return <ArchiveBoard key={visit} nav={nav} />;
  return view === "links" ? <Board key={visit} nav={nav} /> : <ThoughtsBoard key={visit} nav={nav} />;
}
