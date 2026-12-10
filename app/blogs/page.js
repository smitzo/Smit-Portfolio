import { blogIntro } from "../data/blogs";
import { getPosts, getUpcomingPosts } from "../lib/blog";
import { BlogIndex } from "../components/blog/BlogIndex";

export const metadata = {
  title: "Blogs | Smit Joshi",
  description: blogIntro,
  alternates: { canonical: "/blogs" },
  openGraph: { title: "Blogs | Smit Joshi", description: blogIntro, type: "website" },
};

export default async function BlogsPage() {
  // The index only needs metadata, so the Markdown body is not sent to the client component.
  const posts = (await getPosts()).map((post) => ({ ...post, content: undefined }));
  const upcoming = await getUpcomingPosts();
  return <BlogIndex posts={posts} upcoming={upcoming} intro={blogIntro} />;
}
