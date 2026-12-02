import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * A post. Chinese is the source language; English entries are optional
 * translations linked by `translationKey`. Both collections share this schema.
 */
const postSchema = z
  .object({
    title: z.string().min(1),
    description: z.string().min(1),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    series: z.string().optional(),
    seriesOrder: z.number().int().positive().optional(),
    draft: z.boolean().default(false),
    /** Set to false for reprints or content whose rights belong elsewhere. */
    license: z.boolean().default(true),
    translationKey: z.string().min(1),
  })
  .refine((data) => !data.series || data.seriesOrder !== undefined, {
    message: 'seriesOrder is required when series is set',
    path: ['seriesOrder'],
  })
  .refine((data) => !data.seriesOrder || data.series, {
    message: 'series is required when seriesOrder is set',
    path: ['series'],
  });

const seriesSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  translationKey: z.string().min(1),
  order: z.number().int().default(0),
});

const projectSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  year: z.number().int().min(2000).max(2100),
  tech: z.array(z.string()).default([]),
  repo: z.url().optional(),
  demo: z.url().optional(),
  /** Optional public image path, e.g. /images/projects/arki.png */
  cover: z.string().optional(),
  coverAlt: z.string().optional(),
  featured: z.boolean().default(false),
  kind: z.enum(['external', 'case-study']).default('external'),
  status: z.string().optional(),
  order: z.number().int().default(0),
  translationKey: z.string().min(1),
});

const aboutSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
});

const blogZh = defineCollection({
  loader: glob({ base: './src/content/blog/zh', pattern: '**/*.{md,mdx}' }),
  schema: postSchema,
});

const blogEn = defineCollection({
  loader: glob({ base: './src/content/blog/en', pattern: '**/*.{md,mdx}' }),
  schema: postSchema,
});

const seriesZh = defineCollection({
  loader: glob({ base: './src/content/series/zh', pattern: '**/*.{md,mdx}' }),
  schema: seriesSchema,
});

const seriesEn = defineCollection({
  loader: glob({ base: './src/content/series/en', pattern: '**/*.{md,mdx}' }),
  schema: seriesSchema,
});

const projectsZh = defineCollection({
  loader: glob({ base: './src/content/projects/zh', pattern: '**/*.{md,mdx}' }),
  schema: projectSchema,
});

const projectsEn = defineCollection({
  loader: glob({ base: './src/content/projects/en', pattern: '**/*.{md,mdx}' }),
  schema: projectSchema,
});

const aboutZh = defineCollection({
  loader: glob({ base: './src/content/about/zh', pattern: '*.md' }),
  schema: aboutSchema,
});

const aboutEn = defineCollection({
  loader: glob({ base: './src/content/about/en', pattern: '*.md' }),
  schema: aboutSchema,
});

export const collections = {
  blogZh,
  blogEn,
  seriesZh,
  seriesEn,
  projectsZh,
  projectsEn,
  aboutZh,
  aboutEn,
};
