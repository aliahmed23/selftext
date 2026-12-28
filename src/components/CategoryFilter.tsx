"use client";

import { ALL_CATEGORIES, type CategoryOption } from "@/lib/categories";

export default function CategoryFilter({
  options,
  value,
  onChange,
}: {
  options: CategoryOption[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <select
      className={`field-input category-filter${value ? " category-filter--active" : ""}`}
      aria-label="Filter by category"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value={ALL_CATEGORIES}>All categories</option>
      {options.map((o) => (
        <option key={o.key} value={o.key}>
          {o.label} ({o.count})
        </option>
      ))}
    </select>
  );
}
