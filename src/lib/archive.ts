let lastChange: Promise<unknown> = Promise.resolve();

/** Archives a card or puts it back. Resolves to whether it worked. */
export function setArchived(
  kind: "captures" | "thoughts",
  id: string,
  archived: boolean
): Promise<boolean> {
  const change = fetch(`/api/${kind}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ archived }),
    keepalive: true,
  }).then(
    (res) => res.ok,
    () => false
  );
  lastChange = Promise.all([lastChange, change]);
  return change;
}

/** Wait for this before loading a view, so a card archived a moment ago is in the right place. */
export function archiveSettled(): Promise<unknown> {
  return lastChange;
}
