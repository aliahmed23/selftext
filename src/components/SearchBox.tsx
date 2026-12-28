"use client";

export default function SearchBox({
  value,
  onChange,
  label,
  status,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  status: string;
}) {
  return (
    <div className="search">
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
