import { ArrowDownRight, ChevronUp, Layers3 } from "lucide-react";
import { ProjectCard } from "./ProjectCard";

// The strongest AI and backend projects stay visible; the rest sit behind the disclosure.
const INITIAL_PROJECT_COUNT = 4;

export function ProjectsList({ projects }) {
  const visible = projects.slice(0, INITIAL_PROJECT_COUNT);
  const remaining = projects.slice(INITIAL_PROJECT_COUNT);
  return (
    <div className="projects-list">
      {visible.map((project, index) => <ProjectCard key={project.id} project={project} index={index} />)}
      {remaining.length ? (
        <details className="more-projects">
          <summary>
            <span className="more-projects-icon" aria-hidden="true"><Layers3 size={46} strokeWidth={1.2} /></span>
            <span className="more-projects-copy">
              <span className="when-closed">A few more things<br />I&apos;ve built.</span>
              <span className="when-open">That&apos;s the<br />complete collection.</span>
            </span>
            <span className="more-projects-names">{remaining.map((project) => project.title).join(" / ")}</span>
            <span className="more-projects-action">
              <span className="when-closed">Explore {remaining.length} more projects <ArrowDownRight size={20} aria-hidden="true" /></span>
              <span className="when-open">Show fewer projects <ChevronUp size={20} aria-hidden="true" /></span>
            </span>
          </summary>
          <div className="extra-projects projects-list">
            {remaining.map((project, index) => <ProjectCard key={project.id} project={project} index={index + INITIAL_PROJECT_COUNT} />)}
          </div>
        </details>
      ) : null}
    </div>
  );
}
