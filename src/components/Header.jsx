export default function Header() {
  return (
    <header className="site-header">
      <a className="brand" href="#top" aria-label="HireBrief home">
        <span className="brand-mark" aria-hidden="true">H</span>
        <span>HireBrief</span>
      </a>
      <nav aria-label="Primary">
        <a href="#brief">Brief</a>
        <a href="#plan">Plan</a>
        <a href="#history">Saved plans</a>
        <a href="https://github.com/maryamsohail32/HireBrief" target="_blank" rel="noreferrer">GitHub</a>
      </nav>
    </header>
  );
}
