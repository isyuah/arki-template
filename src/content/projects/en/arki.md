---
title: Arki
description: A bilingual personal site built with Astro 7, content collections, self-hosted fonts, and restrained motion.
year: 2026
tech:
  - Astro
  - TypeScript
  - Pagefind
featured: true
kind: case-study
status: In progress
order: 1
translationKey: arki
---

Arki is my personal site. The reason for building it was simple: I wanted a place for writing, projects, and unfinished questions that is not shaped by someone else’s platform.

It is not a product site or a résumé. It is closer to a desk I plan to keep using for a long time: more things will accumulate, but the site should not become harder to use because of it.

## Constraints

A few decisions were made at the start:

- Chinese is the source language and English is optional. A post without an English translation does not appear on the English site, and there is no Chinese fallback.
- Content lives in the repository as Markdown / MDX. Committing is publishing; there is no CMS.
- The site is fully static, and search cannot depend on a backend service.
- Most readers are in mainland China, and the domain has an ICP filing, so deployment has to work well there.
- The build must be able to use the latest Astro instead of being limited by a host’s template preset.

Those constraints decided the stack, and they also decided what the site does not have: no comments, no analytics, no newsletter. One less service is one less thing to maintain.

## Stack

The site is generated with Astro 7. Content collections and Zod validate posts, series, and projects; MDX is rendered by Astro 7’s Sätteri pipeline, so there are no extra remark / rehype plugins. The styles are hand-written CSS with tokens in `src/styles/global.css`, and there is no UI framework.

Search uses Pagefind. After a build it scans `dist` and creates separate indexes based on `<html lang>`. Chinese segmentation works without a search service.

```js
// astro.config.mjs
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://arki.example',
  i18n: {
    defaultLocale: 'zh',
    locales: ['zh', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [mdx(), sitemap()],
});
```

The deployment target is EdgeOne Makers. Astro adapters are only needed for SSR or on-demand rendering; a fully static site does not use one. The build runs locally or in CI, and the `dist` output is uploaded. The host only serves files, so it does not constrain the Astro version.

## Design

The visual direction is modern editorial: a cool white background, cobalt accents, Source Serif 4 + Noto Serif SC for headings, Inter + Noto Sans SC for body text, and JetBrains Mono only for dates and numbers. No beige, no retro decoration, and no monospace font on Chinese labels.

Project cards support two states: a real screenshot when one exists, and a typographic cover built from the project name, index, and an accent rule when one does not. Both states share a 16:9 canvas and the same inner border, so a mix of the two does not look like something is missing.

Motion is used to explain state changes: staggered entrances, scroll reveals, a project name that lifts and an accent rule that grows on hover, and a synchronized 350ms color transition when the theme changes. Everything animates with transform / opacity / color and respects `prefers-reduced-motion`.

## Next

The next step is more content: more posts, real project screenshots, and English translations when they are needed. Arki will keep being the first case study on the site, documenting structural trade-offs rather than a feature checklist.

If this site becomes an open-source template, it should at least do one thing well: after someone forks it, changing one config file and a few pieces of content should be enough to make it their own.
