import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { GithubLogo } from "../ui/BrandLogos";
import { ProjectArtwork } from "./ProjectArtwork";
import { MagicCard } from "../motion/MagicCard";

export function ProjectCard({ project, index }) {
  const href = project.liveHref || project.githubHref;
  const preview = project.screenshot ? (
    <Image
      src={project.screenshot}
      alt={project.screenshotAlt}
      fill
      sizes="(max-width: 760px) calc(100vw - 32px), calc(50vw - 40px)"
    />
  ) : (
    <ProjectArtwork project={project} />
  );
  return (
    <MagicCard
      className={`project-card project-${project.id}`}
      id={`project-${project.id}`}
      delay={(index % 2) * 0.07}
    >
      {href ? (
        <a
          className="project-preview"
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${project.title} ${project.liveHref ? "live demo" : "source code"}`}
        >
          {preview}
        </a>
      ) : (
        <div className="project-preview">{preview}</div>
      )}
      <div className="project-copy">
        <p className="project-index">
          {String(index + 1).padStart(2, "0")} / {project.eyebrow}
        </p>
        <div className="project-heading">
          <h3>
            {href ? (
              <a href={href} target="_blank" rel="noreferrer">
                {project.title}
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
          {project.liveHref ? (
            <a
              className="text-link"
              href={project.liveHref}
              target="_blank"
              rel="noreferrer"
            >
              Live demo <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>
    </MagicCard>
  );
}
