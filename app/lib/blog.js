import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { Marked } from "marked";
import { bundledLanguages, codeToHtml } from "shiki";
import { upcomingPosts } from "../data/blogs";

// Every Markdown file here is published at /blogs/<file name>.
const POSTS_DIR = join(process.cwd(), "content", "blogs");
const WORDS_PER_MINUTE = 220;

// Frontmatter supports `key: value` and `key: [a, b]`, which is all the posts need.
function parseFrontmatter(source) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source);
  if (!match) return { data: {}, body: source };
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const field = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (!field) continue;
    const raw = field[2].trim();
    const unquote = (value) => value.trim().replace(/^["']|["']$/g, "");
    data[field[1]] = raw.startsWith("[") && raw.endsWith("]")
      ? raw.slice(1, -1).split(",").map(unquote).filter(Boolean)
      : unquote(raw);
  }
  return { data, body: source.slice(match[0].length) };
}

export function slugify(text) {
  return text.toLowerCase().replace(/<[^>]+>/g, "").replace(/&[a-z]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function escapeHtml(text) {
  return text.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]);
}

// Relative image paths (images/x.png or x.png) are served from public/blogs/<slug>/.
function imageSource(href, slug) {
  if (/^(https?:)?\/\//.test(href) || href.startsWith("/")) return href;
  return `/blogs/${slug}/${href.replace(/^(\.\/)?(images\/)?/, "")}`;
}

async function renderMarkdown(markdown, slug) {
  const headings = [];
  const seen = new Map();
  const marked = new Marked({ gfm: true, async: true });
  marked.use({
    async: true,
    // Highlight at build time with both themes; CSS picks the active one, so no client JavaScript is shipped.
    async walkTokens(token) {
      if (token.type !== "code") return;
      const lang = token.lang && token.lang in bundledLanguages ? token.lang : "text";
      token.highlighted = await codeToHtml(token.text, {
        lang,
        themes: { light: "github-light", dark: "github-dark-dimmed" },
        defaultColor: false,
      });
    },
    renderer: {
      code(token) {
        const label = token.lang ? `<span class="code-lang">${escapeHtml(token.lang)}</span>` : "";
        return `<figure class="code-block">${label}${token.highlighted ?? `<pre><code>${escapeHtml(token.text)}</code></pre>`}</figure>`;
      },
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        const base = slugify(html) || "section";
        const count = seen.get(base) ?? 0;
        seen.set(base, count + 1);
        const id = count ? `${base}-${count}` : base;
        if (depth === 2 || depth === 3) headings.push({ id, depth, text: html.replace(/<[^>]+>/g, "") });
        return `<h${depth} id="${id}"><a class="heading-anchor" href="#${id}" aria-hidden="true" tabindex="-1">#</a>${html}</h${depth}>`;
      },
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        const external = /^https?:\/\//.test(href);
        return `<a href="${escapeHtml(href)}"${title ? ` title="${escapeHtml(title)}"` : ""}${external ? ' target="_blank" rel="noreferrer"' : ""}>${text}</a>`;
      },
      image({ href, title, text }) {
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
        return `<img src="${escapeHtml(imageSource(href, slug))}" alt="${escapeHtml(text)}"${titleAttr} loading="lazy" decoding="async">`;
      },
      // An image followed by an italic line in the same paragraph becomes a captioned figure.
      paragraph({ tokens }) {
        if (tokens[0]?.type !== "image") return false;
        const caption = this.parser.parseInline(tokens.slice(1)).trim();
        const image = this.parser.parseInline(tokens.slice(0, 1));
        // The link opens the full-size diagram, which matters on narrow screens.
        const full = escapeHtml(imageSource(tokens[0].href, slug));
        return `<figure class="post-figure"><a href="${full}" target="_blank" rel="noreferrer" aria-label="Open full-size image">${image}</a>${caption ? `<figcaption>${caption}</figcaption>` : ""}</figure>\n`;
      },
      table(token) {
        return `<div class="table-scroll">${marked.Renderer.prototype.table.call(this, token)}</div>`;
      },
    },
  });
  const html = await marked.parse(markdown);
  return { html, headings };
}

function readingMinutes(markdown) {
  const words = markdown.replace(/```[\s\S]*?```/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

async function loadPost(file) {
  const source = await readFile(join(POSTS_DIR, file), "utf8");
  const { data, body } = parseFrontmatter(source);
  const slug = file.replace(/\.md$/, "");
  // A leading "# Title" duplicates the page heading, so the frontmatter title wins and the line is dropped.
  const firstHeading = /^#\s+(.+)\r?\n/.exec(body.trimStart());
  const content = firstHeading ? body.trimStart().slice(firstHeading[0].length) : body;
  const title = data.title || firstHeading?.[1]?.trim() || slug;
  if (!data.date || Number.isNaN(Date.parse(data.date))) throw new Error(`content/blogs/${file}: frontmatter needs date: YYYY-MM-DD`);
  return {
    slug,
    title,
    summary: data.summary || "",
    date: data.date,
    category: data.category || "Engineering",
    tags: Array.isArray(data.tags) ? data.tags : [],
    minutes: readingMinutes(content),
    content,
  };
}

let cache;
export async function getPosts() {
  if (!cache || process.env.NODE_ENV === "development") {
    const files = (await readdir(POSTS_DIR).catch(() => [])).filter((file) => file.endsWith(".md") && file !== "README.md");
    const posts = await Promise.all(files.map(loadPost));
    cache = posts.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
  }
  return cache;
}

export async function getPost(slug) {
  const posts = await getPosts();
  const index = posts.findIndex((post) => post.slug === slug);
  if (index === -1) return null;
  const { html, headings } = await renderMarkdown(posts[index].content, slug);
  // Posts are newest first, so the next index is the older post.
  return { ...posts[index], html, headings, newer: posts[index - 1] ?? null, older: posts[index + 1] ?? null };
}

// Upcoming posts disappear from "In the works" once a published post shares their title.
export async function getUpcomingPosts() {
  const published = new Set((await getPosts()).map((post) => post.title.toLowerCase()));
  return upcomingPosts.filter((post) => !published.has(post.title.toLowerCase()));
}

export function formatDate(date, options = { day: "numeric", month: "short", year: "numeric" }) {
  return new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}
