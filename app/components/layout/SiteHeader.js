import Link from "next/link";
import { ThemeToggle } from "../ui/ThemeToggle";

export function SiteHeader({ profile, navItems, current }) {
  return (
    <header className="site-header">
      <Link className="wordmark" href="/" aria-label={`${profile.name} home`}>
        <svg
          viewBox="0 0 28 28"
          width="26"
          height="26"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M14 2L25 8.5V20L14 26L3 20V8.5L14 2Z"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path
            d="M3 8.5L14 15L25 8.5M14 15V26M8.5 5L19.5 11.5"
            stroke="currentColor"
            strokeWidth="1.4"
          />
        </svg>
        <span>
          smitjoshi<span className="wordmark-dot">.</span>
        </span>
      </Link>
      <div className="header-actions">
        <ThemeToggle />
        <nav className="nav-links" aria-label="Primary navigation">
          {navItems.map(([label, href]) => (
            <Link
              className={`nav-link ${href === "#contact" ? "nav-contact" : ""}`}
              key={href}
              href={href}
              aria-current={current === href ? "page" : undefined}
            >
              {label}
              {href === "#contact" ? <span aria-hidden="true">↗</span> : null}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
