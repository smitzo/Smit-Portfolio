import {
  achievements,
  achievementMoments,
  hobbies,
  navItems,
  profile,
  projects,
  skills,
  timeline,
} from "../../data/portfolio";
import { SiteHeader } from "./SiteHeader";
import { ScrollEffects } from "../visuals/ScrollEffects";
import { HeroSection } from "../sections/HeroSection";
import { AboutSection } from "../sections/AboutSection";
import { AchievementsSection } from "../sections/AchievementsSection";
import { ContactSection } from "../sections/ContactSection";
import { ExperienceSection } from "../sections/ExperienceSection";
import { ProjectsSection } from "../sections/ProjectsSection";

export function PortfolioPage() {
  return (
    <div className="site-shell" id="top">
      <ScrollEffects />
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader profile={profile} navItems={navItems} />
      <HeroSection profile={profile} />
      <main className="portfolio-layout" id="main-content" tabIndex={-1}>
        <ExperienceSection timeline={timeline} />
        <ProjectsSection projects={projects} />
        <AchievementsSection
          achievements={achievements}
          moments={achievementMoments}
        />
        <AboutSection profile={profile} skills={skills} hobbies={hobbies} />
      </main>
      <ContactSection profile={profile} />
    </div>
  );
}
