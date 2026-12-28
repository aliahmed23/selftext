"use client";

export default function SearchBox({
  value,
  onChange,
  label,
  status,
  children,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  status: string;
  /** Filters shown beside the box. */
  children?: React.ReactNode;
}) {
  return (
    <div className="search">
      {children}
      <input
        type="search"
        className="field-input search__input"
        placeholder={label}
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <span className="search__status" role="status">
        {status}
      </span>
    </div>
  );
}
