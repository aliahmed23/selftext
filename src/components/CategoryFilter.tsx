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
    <div className={`category-filter${value ? " category-filter--active" : ""}`}>
      <select
        className="category-filter__select"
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
      <svg className="category-filter__arrow" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 9l6 6 6-6" />
      </svg>
    </div>
  );
}
