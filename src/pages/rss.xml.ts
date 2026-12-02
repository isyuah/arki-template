import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { FALLBACK_SITE_URL, siteConfig } from '../config/site';
import { useTranslations } from '../i18n/ui';
import { getPosts } from '../lib/content';

export async function GET(context: APIContext) {
  const posts = await getPosts('zh');
  const t = useTranslations('zh');

  return rss({
    title: `${siteConfig.name} · ${t('blog.title')}`,
    description: siteConfig.description.zh,
    site: context.site ?? FALLBACK_SITE_URL,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.description,
      link: `/blog/${post.id}/`,
      categories: post.data.tags,
    })),
    customData: '<language>zh-CN</language>',
  });
}
