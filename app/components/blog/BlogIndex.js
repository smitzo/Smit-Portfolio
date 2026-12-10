"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, PenLine } from "lucide-react";

function formatDate(date, withYear = true) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}), timeZone: "UTC" })
    .format(new Date(`${date}T00:00:00Z`));
}

export function BlogIndex({ posts, upcoming, intro }) {
  const [category, setCategory] = useState("All");
  const categories = useMemo(() => {
    const counts = new Map();
    for (const entry of [...posts, ...upcoming]) counts.set(entry.category, (counts.get(entry.category) ?? 0) + 1);
    return [["All", posts.length + upcoming.length], ...[...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))];
  }, [posts, upcoming]);

  const matches = (entry) => category === "All" || entry.category === category;
  const visiblePosts = posts.filter(matches);
  const visibleUpcoming = upcoming.filter(matches);
  const featured = category === "All" ? visiblePosts.slice(0, 2) : [];
  const archive = visiblePosts.slice(featured.length);
  const years = [...new Set(archive.map((post) => post.date.slice(0, 4)))];

  return (
    <div className="blog-index">
      <header className="blog-hero">
        <p className="blog-breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span>Blogs</p>
        <h1>Blogs{posts.length ? <span className="blog-count">{posts.length}</span> : null}</h1>
        <p className="blog-intro">{intro}</p>
      </header>

      {categories.length > 2 ? (
        <div className="blog-filter" role="group" aria-label="Filter by category">
          {categories.map(([name, count]) => (
            <button type="button" key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>
              {name} <span>{count}</span>
            </button>
          ))}
        </div>
      ) : null}

      {featured.length ? (
        <section className="blog-featured" aria-labelledby="latest-title">
          <h2 id="latest-title" className="blog-group-title">Latest</h2>
          <div className="blog-featured-grid">
            {featured.map((post) => (
              <Link className="blog-featured-card" href={`/blogs/${post.slug}`} key={post.slug}>
                <p className="blog-meta">{post.category} · {formatDate(post.date)} · {post.minutes} min read</p>
                <h3>{post.title}</h3>
                <p>{post.summary}</p>
                <span className="blog-read">Read <ArrowUpRight size={16} aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {years.map((year) => {
        const yearPosts = archive.filter((post) => post.date.startsWith(year));
        return (
          <section className="blog-year" key={year} aria-labelledby={`year-${year}`}>
            <h2 id={`year-${year}`} className="blog-group-title">{year} <span>{yearPosts.length}</span></h2>
            <ol className="blog-rows">
              {yearPosts.map((post) => (
                <li key={post.slug}>
                  <time dateTime={post.date}>{formatDate(post.date, false)}</time>
                  <div>
                    <h3><Link href={`/blogs/${post.slug}`}>{post.title}</Link></h3>
                    {post.summary ? <p>{post.summary}</p> : null}
                    <p className="blog-meta">{post.category} · {post.minutes} min read</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        );
      })}

      {visibleUpcoming.length ? (
        <section className="blog-year" aria-labelledby="upcoming-title">
          <h2 id="upcoming-title" className="blog-group-title">In the works <span>{visibleUpcoming.length}</span></h2>
          <ol className="blog-rows">
            {visibleUpcoming.map((post) => (
              <li key={post.title} className="is-upcoming">
                <span className="blog-soon"><PenLine size={14} aria-hidden="true" />Coming soon</span>
                <div>
                  <h3>{post.title}</h3>
                  <p>{post.summary}</p>
                  <p className="blog-meta">{post.category}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {!visiblePosts.length && !visibleUpcoming.length ? (
        <p className="blog-empty">No posts in this category yet. <button type="button" onClick={() => setCategory("All")}>Show all posts</button></p>
      ) : null}
    </div>
  );
}
