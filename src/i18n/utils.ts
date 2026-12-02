import { defaultLang, languages, type Lang } from './ui';

export function isLang(value: string): value is Lang {
  return value in languages;
}

export function getLangFromUrl(url: URL): Lang {
  const [, first] = url.pathname.split('/');
  return isLang(first) ? first : defaultLang;
}

export function getOtherLang(lang: Lang): Lang {
  return lang === 'zh' ? 'en' : 'zh';
}

/** Remove the `/en` prefix, if present, leaving a site-relative Chinese path. */
export function stripLocale(pathname: string): string {
  if (pathname === '/en' || pathname === '/en/') return '/';
  if (pathname.startsWith('/en/')) return pathname.slice(3);
  return pathname.startsWith('/') ? pathname : `/${pathname}`;
}

/** Turn a site-relative path into the same path in the requested language. */
export function localizePath(pathname: string, lang: Lang): string {
  const path = stripLocale(pathname);
  if (lang === defaultLang) return path;
  return path === '/' ? '/en/' : `/en${path}`;
}

/** True when `href` is the current page or a parent section of it. */
export function isActivePath(pathname: string, href: string): boolean {
  if (href === '/' || href === '/en/') {
    return pathname === '/' || pathname === '/en' || pathname === '/en/';
  }
  const normalized = href.endsWith('/') ? href : `${href}/`;
  return pathname === href || pathname.startsWith(normalized);
}

export function formatDate(date: Date, lang: Lang): string {
  if (lang === 'zh') {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}.${month}.${day}`;
  }
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function readingTimeLabel(minutes: number, lang: Lang): string {
  const value = Math.max(1, Math.round(minutes));
  return lang === 'zh' ? `约 ${value} 分钟` : `${value} min read`;
}

export type CountKind = 'posts' | 'projects' | 'series';

export function countLabel(count: number, lang: Lang, kind: CountKind): string {
  if (lang === 'zh') {
    if (kind === 'posts') return `${count} 篇`;
    if (kind === 'projects') return `${count} 个项目`;
    return `${count} 个系列`;
  }
  if (kind === 'series') return `${count} series`;
  const noun = count === 1 ? kind.slice(0, -1) : kind;
  return `${count} ${noun}`;
}

export function searchResultsLabel(count: number, lang: Lang): string {
  if (lang === 'zh') return `${count} 个结果`;
  return `${count} ${count === 1 ? 'result' : 'results'}`;
}

/**
 * URL-safe tag slug. Chinese tags keep their characters (browsers encode them
 * in the address bar), Latin tags are lowercased and hyphenated.
 */
export function tagSlug(tag: string): string {
  return (
    tag
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '') || 'tag'
  );
}

export function tagPath(tag: string, lang: Lang): string {
  return localizePath(`/tags/${tagSlug(tag)}/`, lang);
}

export function tagDisplayName(tags: readonly string[], slug: string): string {
  return tags.find((tag) => tagSlug(tag) === slug) ?? slug;
}
