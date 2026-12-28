"use client";

import { useEffect, useState } from "react";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { THOUGHT_STATUSES, type Thought, type ThoughtStatus } from "@/lib/types";
import { archiveSettled, setArchived } from "@/lib/archive";
import { searchTerms, thoughtMatchesSearch } from "@/lib/search";
import Column from "./Column";
import Header, { type Nav } from "./Header";
import SearchBox from "./SearchBox";
import CategoryFilter from "./CategoryFilter";
import { ALL_CATEGORIES, categoryOptions, inCategory } from "@/lib/categories";
import ThoughtCard from "./ThoughtCard";
import ThoughtModal from "./ThoughtModal";

export default function ThoughtsBoard({ nav }: { nav: Nav }) {
  const [thoughts, setThoughts] = useState<Thought[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "failed">("loading");
  const [openId, setOpenId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL_CATEGORIES);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  useEffect(() => {
    const controller = new AbortController();
    archiveSettled()
      .then(() => fetch("/api/thoughts", { signal: controller.signal }))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setThoughts(data.thoughts);
        setLoadState("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadState("failed");
      });
    return () => controller.abort();
  }, []);

  function applyPatch(id: string, patch: Partial<Thought>) {
    setThoughts((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }

  async function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over) return;
    const id = active.id as string;
    const status = over.id as ThoughtStatus;
    const current = thoughts.find((t) => t.id === id);
    if (!current || current.status === status) return;

    applyPatch(id, { status });
    const res = await fetch(`/api/thoughts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }).catch(() => null);
    if (!res?.ok) {
      applyPatch(id, { status: current.status });
      window.alert("Couldn't move that thought. Please try again.");
    }
  }

  async function handleArchive(id: string) {
    if (openId === id) setOpenId(null);
    const archived = thoughts.find((c) => c.id === id);
    setThoughts((prev) => prev.filter((c) => c.id !== id));

    if (!(await setArchived("thoughts", id, true)) && archived) {
      setThoughts((prev) =>
        [...prev, archived].sort((a, b) => b.created_at.localeCompare(a.created_at))
      );
      window.alert("Couldn't archive that thought. Please try again.");
    }
  }

  async function handleDelete(id: string) {
    if (openId === id) setOpenId(null);
    const removed = thoughts.find((t) => t.id === id);
    setThoughts((prev) => prev.filter((t) => t.id !== id));

    const res = await fetch(`/api/thoughts/${id}`, { method: "DELETE" }).catch(() => null);
    if (!res?.ok && removed) {
      setThoughts((prev) =>
        [...prev, removed].sort((a, b) => b.created_at.localeCompare(a.created_at))
      );
      window.alert("Couldn't delete that thought. Please try again.");
    }
  }

  const terms = searchTerms(query);
  const categories = categoryOptions(thoughts);
  // If the last card in the chosen category goes away, show everything again.
  const activeCategory = categories.some((c) => c.key === category)
    ? category
    : ALL_CATEGORIES;
  const visible = thoughts.filter(
    (t) => inCategory(t, activeCategory) && thoughtMatchesSearch(t, terms)
  );
  const searchStatus =
    !terms.length || loadState !== "ready"
      ? ""
      : visible.length
        ? `${visible.length} found`
        : "No matches";

  const open = thoughts.find((t) => t.id === openId);

  return (
    <>
      <Header nav={nav}>
        <SearchBox value={query} onChange={setQuery} label="Search thoughts" status={searchStatus}>
          <CategoryFilter options={categories} value={activeCategory} onChange={setCategory} />
        </SearchBox>
      </Header>

      {loadState !== "ready" ? (
        <div className="board">
          {loadState === "loading"
            ? "Loading..."
            : "Couldn't load your thoughts. Refresh to try again."}
        </div>
      ) : (
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <div className="board">
            {THOUGHT_STATUSES.map((col) => {
              const items = visible.filter((t) => t.status === col.id);
              return (
                <Column key={col.id} id={col.id} label={col.label} count={items.length}>
                  {items.map((t) => (
                    <ThoughtCard
                      key={t.id}
                      thought={t}
                      onOpen={setOpenId}
                      onDelete={handleDelete}
                      onArchive={handleArchive}
                    />
                  ))}
                </Column>
              );
            })}
          </div>
        </DndContext>
      )}

      {open && (
        <ThoughtModal
          key={open.id}
          thought={open}
          onClose={() => setOpenId(null)}
          onDelete={() => handleDelete(open.id)}
          onArchive={() => handleArchive(open.id)}
          onChange={(patch) => applyPatch(open.id, patch)}
        />
      )}
    </>
  );
}
