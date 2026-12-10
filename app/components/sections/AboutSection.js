import { MapPin } from "lucide-react";
import { SectionHeading } from "../ui/SectionHeading";
import { Reveal } from "../motion/Reveal";

export function AboutSection({ profile, skills, hobbies }) {
  return (
    <section className="content-section about-section" id="about" aria-labelledby="about-title">
      <SectionHeading id="about-title" number="05">A little about me</SectionHeading>
      <div className="about-intro">
        <p className="about-copy">I build reliable backend systems and practical AI tools that solve real business problems. My work at <a className="inline-link" href={profile.odoo} target="_blank" rel="noreferrer">Odoo</a> spans accounting, invoicing, and automation, with a focus on useful, maintainable software.</p>
        <p className="profile-location"><MapPin size={18} aria-hidden="true" />{profile.location}</p>
      </div>
      <SectionHeading id="stack-title" as="h3" visual="skills">Technical skills</SectionHeading>
      <div className="stack-groups" id="stack" aria-labelledby="stack-title">
        {skills.map((group, index) => {
          const Icon = group.icon;
          return <Reveal className="stack-group" key={group.title} delay={(index % 2) * 0.07}>
            <h3><Icon size={20} aria-hidden="true" />{group.title}</h3>
            <ul className="tech-tags">{group.items.map((item) => <li key={item}>{item === "Odoo" ? <a className="inline-link" href={profile.odoo} target="_blank" rel="noreferrer">Odoo</a> : item}</li>)}</ul>
          </Reveal>;
        })}
      </div>
      <div className="interests-section" id="interests">
        <h3>Off the clock</h3>
        {hobbies.map((hobby) => <div key={hobby.title}><p>{hobby.description}</p><ul className="interest-list">{hobby.interests.map((interest) => <li key={interest}>{interest.replace(/^[^A-Za-z]+/, "")}</li>)}</ul></div>)}
      </div>
    </section>
  );
}
