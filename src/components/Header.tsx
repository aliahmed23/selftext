export default function Header({ children }: { children?: React.ReactNode }) {
  return (
    <header className="app-header">
      <img src="/logo-placeholder.svg" alt="SelfText logo" className="app-header__logo" />
      <h1 className="app-header__title">SelfText</h1>
      {children}
    </header>
  );
}
