"use client";

import { useEffect, useState } from "react";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import Card from "./Card";
import Header from "./Header";
import SearchBox from "./SearchBox";
import CategoryFilter from "./CategoryFilter";
import { ALL_CATEGORIES, categoryOptions, inCategory } from "@/lib/categories";
import Column from "./Column";
import ContextMenu from "./ContextMenu";
import CardModal from "./CardModal";
import { REVIEW_STATUSES, type ReviewStatus, type Capture } from "@/lib/types";
import { matchesSearch, searchTerms, type TranscriptMatches } from "@/lib/search";

export default function Board({ toggle }: { toggle: React.ReactNode }) {
  const [captures, setCaptures] = useState<Capture[]>([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number; id: string } | null>(null);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL_CATEGORIES);
  const [transcripts, setTranscripts] = useState<TranscriptMatches>({});
  const [transcriptSearch, setTranscriptSearch] = useState<"idle" | "searching" | "failed">("idle");

  const terms = searchTerms(query);
  const termsKey = terms.join(" ");

  // Transcripts aren't loaded with the board, so look those up on the server.
  useEffect(() => {
    if (!termsKey) {
      setTranscriptSearch("idle");
      return;
    }
    const controller = new AbortController();
    setTranscriptSearch("searching");
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/captures/search?q=${encodeURIComponent(termsKey)}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setTranscripts(data.matches);
        setTranscriptSearch("idle");
      } catch {
        if (!controller.signal.aborted) setTranscriptSearch("failed");
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [termsKey]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  useEffect(() => {
    fetch("/api/captures")
      .then((res) => res.json())
      .then((data) => setCaptures(data.captures ?? []))
      .finally(() => setLoading(false));
  }, []);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;

    const captureId = active.id as string;
    const newStatus = over.id as ReviewStatus;
    const current = captures.find((c) => c.id === captureId);
    if (!current || current.review_status === newStatus) return;

    setCaptures((prev) =>
      prev.map((c) => (c.id === captureId ? { ...c, review_status: newStatus } : c))
    );

    fetch(`/api/captures/${captureId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ review_status: newStatus }),
    });
  }

  function handleOpen(id: string) {
    setOpenId(id);
  }

  function handleContextMenu(e: React.MouseEvent, id: string) {
    e.preventDefault();
    setMenu({ x: e.clientX, y: e.clientY, id });
  }

  async function handleDelete(id: string) {
    setMenu(null);
    if (openId === id) setOpenId(null);
    const removed = captures.find((c) => c.id === id);
    setCaptures((prev) => prev.filter((c) => c.id !== id));

    const res = await fetch(`/api/captures/${id}`, { method: "DELETE" }).catch(() => null);
    if (!res?.ok && removed) {
      setCaptures((prev) =>
        [...prev, removed].sort((a, b) => b.created_at.localeCompare(a.created_at))
      );
      window.alert("Couldn't delete that card. Please try again.");
    }
  }

  function handleSaved(id: string, patch: Partial<Capture>) {
    setCaptures((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }

  const openCapture = captures.find((c) => c.id === openId) ?? null;

  const categories = categoryOptions(captures);
  // If the last card in the chosen category goes away, show everything again.
  const activeCategory = categories.some((c) => c.key === category)
    ? category
    : ALL_CATEGORIES;
  const visible = captures.filter(
    (c) =>
      inCategory(c, activeCategory) &&
      (!terms.length || matchesSearch(c, terms, transcripts))
  );

  const searchStatus = !terms.length
    ? ""
    : transcriptSearch === "failed"
      ? `${visible.length} found (couldn't search transcripts)`
      : transcriptSearch === "searching" && visible.length === 0
        ? "Searching..."
        : visible.length === 0
          ? "No matches"
          : `${visible.length} found`;

  const header = (
    <Header>
      {toggle}
      <SearchBox
        value={query}
        onChange={setQuery}
        label="Search links"
        status={loading ? "" : searchStatus}
      >
        <CategoryFilter options={categories} value={activeCategory} onChange={setCategory} />
      </SearchBox>
    </Header>
  );

  if (loading) {
    return (
      <>
        {header}
        <div className="board">Loading...</div>
      </>
    );
  }

  return (
    <>
      {header}
      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <div className="board">
          {REVIEW_STATUSES.map((col) => {
            const items = visible.filter((c) => c.review_status === col.id);
            return (
              <Column key={col.id} id={col.id} label={col.label} count={items.length}>
                {items.map((capture) => (
                  <Card
                    key={capture.id}
                    capture={capture}
                    onOpen={handleOpen}
                    onContextMenu={handleContextMenu}
                    onDelete={handleDelete}
                  />
                ))}
              </Column>
            );
          })}
        </div>
      </DndContext>

      {menu && (
        <ContextMenu
          x={menu.x}
          y={menu.y}
          onDelete={() => handleDelete(menu.id)}
          onClose={() => setMenu(null)}
        />
      )}

      {openCapture && (
        <CardModal
          capture={openCapture}
          onClose={() => setOpenId(null)}
          onDelete={() => handleDelete(openCapture.id)}
          onSaved={(patch) => handleSaved(openCapture.id, patch)}
        />
      )}
    </>
  );
}
