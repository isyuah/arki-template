---
title: Build Your Site with Arki
description: A complete path from template setup and content to search and deployment.
pubDate: 2026-12-02
tags:
  - Arki
  - Template
translationKey: using-arki-template
---

Arki is a bilingual personal site template. Chinese lives at `/`, English at `/en/`, and entries without an English translation never appear in the English edition. The home page, blog, series, tags, projects, About, search, and RSS are already wired up. Most of your work is replacing the identity and writing your own content.

This guide is sample content too. Once you start writing, delete it.

## Run it locally

You need Node `>=22.23.4` and pnpm:

```bash
pnpm install
pnpm dev
```

Open `http://localhost:4321`. To build and preview:

```bash
pnpm build
pnpm preview
```

`pnpm build` generates the static pages first, then runs Pagefind over `dist/` to build the search index. The dev server has no index, so the search box says search is available after a build. That is expected.

## Make it yours

Site identity lives in `src/config/site.ts`: site name, author, description, home page copy, avatar, and social links. Change that file first, then replace these assets:

- `public/avatar.jpg`: avatar used on the home and About pages
- `public/favicon.svg`: site icon
- `public/og-default.png`: default social image, ideally 1200 × 630

Interface copy is in `src/i18n/ui.ts`. For a personal site you usually do not need to touch it unless you change the navigation or add another language.

## Where content lives

Everything is Markdown or MDX in the repository. There is no CMS:

```text
src/content/
├── blog/zh/          # Chinese posts
├── blog/en/          # English posts (optional)
├── series/zh/        # Chinese series metadata
├── series/en/        # English series metadata
├── projects/zh/      # Chinese projects
├── projects/en/      # English projects
├── about/zh/about.md
└── about/en/about.md
```

The smallest post frontmatter:

```md
---
title: A post title
description: One sentence for lists and SEO.
pubDate: 2026-12-02
tags: [Thinking]
translationKey: my-post
---
```

Optional fields:

- `updatedDate`: when the post was last updated
- `series` and `seriesOrder`: add the post to a series; both fields are required together
- `draft: true`: visible in development, excluded from production builds
- `license: false`: hides the license notice at the end of the post, for reprints or third-party content

The URL comes from the filename: `src/content/blog/en/hello.md` becomes `/en/blog/hello/`.

## How bilingual content works

Chinese is the source language; English is an optional translation. Both entries share a `translationKey`:

```yaml
# src/content/blog/zh/hello.md
translationKey: hello
```

```yaml
# src/content/blog/en/hello.md
translationKey: hello
```

A post appears in the English edition only when an English translation exists. The template then generates the language switch and `hreflang` automatically. There is no Chinese fallback and no machine translation.

## Projects

Projects come in two forms:

- `kind: external`: the card links straight to the repository or demo
- `kind: case-study`: generates a `/projects/<slug>/` page whose body is the Markdown file

Without a `cover`, the card uses the project name and index to generate a typographic cover, so projects without screenshots still look intentional.

## Search and builds

Search uses Pagefind and is generated only in production builds:

```bash
pnpm build
pnpm preview
```

Publish the whole `dist/` directory, including `dist/pagefind/`, not just the HTML.

## Deployment

This is a fully static site and needs no Astro adapter. Connect the site repository to EdgeOne, Cloudflare Pages, or any static host, set the build command to:

```bash
pnpm build
```

and the output directory to `dist`. The canonical site address comes from a build environment variable:

```bash
SITE_URL=https://your-domain.com pnpm build
```

`SITE_URL` must be set in the shell, CI, or the host's build variables, not only in `.env`: Astro reads `astro.config.mjs` before loading `.env`. It drives canonical URLs, Open Graph, RSS, the sitemap, robots.txt, and the original-link shown in the license block.

Point the host at the site repository's `main` branch. Every push builds and deploys automatically; there is no manual `dist` upload.

## Keep the site and the template separate

Use two repositories:

- `arki-template`: the template code, sample content, and this guide
- `arki-site`: your real site, with your content and site config, and the repository your host watches

Create the site by cloning the template instead of editing the template repository directly. That preserves Git history and makes later template updates much easier:

```bash
git clone https://github.com/<your-name>/arki-template.git arki-site
cd arki-site
git remote rename origin template
git remote add origin https://github.com/<your-name>/arki-site.git
git push -u origin main
```

When the template publishes a new version, merge its tag in the site repository:

```bash
git fetch template --tags
git merge v1.1.0
```

If you created the site with GitHub's “Use this template”, the histories are unrelated. The first merge needs `--allow-unrelated-histories`; later merges are normal.

These paths always belong to the site and should keep the site's version during a merge:

- `src/content/`
- `src/config/site.ts`
- `public/avatar.jpg`
- `public/favicon.svg`
- `public/og-default.png`

The template owns components, layouts, routes, scripts, and default styles. If an update touches a site-owned file, the site version wins. To make this even easier, add a scheduled GitHub Action in the site repository: fetch the latest template tag, create a `template-sync/vX.Y.Z` branch, run `pnpm check` and `pnpm build`, and open a pull request. You review and merge it; deployment still happens from the site repository's `main`.

## License

Code is MIT. Articles default to CC BY-NC-SA 4.0 and show the author, original link, and license notice at the end. For reprints or third-party content, set `license: false` in the post frontmatter. See `CONTENT-LICENSE.md` in the repository.
