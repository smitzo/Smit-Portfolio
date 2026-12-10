import { navItems, profile } from "../data/portfolio";
import { SiteHeader } from "../components/layout/SiteHeader";
import { ContactSection } from "../components/sections/ContactSection";

export default function BlogLayout({ children }) {
  return (
    <div className="site-shell" id="top">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader profile={profile} navItems={navItems} current="/blogs" />
      <main className="blog-main" id="main-content" tabIndex={-1}>
        {children}
      </main>
      <ContactSection profile={profile} />
    </div>
  );
}
