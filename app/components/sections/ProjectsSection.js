import { SectionHeading } from "../ui/SectionHeading";
import { ProjectsList } from "../projects/ProjectsList";

export function ProjectsSection({ projects }) {
  return (
    <section
      id="projects"
      className="projects-section"
      aria-labelledby="projects-title"
    >
      <SectionHeading id="projects-title" number="02">Selected work</SectionHeading>
      <ProjectsList projects={projects} />
    </section>
  );
}
