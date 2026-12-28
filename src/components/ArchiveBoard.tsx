"use client";

import { useEffect, useState } from "react";
import { archiveSettled, setArchived } from "@/lib/archive";
import { ALL_CATEGORIES, categoryOptions, inCategory } from "@/lib/categories";
import { matchesSearch, searchTerms, thoughtMatchesSearch } from "@/lib/search";
import type { Capture, Thought } from "@/lib/types";
import { useTranscriptSearch } from "@/lib/useTranscriptSearch";
import Card from "./Card";
import CardModal from "./CardModal";
import CategoryFilter from "./CategoryFilter";
import Header, { type Nav } from "./Header";
import SearchBox from "./SearchBox";
import ThoughtCard from "./ThoughtCard";
import ThoughtModal from "./ThoughtModal";

type Item =
  | { kind: "captures"; id: string; data: Capture }
  | { kind: "thoughts"; id: string; data: Thought };

function newestFirst(items: Item[]): Item[] {
  return [...items].sort((a, b) =>
    (b.data.archived_at ?? "").localeCompare(a.data.archived_at ?? "")
  );
}

/** Archived links and thoughts together, most recently archived first. */
export default function ArchiveBoard({ nav }: { nav: Nav }) {
  const [items, setItems] = useState<Item[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "failed">("loading");
  const [openId, setOpenId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL_CATEGORIES);

  const terms = searchTerms(query);
  const { transcripts, describe } = useTranscriptSearch(terms);

  useEffect(() => {
    const controller = new AbortController();
    async function load(path: string) {
      const res = await fetch(path, { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    }
    archiveSettled()
      .then(() =>
        Promise.all([load("/api/captures?archived=true"), load("/api/thoughts?archived=true")])
      )
      .then(([links, thoughts]) => {
        setItems(
          newestFirst([
            ...links.captures.map((c: Capture) => ({ kind: "captures", id: c.id, data: c })),
            ...thoughts.thoughts.map((t: Thought) => ({ kind: "thoughts", id: t.id, data: t })),
          ])
        );
        setLoadState("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadState("failed");
      });
    return () => controller.abort();
  }, []);

  function applyPatch(id: string, patch: Partial<Capture> | Partial<Thought>) {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? ({ ...i, data: { ...i.data, ...patch } } as Item) : i))
    );
  }

  /** Takes the card off the page, and puts it back if the change fails. */
  async function remove(item: Item, change: Promise<boolean>, failure: string) {
    setOpenId(null);
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    if (!(await change)) {
      setItems((prev) => newestFirst([...prev, item]));
      window.alert(failure);
    }
  }

  function handleRestore(item: Item) {
    remove(
      item,
      setArchived(item.kind, item.id, false),
      "Couldn't move that card out of the archive. Please try again."
    );
  }

  function handleDelete(item: Item) {
    remove(
      item,
      fetch(`/api/${item.kind}/${item.id}`, { method: "DELETE" }).then(
        (res) => res.ok,
        () => false
      ),
      "Couldn't delete that card. Please try again."
    );
  }

  const categories = categoryOptions(items.map((i) => i.data));
  // If the last card in the chosen category goes away, show everything again.
  const activeCategory = categories.some((c) => c.key === category) ? category : ALL_CATEGORIES;
  const visible = items.filter(
    (i) =>
      inCategory(i.data, activeCategory) &&
      (i.kind === "captures"
        ? matchesSearch(i.data, terms, transcripts)
        : thoughtMatchesSearch(i.data, terms))
  );
  const open = items.find((i) => i.id === openId);

  return (
    <>
      <Header nav={nav}>
        <SearchBox
          value={query}
          onChange={setQuery}
          label="Search archive"
          status={loadState === "ready" ? describe(visible.length) : ""}
        >
          <CategoryFilter options={categories} value={activeCategory} onChange={setCategory} />
        </SearchBox>
      </Header>

      {loadState !== "ready" ? (
        <div className="board">
          {loadState === "loading"
            ? "Loading..."
            : "Couldn't load your archive. Refresh to try again."}
        </div>
      ) : items.length === 0 ? (
        <p className="archive-empty">Nothing archived yet.</p>
      ) : (
        <div className="archive">
          {visible.map((item) =>
            item.kind === "captures" ? (
              <Card
                key={item.id}
                capture={item.data}
                onOpen={setOpenId}
                onDelete={() => handleDelete(item)}
                onArchive={() => handleRestore(item)}
              />
            ) : (
              <ThoughtCard
                key={item.id}
                thought={item.data}
                onOpen={setOpenId}
                onDelete={() => handleDelete(item)}
                onArchive={() => handleRestore(item)}
              />
            )
          )}
        </div>
      )}

      {open?.kind === "captures" && (
        <CardModal
          key={open.id}
          capture={open.data}
          onClose={() => setOpenId(null)}
          onDelete={() => handleDelete(open)}
          onArchive={() => handleRestore(open)}
          onSaved={(patch) => applyPatch(open.id, patch)}
        />
      )}
      {open?.kind === "thoughts" && (
        <ThoughtModal
          key={open.id}
          thought={open.data}
          onClose={() => setOpenId(null)}
          onDelete={() => handleDelete(open)}
          onArchive={() => handleRestore(open)}
          onChange={(patch) => applyPatch(open.id, patch)}
        />
      )}
    </>
  );
}
