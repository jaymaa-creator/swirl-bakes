export default function SiteFooter({ brand }) {
  return (
    <footer className="shop-footer">
      <a className="wordmark" href="#original" aria-label={brand.name + " — back to top"}>
        <img src="/logo_stamp.png" alt={brand.name} />
      </a>
      <nav aria-label="Footer">
        <a href="#menu">Menu</a>
        <a href="#story">About</a>
        <a href="#how">Pickup &amp; delivery</a>
        <a href="#privacy">Privacy</a>
        <a href={brand.instagramUrl} target="_blank" rel="noreferrer">Instagram ↗</a>
      </nav>
      <span>© {new Date().getFullYear()} {brand.name} · Joo Chiat, Singapore</span>
    </footer>
  );
}
