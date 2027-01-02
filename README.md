# Berk Buldanlı — Portfolio

The site at https://berkbuldanli.github.io. Plain HTML, CSS and JavaScript; the pages need no build step.

GitHub Pages publishes the `main` branch, so every push to `main` goes live.

## Files
- `index.html`: the home page
- `case-ratings-reviews.html`, `case-yemeksepeti-migration.html`: case studies
- `styles.css`, `script.js`: styling, theme switch and animations
- `assets/`: app screenshots, extension demos and logos
- `llms.txt`: a plain-text summary of the site for AI assistants. Update it together with `index.html`.
- `writing/`, `feed.xml`, `sitemap.xml`: made by the blog script, see below

## Blog
Add a Markdown file to `posts/` with a title, date and description at the top (the format is explained in `scripts/build-blog.mjs`), then run:

```bash
npm install
npm run build:blog
```

This writes the pages in `writing/`, the RSS feed and the sitemap. Commit the results.
