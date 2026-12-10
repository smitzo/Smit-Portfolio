import { SectionGraphic } from "../visuals/SectionGraphic";

const graphics = {
  "experience-title": "experience",
  "projects-title": "projects",
  "achievements-title": "achievements",
  "writing-title": "writing",
};

export function SectionHeading({ id, number, children, as: Heading = "h2", visual }) {
  const graphic = visual || graphics[id];
  return (
    <div className="section-heading">
      {number ? (
        <span className="section-index" aria-hidden="true">
          {number}
        </span>
      ) : null}
      <Heading id={id}>{children}</Heading>
      {graphic ? <SectionGraphic kind={graphic} /> : null}
    </div>
  );
}
