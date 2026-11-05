import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { GithubLogo } from "../ui/BrandLogos";
import { DeveloperWorkbench } from "../visuals/DeveloperWorkbench";

export function HeroSection({ profile }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="hero-eyebrow">
          <span className="status-dot" aria-hidden="true" />
          Software Developer / Backend &amp; AI
        </p>
        <h1 id="hero-title">
          Smit Joshi<span>.</span>
        </h1>
        <p className="hero-statement">Backend systems.<br />Practical AI. Thoughtfully built.</p>
        <p className="hero-description">
          I build the systems behind useful software. Currently at{" "}
          <a
            className="inline-link"
            href={profile.odoo}
            target="_blank"
            rel="noreferrer"
          >
            Odoo
          </a>
          , working on accounting, invoicing, and automation.
        </p>
        <div className="hero-actions">
          <a className="button" href="#projects">
            Explore my work
            <ArrowDownRight size={17} aria-hidden="true" />
          </a>
          <a
            className="button button-outline"
            href={profile.github}
            target="_blank"
            rel="noreferrer"
          >
            <GithubLogo size={16} />
            GitHub
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
        <p className="hero-location">Gandhinagar, India</p>
      </div>
      <DeveloperWorkbench />
    </section>
  );
}
