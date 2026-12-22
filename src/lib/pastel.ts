const PASTELS = [
  "#FDE2E4",
  "#E2ECE9",
  "#DFE7FD",
  "#FFF1D0",
  "#E4D8F5",
  "#D0F4DE",
  "#FCE1E4",
  "#D6E2E9",
  "#FCF4DD",
  "#E8DFF5",
];

export function pastelForId(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return PASTELS[hash % PASTELS.length];
}
