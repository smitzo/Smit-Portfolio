import { ArrowUp, ArrowUpRight, Mail } from "lucide-react";
import { GithubLogo, LinkedInLogo } from "../ui/BrandLogos";

export function ContactSection({ profile }) {
  return (
    <footer id="contact" className="contact" aria-labelledby="contact-title">
      <div className="contact-main">
        <div className="contact-copy">
          <p className="contact-eyebrow">
            <span className="status-dot" aria-hidden="true" />
            HAVE SOMETHING IN MIND?
          </p>
          <h2 id="contact-title">
            Good software starts
            <br />
            with a conversation<span>.</span>
          </h2>
          <p className="contact-description">
            A project, a collaboration, or an interesting problem. I&apos;d like
            to hear about it.
          </p>
        </div>
        <div className="contact-actions">
          <a className="contact-email" href={`mailto:${profile.email}`}>
            <span>
              <Mail size={17} aria-hidden="true" />
              Write to me
            </span>
            <strong>{profile.email}</strong>
            <ArrowUpRight size={22} aria-hidden="true" />
          </a>
          <div className="contact-socials">
            <a
              className="text-link"
              href={profile.github}
              target="_blank"
              rel="noreferrer"
            >
              <GithubLogo size={16} />
              GitHub
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <a
              className="text-link"
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
            >
              <LinkedInLogo size={16} />
              LinkedIn
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
      <div className="site-footer">
        <span>
          {profile.name}
          <span className="footer-separator">/</span>
          {profile.location}
        </span>
        <a className="text-link" href="#top">
          Back to top
          <ArrowUp size={14} aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
