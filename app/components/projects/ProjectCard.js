import { ArrowRight, ArrowUpRight, Check, ChevronDown } from "lucide-react";
import { GithubLogo } from "../ui/BrandLogos";
import Image from "next/image";
import { ProjectArtwork } from "./ProjectArtwork";
import { ProjectPreview } from "./ProjectPreview";
import { MagicCard } from "../motion/MagicCard";

export function ProjectCard({ project, index }) {
  const href = project.liveHref || project.githubHref;
  const destination = project.liveHref ? "open live demo" : "view source";
  const cover = project.screenshot ? (
    <Image
      src={project.screenshot}
      alt={project.screenshotAlt}
      fill
      sizes="(max-width: 900px) calc(100vw - 32px), calc(50vw - 60px)"
    />
  ) : (
    <ProjectArtwork project={project} />
  );
  const hasDetails = project.highlights?.length || project.flow?.length;
  return (
    <MagicCard
      className={`project-card project-${project.id}`}
      id={`project-${project.id}`}
      delay={(index % 2) * 0.07}
    >
      <div className="project-copy">
        <p className="project-index">
          {String(index + 1).padStart(2, "0")} / {project.eyebrow}
        </p>
        <div className="project-heading">
          <h3>
            {href ? (
              <a className="project-link" href={href} target="_blank" rel="noreferrer">
                {project.title}
                <span className="sr-only"> ({destination})</span>
              </a>
            ) : (
              project.title
            )}
          </h3>
          <span
            className={`project-status ${project.state === "progress" ? "in-progress" : ""}`}
          >
            {project.status}
          </span>
        </div>
        <p className="project-description">{project.description}</p>
        <ul className="tech-tags" aria-label={`${project.title} technologies`}>
          {project.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        {hasDetails ? (
          <details className="project-more">
            <summary>
              How it&apos;s built
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            {project.highlights?.length ? (
              <ul className="project-highlights" aria-label={`${project.title} engineering highlights`}>
                {project.highlights.map((highlight) => (
                  <li key={highlight}>
                    <Check size={16} aria-hidden="true" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {project.flow?.length ? (
              <div className="project-flow">
                <p className="project-flow-label" id={`flow-${project.id}`}>How it works</p>
                <ol aria-labelledby={`flow-${project.id}`}>
                  {project.flow.map((step, stepIndex) => (
                    <li key={step}>
                      {stepIndex ? <ArrowRight size={14} aria-hidden="true" /> : null}
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
          </details>
        ) : null}
        <div className="project-actions">
          {project.githubHref ? (
            <a
              className="text-link"
              href={project.githubHref}
              target="_blank"
              rel="noreferrer"
            >
              <GithubLogo size={16} /> Source{" "}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ) : (
            <span className="project-private">Private project</span>
          )}
        </div>
      </div>
      {/* After the copy in DOM order (title first for screen readers and Tab); shown on top by CSS order. */}
      <ProjectPreview
        title={project.title}
        walkthrough={project.walkthrough}
        cover={cover}
        linked={Boolean(href)}
      />
    </MagicCard>
  );
}
