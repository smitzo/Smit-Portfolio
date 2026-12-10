import Image from "next/image";
import { ArrowUpRight, Globe2, Quote } from "lucide-react";
import { InstagramLogo, LinkedInLogo, XLogo } from "../ui/BrandLogos";
import { SectionHeading } from "../ui/SectionHeading";
import { Reveal } from "../motion/Reveal";
import { XPostEmbed } from "../ui/XPostEmbed";

function FounderRecognition({ recognition }) {
  return (
    <Reveal as="article" className="founder-recognition" aria-labelledby="founder-recognition-title">
      <div className="founder-recognition-copy">
        <span className="founder-recognition-label">Founder recognition</span>
        <h3 id="founder-recognition-title">{recognition.title}</h3>
        <figure className="founder-quote">
          <Quote size={28} aria-hidden="true" />
          <blockquote>
            <p>“{recognition.quote}”</p>
          </blockquote>
          <figcaption>
            <strong>{recognition.author}</strong>
            <span>{recognition.attribution}</span>
          </figcaption>
        </figure>
        <p className="founder-recognition-description">{recognition.description}</p>
        <ul className="founder-recognition-highlights" aria-label="What stood out">
          {recognition.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
        </ul>
      </div>
      <div className="founder-recognition-post">
        <XPostEmbed postId={recognition.postId}>
          <a className="x-post-fallback-link" href={recognition.postUrl} target="_blank" rel="noreferrer">
            <span className="x-post-byline">
              <span><strong>Smit Joshi</strong><span>@smitjoshi28</span></span>
              <XLogo size={22} />
            </span>
            <p>Hall of Fame: (Missed out by tiny margin)</p>
            <p className="x-post-summary">My reflections on the interview, the harder brief, and the feedback that stayed with me.</p>
            <Image
              className="x-post-feedback-image"
              src={recognition.image}
              width={1751}
              height={543}
              sizes="(max-width: 800px) 100vw, 550px"
              alt="Email from Fifi at Maxed praising Smit’s crypto tax pipeline design, edge-case testing and production awareness, while explaining the decision to select another candidate."
            />
            <span className="x-post-date">September 4, 2026 · View post on X</span>
          </a>
        </XPostEmbed>
        <a className="text-link founder-post-link" href={recognition.postUrl} target="_blank" rel="noreferrer">
          <XLogo size={17} /> Read the original post
        </a>
      </div>
    </Reveal>
  );
}

function AchievementCard({ achievement, delay }) {
  const Icon = achievement.icon;
  const ActionIcon = { Instagram: InstagramLogo, Website: Globe2 }[achievement.platform] ?? LinkedInLogo;

  return (
    <Reveal as="article" className="achievement-card" delay={delay}>
      {achievement.image && (
        <div className="achievement-photo">
          <Image
            alt={achievement.imageAlt}
            fill
            sizes="(max-width: 760px) 100vw, (max-width: 1200px) 50vw, calc(25vw + 300px)"
            src={achievement.image}
          />
        </div>
      )}
      <div className="achievement-card-copy">
        <div className="achievement-meta">
          <Icon size={18} aria-hidden="true" />
          <span>{achievement.year}</span>
        </div>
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
    </Reveal>
  );
}

export function AchievementsSection({ achievements }) {
  return (
    <section className="content-section" id="achievements" aria-labelledby="achievements-title">
      <SectionHeading id="achievements-title" number="03">Achievements</SectionHeading>
      <div className="achievement-list">
        {achievements.map((achievement, index) => achievement.type === "recognition" ? (
          <FounderRecognition key={achievement.title} recognition={achievement} />
        ) : (
          <AchievementCard key={achievement.title} achievement={achievement} delay={(index % 2) * 0.08} />
        ))}
      </div>
    </section>
  );
}
