import Link from "next/link";
import { ArrowRight, PenLine } from "lucide-react";
import { SectionHeading } from "../ui/SectionHeading";
import { formatDate } from "../../lib/blog";

const HOME_POST_LIMIT = 3;

export function BlogsSection({ posts, upcoming, intro }) {
  const entries = [
    ...posts.map((post) => ({ ...post, published: true })),
    ...upcoming.map((post) => ({ ...post, published: false })),
  ].slice(0, HOME_POST_LIMIT);
  return (
    <section className="content-section blogs-section" id="blogs" aria-labelledby="blogs-title">
      <SectionHeading id="blogs-title" number="04">Blogs</SectionHeading>
      <div className="blogs-section-intro">
        <p>{intro}</p>
        <Link className="button button-outline" href="/blogs">
          All blogs <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <ol className="blog-rows">
        {entries.map((post) => (
          <li key={post.title} className={post.published ? undefined : "is-upcoming"}>
            {post.published ? (
              <time dateTime={post.date}>{formatDate(post.date)}</time>
            ) : (
              <span className="blog-soon"><PenLine size={14} aria-hidden="true" />Coming soon</span>
            )}
            <div>
              <h3>{post.published ? <Link href={`/blogs/${post.slug}`}>{post.title}</Link> : post.title}</h3>
              <p>{post.summary}</p>
              <p className="blog-meta">{post.category}{post.published ? ` · ${post.minutes} min read` : ""}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
