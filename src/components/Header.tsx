import { ArchiveIcon } from "./ArchiveButton";

export type View = "links" | "thoughts" | "archive";

export interface Nav {
  view: View;
  onChange: (view: View) => void;
}

const TABS: { id: View; label: string }[] = [
  { id: "links", label: "Links" },
  { id: "thoughts", label: "Thoughts" },
];

export default function Header({ nav, children }: { nav: Nav; children?: React.ReactNode }) {
  return (
    <header className="app-header">
      <img src="/logo.png" alt="SelfText logo" className="app-header__logo" />
      <h1 className="app-header__title">SelfText</h1>
      <div className="view-toggle" role="group" aria-label="Choose what to show">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className="view-toggle__btn"
            aria-pressed={nav.view === t.id}
            onClick={() => nav.onChange(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {children}
      <div className="view-toggle archive-nav">
        <button
          type="button"
          className="view-toggle__btn archive-nav__btn"
          aria-label="Archive"
          aria-pressed={nav.view === "archive"}
          onClick={() => nav.onChange("archive")}
        >
          <ArchiveIcon />
          <span className="archive-nav__label">Archive</span>
        </button>
      </div>
    </header>
  );
}
