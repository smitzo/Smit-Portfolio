// Posts that are drafted but not yet published. They render as "Coming soon" until a Markdown file
// with the same title is added to content/blogs/.
export const upcomingPosts = [
  {
    category: "ERP fundamentals",
    title: "What Is an ERP? Ask the Bakery That Delivered 18 Loaves",
    summary:
      "One sale at a small bakery, followed through stock, receivables and accounting, to show what an ERP actually keeps track of.",
  },
  {
    category: "Accounting localisation",
    title: "What I Do as an Odoo Developer, Explained With One PDF",
    summary:
      "Trusted timestamps for Japanese accounting evidence: which bytes to keep, whose clock to trust, and what to say when the authority goes quiet.",
  },
  {
    category: "Odoo architecture",
    title: "How Odoo Apps Share Data Without Making You Type It Twice",
    summary:
      "How a sales order and its invoice refer to the same customer and product, yet still lead separate lives.",
  },
];

export const blogIntro =
  "Long-form notes on what I learn building accounting software at Odoo and AI systems on my own: ERP concepts, e-invoicing, localisation, and the engineering behind them.";
