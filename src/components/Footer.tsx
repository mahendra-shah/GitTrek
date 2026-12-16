import Link from "next/link";
import { ArrowUpRight, Heart } from "lucide-react";
import { SITE_FOOTER_BLURB, SPONSOR_URL } from "@/lib/site-copy";

const PRODUCT_LINKS = [
  { label: "Find issues", href: "/" },
  { label: "Badge tracker", href: "/badges" },
  { label: "Beginner's guide", href: "/guide" },
  { label: "About", href: "/about" },
  { label: "FAQ", href: "/about#faq" },
];

const DEV_LINKS = [
  { label: "Source code", href: "https://github.com/mahendra-shah/GitTrek" },
  { label: "Sponsor", href: SPONSOR_URL },
  { label: "Report a bug", href: "https://github.com/mahendra-shah/GitTrek/issues" },
  { label: "GitHub", href: "https://github.com/mahendra-shah" },
  { label: "X / Twitter", href: "https://twitter.com/mahendra_xp" },
];

export function Footer() {
  return (
    <footer className="gt-footer">
      <div className="gt-container">
        <div className="gt-footer-top">
          <div className="gt-footer-brand">
            <Link href="/" className="gt-logo">
              <picture>
                <source srcSet="/logo-light.svg" media="(prefers-color-scheme: dark)" />
                <img src="/logo-dark.svg" alt="" />
              </picture>
              <span>Git<span className="gt-logo-accent">Trek</span></span>
            </Link>
            <p className="gt-footer-blurb">{SITE_FOOTER_BLURB}</p>
            <a href={SPONSOR_URL} target="_blank" rel="noopener noreferrer" className="gt-sponsor-btn">
              <Heart size={14} aria-hidden="true" /> Sponsor GitTrek
            </a>
            <p className="gt-sponsor-note">Free forever. Sponsoring keeps the API costs covered and earns you GitHub&apos;s Public Sponsor badge.</p>
          </div>

          <nav className="gt-footer-col" aria-label="Product">
            <h2 className="gt-section-label">Product</h2>
            <ul>
              {PRODUCT_LINKS.map(l => (
                <li key={l.href}><Link href={l.href} className="gt-footer-link">{l.label}</Link></li>
              ))}
            </ul>
          </nav>

          <nav className="gt-footer-col" aria-label="Developers">
            <h2 className="gt-section-label">Developers</h2>
            <ul>
              {DEV_LINKS.map(l => (
                <li key={l.href}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className="gt-footer-link">
                    {l.label} <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="gt-footer-bottom">
          <span>© {new Date().getFullYear()} Mahendra Shah · Built on the GitHub GraphQL API</span>
          <span style={{ display: "inline-flex", gap: 6 }}>
            <span className="gt-chip gt-chip--accent gt-chip--tiny">Open source</span>
            <span className="gt-chip gt-chip--safe gt-chip--tiny">Free to use</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
