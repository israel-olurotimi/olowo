# Oluwatosin Samuel Olowo

Personal website for journalist and broadcaster Oluwatosin Samuel Olowo. It's a React single-page site with no build step, and it runs straight from these files.

- `index.html` holds the page and styles. `app.js` holds the app. `lib/` holds React and htm.
- The Journal reads his Blogger feed (Every Day Insight) in the browser, so new posts appear on the site automatically.
- `scripts/build.mjs` builds the published site into `_site/`: a real page for Home, Journal, About, Works, Contact and every journal post (`/journal/<post>/`), each with its own title, description, sharing preview and structured data, plus `sitemap.xml`. The workflow in `.github/workflows/pages.yml` runs it on every push and every hour, so new Blogger posts get their own page automatically. In Settings → Pages, set Source to "GitHub Actions". For a custom domain, set the repository variable `SITE_URL` (for example `https://tosinolowo.com/`) and add a `CNAME` file.
- The contact form sends through FormSubmit. Set `FORM_TO` near the top of `app.js`.

Designed and built by [Rebrand — TheBrand](https://rebrandthebrand.com).
