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

## Keeping the template updated (optional)

If you just want one site, you do not need two repositories. Use “Use this template” on GitHub, delete the sample content, configure the site, and connect a static host.

If you want to keep receiving template updates, keep a template repository as the upstream and clone your site from it:

```bash
git clone https://github.com/<template-owner>/<template-repo>.git my-site
cd my-site
git remote rename origin template
git remote add origin https://github.com/<your-name>/<site-repo>.git
git push -u origin main
```

When the template publishes a new version, merge its tag in the site repository:

```bash
git fetch template --tags
git merge v1.1.0
```

If the site repository came from “Use this template”, the first merge needs `--allow-unrelated-histories`; later merges are normal.

These paths should keep the site's version during a merge:

- `src/content/`
- `src/config/site.ts`
- `public/avatar.jpg`
- `public/favicon.svg`
- `public/og-default.png`

Template updates are merged into the site repository first, then the site repository triggers deployment. See `docs/template-updates.md` in the repository for the full flow and conflict handling.

## License

Code is MIT. Articles default to CC BY-NC-SA 4.0 and show the author, original link, and license notice at the end. For reprints or third-party content, set `license: false` in the post frontmatter. See `CONTENT-LICENSE.md` in the repository.
