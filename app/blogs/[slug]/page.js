import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { profile } from "../../data/portfolio";
import { formatDate, getPost, getPosts } from "../../lib/blog";
import { GithubLogo, LinkedInLogo } from "../../components/ui/BrandLogos";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getPosts()).map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return {
    title: `${post.title} | Smit Joshi`,
    description: post.summary,
    alternates: { canonical: `/blogs/${post.slug}` },
    openGraph: { title: post.title, description: post.summary, type: "article", publishedTime: post.date, authors: [profile.name] },
  };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  return (
    <article className="blog-post">
      <header className="blog-post-header">
        <nav className="blog-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/blogs">Blogs</Link><span aria-hidden="true">/</span>{post.category}
        </nav>
        <h1>{post.title}</h1>
        {post.summary ? <p className="blog-lede">{post.summary}</p> : null}
        <p className="blog-meta">
          <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.minutes} min read
        </p>
        {post.tags.length ? <ul className="tech-tags blog-tags" aria-label="Topics">{post.tags.map((tag) => <li key={tag}>#{tag}</li>)}</ul> : null}
      </header>

      <div className="blog-post-layout">
        {post.headings.length > 2 ? (
          <aside className="blog-toc" aria-labelledby="toc-title">
            <p id="toc-title">On this page</p>
            <ol>
              {post.headings.map((heading) => (
                <li key={heading.id} className={heading.depth === 3 ? "is-sub" : undefined}><a href={`#${heading.id}`}>{heading.text}</a></li>
              ))}
            </ol>
          </aside>
        ) : null}
        <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
      </div>

      <footer className="blog-post-footer">
        <section className="author-card" aria-label="About the author">
          <Image src="/images/smit-joshi.png" alt="" width={72} height={72} />
          <div>
            <p className="author-name">{profile.name}</p>
            <p>Backend &amp; AI engineer at Odoo, building accounting localisation and AI workflows with deterministic guardrails.</p>
            <p className="author-links">
              <a className="text-link" href={profile.linkedin} target="_blank" rel="noreferrer"><LinkedInLogo size={15} /> LinkedIn</a>
              <a className="text-link" href={profile.github} target="_blank" rel="noreferrer"><GithubLogo size={15} /> GitHub</a>
            </p>
          </div>
        </section>
        <nav className="post-pager" aria-label="More posts">
          {post.newer ? <Link href={`/blogs/${post.newer.slug}`}><span><ArrowLeft size={16} aria-hidden="true" /> Newer</span>{post.newer.title}</Link> : <span />}
          {post.older ? <Link className="is-older" href={`/blogs/${post.older.slug}`}><span>Older <ArrowRight size={16} aria-hidden="true" /></span>{post.older.title}</Link> : null}
        </nav>
        <Link className="text-link blog-all" href="/blogs"><ArrowLeft size={16} aria-hidden="true" /> All blogs</Link>
      </footer>
    </article>
  );
}
