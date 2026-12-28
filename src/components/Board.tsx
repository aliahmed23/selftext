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
import Header, { type Nav } from "./Header";
import SearchBox from "./SearchBox";
import CategoryFilter from "./CategoryFilter";
import { ALL_CATEGORIES, categoryOptions, inCategory } from "@/lib/categories";
import Column from "./Column";
import ContextMenu from "./ContextMenu";
import CardModal from "./CardModal";
import { REVIEW_STATUSES, type ReviewStatus, type Capture } from "@/lib/types";
import { archiveSettled, setArchived } from "@/lib/archive";
import { matchesSearch, searchTerms } from "@/lib/search";
import { useTranscriptSearch } from "@/lib/useTranscriptSearch";

export default function Board({ nav }: { nav: Nav }) {
  const [captures, setCaptures] = useState<Capture[]>([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number; id: string } | null>(null);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL_CATEGORIES);

  const terms = searchTerms(query);
  const { transcripts, describe } = useTranscriptSearch(terms);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  useEffect(() => {
    archiveSettled()
      .then(() => fetch("/api/captures"))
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

  async function handleArchive(id: string) {
    setMenu(null);
    if (openId === id) setOpenId(null);
    const archived = captures.find((c) => c.id === id);
    setCaptures((prev) => prev.filter((c) => c.id !== id));

    if (!(await setArchived("captures", id, true)) && archived) {
      setCaptures((prev) =>
        [...prev, archived].sort((a, b) => b.created_at.localeCompare(a.created_at))
      );
      window.alert("Couldn't archive that card. Please try again.");
    }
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

  const header = (
    <Header nav={nav}>
      <SearchBox
        value={query}
        onChange={setQuery}
        label="Search links"
        status={loading ? "" : describe(visible.length)}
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
                    onArchive={handleArchive}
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
          onArchive={() => handleArchive(menu.id)}
          onDelete={() => handleDelete(menu.id)}
          onClose={() => setMenu(null)}
        />
      )}

      {openCapture && (
        <CardModal
          capture={openCapture}
          onClose={() => setOpenId(null)}
          onDelete={() => handleDelete(openCapture.id)}
          onArchive={() => handleArchive(openCapture.id)}
          onSaved={(patch) => handleSaved(openCapture.id, patch)}
        />
      )}
    </>
  );
}
