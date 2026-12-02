import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import type { Lang } from '../i18n/ui';
import { getOtherLang, tagSlug } from '../i18n/utils';

export type PostEntry = CollectionEntry<'blogZh'> | CollectionEntry<'blogEn'>;
export type SeriesEntry = CollectionEntry<'seriesZh'> | CollectionEntry<'seriesEn'>;
export type ProjectEntry = CollectionEntry<'projectsZh'> | CollectionEntry<'projectsEn'>;
export type AboutEntry = CollectionEntry<'aboutZh'> | CollectionEntry<'aboutEn'>;

export interface SeriesWithPosts {
  entry: SeriesEntry;
  posts: PostEntry[];
}

export interface TagSummary {
  name: string;
  slug: string;
  posts: PostEntry[];
}

const locale = (lang: Lang) => (lang === 'zh' ? 'zh-CN' : 'en');

export async function getPosts(
  lang: Lang,
  options: { includeDrafts?: boolean } = {},
): Promise<PostEntry[]> {
  const includeDrafts = options.includeDrafts ?? import.meta.env.DEV;
  const posts = await getCollection(lang === 'zh' ? 'blogZh' : 'blogEn');
  return (posts as PostEntry[])
    .filter((post) => includeDrafts || !post.data.draft)
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export async function getPost(
  lang: Lang,
  slug: string,
  options: { includeDrafts?: boolean } = {},
): Promise<PostEntry | undefined> {
  const posts = await getPosts(lang, options);
  return posts.find((post) => post.id === slug);
}

export async function getPostTranslation(
  post: PostEntry,
  lang: Lang,
): Promise<PostEntry | undefined> {
  const other = await getPosts(getOtherLang(lang));
  return other.find((entry) => entry.data.translationKey === post.data.translationKey);
}

export async function getSeriesList(
  lang: Lang,
  options: { includeDrafts?: boolean } = {},
): Promise<SeriesWithPosts[]> {
  const entries = await getCollection(lang === 'zh' ? 'seriesZh' : 'seriesEn');
  const posts = await getPosts(lang, options);

  return (entries as SeriesEntry[])
    .map((entry) => ({
      entry,
      posts: posts
        .filter((post) => post.data.series === entry.id)
        .sort((a, b) => (a.data.seriesOrder ?? 0) - (b.data.seriesOrder ?? 0)),
    }))
    .filter((item) => item.posts.length > 0)
    .sort(
      (a, b) =>
        a.entry.data.order - b.entry.data.order ||
        a.entry.data.title.localeCompare(b.entry.data.title, locale(lang)),
    );
}

export async function getSeries(
  lang: Lang,
  slug: string,
  options: { includeDrafts?: boolean } = {},
): Promise<SeriesWithPosts | undefined> {
  const list = await getSeriesList(lang, options);
  return list.find((item) => item.entry.id === slug);
}

export async function getSeriesForPost(
  lang: Lang,
  post: PostEntry,
): Promise<SeriesWithPosts | null> {
  if (!post.data.series) return null;
  const series = await getSeries(lang, post.data.series);
  if (!series) {
    throw new Error(
      `Post "${post.id}" references unknown series "${post.data.series}". ` +
        `Add src/content/series/${lang}/${post.data.series}.md first.`,
    );
  }
  return series;
}

export async function getSeriesTranslation(
  series: SeriesEntry,
  lang: Lang,
): Promise<SeriesEntry | undefined> {
  const entries = await getCollection(lang === 'zh' ? 'seriesZh' : 'seriesEn');
  return (entries as SeriesEntry[]).find(
    (entry) => entry.data.translationKey === series.data.translationKey,
  );
}

export async function getAdjacentPosts(
  lang: Lang,
  slug: string,
): Promise<{ older: PostEntry | null; newer: PostEntry | null }> {
  const posts = await getPosts(lang);
  const index = posts.findIndex((post) => post.id === slug);
  if (index === -1) return { older: null, newer: null };
  return {
    older: posts[index + 1] ?? null,
    newer: posts[index - 1] ?? null,
  };
}

export async function getTags(lang: Lang): Promise<TagSummary[]> {
  const posts = await getPosts(lang);
  const map = new Map<string, TagSummary>();

  for (const post of posts) {
    for (const tag of post.data.tags) {
      const slug = tagSlug(tag);
      const existing = map.get(slug);
      if (existing) {
        existing.posts.push(post);
      } else {
        map.set(slug, { name: tag, slug, posts: [post] });
      }
    }
  }

  return [...map.values()].sort(
    (a, b) =>
      b.posts.length - a.posts.length || a.name.localeCompare(b.name, locale(lang)),
  );
}

export async function getTag(lang: Lang, slug: string): Promise<TagSummary | undefined> {
  return (await getTags(lang)).find((tag) => tag.slug === slug);
}

export async function getProjects(lang: Lang): Promise<ProjectEntry[]> {
  const projects = await getCollection(lang === 'zh' ? 'projectsZh' : 'projectsEn');
  return [...(projects as ProjectEntry[])].sort(
    (a, b) =>
      Number(b.data.featured) - Number(a.data.featured) ||
      a.data.order - b.data.order ||
      b.data.year - a.data.year ||
      a.data.title.localeCompare(b.data.title, locale(lang)),
  );
}

export async function getProject(
  lang: Lang,
  slug: string,
): Promise<ProjectEntry | undefined> {
  return (await getProjects(lang)).find((project) => project.id === slug);
}

export async function getProjectTranslation(
  project: ProjectEntry,
  lang: Lang,
): Promise<ProjectEntry | undefined> {
  const other = await getProjects(getOtherLang(lang));
  return other.find((entry) => entry.data.translationKey === project.data.translationKey);
}

export async function getFeaturedProjects(
  lang: Lang,
  limit = 3,
): Promise<ProjectEntry[]> {
  const projects = await getProjects(lang);
  const featured = projects.filter((project) => project.data.featured);
  return (featured.length > 0 ? featured : projects).slice(0, limit);
}

export async function getProjectIndex(lang: Lang, slug: string): Promise<number> {
  const projects = await getProjects(lang);
  return projects.findIndex((project) => project.id === slug) + 1;
}

export async function getAbout(lang: Lang): Promise<AboutEntry> {
  const entry = await getEntry(lang === 'zh' ? 'aboutZh' : 'aboutEn', 'about');
  if (!entry) {
    throw new Error(
      `Missing about page: src/content/about/${lang}/about.md`,
    );
  }
  return entry as AboutEntry;
}
