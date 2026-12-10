Each `.md` file in this folder is published at `/blogs/<file-name>` when the site is built.

```markdown
---
title: How Odoo Apps Share Data Without Making You Type It Twice
summary: One or two sentences shown on the blog index.
date: 2026-12-15
category: Odoo architecture
tags: [odoo, orm, accounting]
---

Body in Markdown. Use ## and ### headings; fenced code blocks are highlighted at build time.
```

Remove the matching entry from `app/data/blogs.js` once a draft is published, or leave it: an upcoming post
with the same title is hidden automatically.
