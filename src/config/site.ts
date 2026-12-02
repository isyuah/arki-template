/**
 * Central site identity. Change this file when you fork Arki.
 *
 * The canonical URL is set separately through the `SITE_URL` environment
 * variable read by astro.config.mjs, so the same code can be deployed to a
 * preview domain and the real domain without edits.
 */
/**
 * Used when `SITE_URL` is not set at build time. Keep this in sync with the
 * fallback in `astro.config.mjs`.
 */
export const FALLBACK_SITE_URL = 'https://arki.example';

export const siteConfig = {
  name: 'Arki',
  author: 'isyuah',
  description: {
    zh: 'isyuah 的个人站点，写代码、做项目、记录思考。',
    en: 'isyuah’s personal site: code, projects, and thoughts in progress.',
  },
  tagline: {
    zh: '写代码，做项目，记录思考。',
    en: 'Code, projects, and thoughts in progress.',
  },
  heroTitle: {
    zh: ['写代码，做项目，', '记录思考。'],
    en: ['Code, projects,', 'and thoughts in progress.'],
  },
  heroIntro: {
    zh: '这里放我的文章、项目，以及一些还没想清楚的问题。',
    en: 'A home for my writing, projects, and questions I am still working through.',
  },
  avatar: '/avatar.jpg',
  license: {
    name: 'CC BY-NC-SA 4.0',
    url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
  },
  social: {
    github: 'https://github.com/isyuah',
    email: 'mailto:lyimsup@outlook.com',
  },
} as const;
