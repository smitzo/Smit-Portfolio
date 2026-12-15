// Posts that are drafted but not yet published. They render as "Coming soon" until a Markdown file
// with the same title is added to content/blogs/.
export const upcomingPosts = [
  {
    category: "Developer infrastructure",
    title: "One Fix, Many Versions: How the Forward-Port Bot Carries a Change",
    summary:
      "How a merged fix is cherry-picked onto each newer Odoo version in turn, why each hop waits for CI, and what happens when a port conflicts.",
  },
  {
    category: "Developer infrastructure",
    title: "Runbot: Scheduling Thousands of Test Builds Across a Fleet of Machines",
    summary:
      "Inside Odoo's CI scheduler: build hosts, slots, containers, and the processes that hand work out and collect the results.",
  },
  {
    category: "Database upgrades",
    title: "Upgrading a Live Database: Pre, Post and End Migration Scripts",
    summary:
      "How Odoo moves a customer's data to a new version: migration phases, helper utilities and the invariants they protect.",
  },
  {
    category: "ORM internals",
    title: "Why Looping Over Records Doesn't Run N Queries",
    summary:
      "Prefetching and the record cache in Odoo's ORM, and how a loop over a thousand records turns into a handful of SQL queries.",
  },
];

export const blogIntro =
  "Engineering dissections of how large systems are built, tested and run, starting with Odoo's own CI, merge bot and upgrade machinery, traced through the real source code with diagrams.";
