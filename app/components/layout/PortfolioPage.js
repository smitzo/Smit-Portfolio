import {
  achievements,
  hobbies,
  navItems,
  profile,
  projects,
  skills,
  timeline,
} from "../../data/portfolio";
import { blogIntro } from "../../data/blogs";
import { getPosts, getUpcomingPosts } from "../../lib/blog";
import { SiteHeader } from "./SiteHeader";
import { ScrollEffects } from "../visuals/ScrollEffects";
import { HeroSection } from "../sections/HeroSection";
import { AboutSection } from "../sections/AboutSection";
import { AchievementsSection } from "../sections/AchievementsSection";
import { ContactSection } from "../sections/ContactSection";
import { ExperienceSection } from "../sections/ExperienceSection";
import { ProjectsSection } from "../sections/ProjectsSection";
import { BlogsSection } from "../sections/BlogsSection";

export async function PortfolioPage() {
  const [posts, upcoming] = await Promise.all([getPosts(), getUpcomingPosts()]);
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
        <AchievementsSection achievements={achievements} />
        <BlogsSection posts={posts} upcoming={upcoming} intro={blogIntro} />
        <AboutSection profile={profile} skills={skills} hobbies={hobbies} />
      </main>
      <ContactSection profile={profile} />
    </div>
  );
}
