import Image from "next/image";
import { ArrowUpRight, Globe2 } from "lucide-react";
import { InstagramLogo, LinkedInLogo, XLogo } from "../ui/BrandLogos";
import { SectionHeading } from "../ui/SectionHeading";

export function AchievementsSection({ achievements, moments = [] }) {
  return (
    <section
      className="content-section"
      id="achievements"
      aria-labelledby="achievements-title"
    >
      <SectionHeading id="achievements-title" number="03">
        Achievements &amp; moments
      </SectionHeading>

      <div className="achievement-list">
        {achievements.map((achievement) => {
          const Icon = achievement.icon;
          const ActionIcon =
            achievement.platform === "Instagram"
              ? InstagramLogo
              : achievement.platform === "Website"
                ? Globe2
                : LinkedInLogo;

          return (
            <article className="achievement-row" key={achievement.title}>
              <div className="achievement-meta">
                <span className="achievement-icon" aria-hidden="true">
                  <Icon size={19} />
                </span>
                <span>{achievement.year}</span>
              </div>
              <div>
                <h3>{achievement.title}</h3>
                <p>{achievement.description}</p>
                <div className="achievement-actions">
                  <a
                    className="achievement-action"
                    href={achievement.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ActionIcon size={15} />
                    {achievement.action}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                  {achievement.secondaryHref ? (
                    <a
                      className="achievement-action"
                      href={achievement.secondaryHref}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <XLogo size={15} />
                      {achievement.secondaryAction}
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {moments.length ? (
        <div className="achievement-moments">
          {moments.map((moment) => (
            <figure className="achievement-moment" key={moment.title}>
              <div className="achievement-photo">
                <Image
                  alt={moment.imageAlt}
                  fill
                  sizes="(max-width: 600px) 100vw, 450px"
                  src={moment.image}
                />
              </div>
              <figcaption>
                <strong>{moment.title}</strong>
                <span>{moment.detail}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : null}
    </section>
  );
}
