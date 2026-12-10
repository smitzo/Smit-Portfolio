import { ArrowDownRight, ArrowUpRight, FileText } from "lucide-react";
import { GithubLogo, LinkedInLogo } from "../ui/BrandLogos";
import { HeroScene } from "../visuals/HeroScene";

export function HeroSection({ profile }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="hero-eyebrow">
          <span className="status-dot" aria-hidden="true" />
          Backend &amp; AI Engineer / Odoo R&amp;D
        </p>
        <h1 id="hero-title">
          Smit Joshi<span>.</span>
        </h1>
        <p className="hero-statement">Backend systems that hold up.<br />AI that does useful work.</p>
        <p className="hero-description">
          I build the systems behind useful software. At{" "}
          <a
            className="inline-link"
            href={profile.odoo}
            target="_blank"
            rel="noreferrer"
          >
            Odoo
          </a>
          , I ship accounting localisation: RFC 3161 timestamping for Japan
          and B2G e-invoicing for Greece. On my own time I build LangGraph
          agents that keep deterministic checks in charge.
        </p>
        <ul className="hero-stack" aria-label="Core stack">
          {["Python", "FastAPI", "Django", "PostgreSQL", "LangGraph"].map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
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
          <a
            className="button button-outline"
            href={profile.linkedin}
            target="_blank"
            rel="noreferrer"
          >
            <LinkedInLogo size={16} />
            LinkedIn
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
          {profile.resumeHref ? (
            <a className="button button-outline" href={profile.resumeHref} target="_blank" rel="noreferrer">
              <FileText size={16} aria-hidden="true" />
              Résumé
            </a>
          ) : null}
        </div>
        <p className="hero-location">{profile.location}</p>
      </div>
      <HeroScene />
    </section>
  );
}
