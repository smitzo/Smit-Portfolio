import { ArrowUpRight } from "lucide-react";
import { Duration } from "../ui/Duration";
import { SectionHeading } from "../ui/SectionHeading";

export function ExperienceSection({ timeline }) {
  return (
    <section className="experience-section" id="experience" aria-labelledby="experience-title">
      <SectionHeading id="experience-title" number="01">Experience &amp; education</SectionHeading>
      <div className="experience-list">
        <span className="timeline-track" aria-hidden="true">
          <span className="timeline-fill" />
          <span className="timeline-head" />
        </span>
        {timeline.map((item) => {
          const Icon = item.icon;
          const education = item.state === "education";
          return (
            <article className={`experience-item ${education ? "education-card" : ""}`} id={education ? "education" : undefined} key={`${item.years}-${item.title}`}>
              <div className={`experience-mark ${item.org === "Odoo" ? "odoo-mark" : ""}`} aria-hidden="true">
                {item.org === "Odoo" ? (
                  <svg viewBox="0 0 32 32" width="25" height="25">
                    <circle cx="16" cy="16" r="9" fill="none" stroke="currentColor" strokeWidth="5" />
                  </svg>
                ) : <Icon size={22} />}
              </div>
              <div className="experience-copy">
                <div className="experience-header">
                  <div>
                    <h3 className="experience-company">
                      {education ? item.title : item.orgHref ? <a href={item.orgHref} target="_blank" rel="noreferrer">{item.org}<ArrowUpRight size={16} aria-hidden="true" /></a> : item.org}
                    </h3>
                    <p className="experience-role">{education ? item.org : item.title}</p>
                  </div>
                  <div className="experience-meta">
                    <p className="experience-date">{item.years}</p>
                  </div>
                </div>
                <p className="experience-description">{item.description}</p>
                <div className="experience-extras">
                  <details className="experience-details">
                    <summary>{education ? "Highlights & coursework" : "More about this role"}</summary>
                    {item.team ? <p className="experience-team">{item.team}</p> : null}
                    <Duration startDate={item.startDate} endDate={item.endDate} />
                    <ul>{item.points.map((point) => <li key={point}>{point}</li>)}</ul>
                    {item.coursework?.length ? <ul className="coursework-list">{item.coursework.map((course) => <li key={course}>{course}</li>)}</ul> : null}
                  </details>
                  {item.href ? <a className="text-link experience-source" href={item.href} target="_blank" rel="noreferrer" aria-label={item.action}>Contributions<ArrowUpRight size={16} aria-hidden="true" /></a> : null}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
