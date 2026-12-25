"use client";

import { useEffect, useState } from "react";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import Column from "./Column";
import ContextMenu from "./ContextMenu";
import CardModal from "./CardModal";
import { REVIEW_STATUSES, type ReviewStatus, type Capture } from "@/lib/types";

export default function Board() {
  const [captures, setCaptures] = useState<Capture[]>([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number; id: string } | null>(null);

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

  if (loading) {
    return <div className="board">Loading...</div>;
  }

  return (
    <>
      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <div className="board">
          {REVIEW_STATUSES.map((col) => (
            <Column
              key={col.id}
              id={col.id}
              label={col.label}
              captures={captures.filter((c) => c.review_status === col.id)}
              onOpen={handleOpen}
              onContextMenu={handleContextMenu}
              onDelete={handleDelete}
            />
          ))}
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
