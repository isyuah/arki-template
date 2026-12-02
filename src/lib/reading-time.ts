import type { Lang } from '../i18n/ui';

/**
 * Rough reading time. Chinese counts characters (~400/min), English counts
 * words (~220/min). Code blocks and markup are ignored.
 */
export function readingTimeMinutes(body: string, lang: Lang): number {
  const text = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_~\-]+/g, ' ');

  const cjk = (text.match(/[㐀-鿿]/g) ?? []).length;
  const latin = (text.replace(/[㐀-鿿]/g, ' ').match(/[A-Za-z0-9]+/g) ?? []).length;

  if (lang === 'zh') {
    return Math.max(1, Math.ceil(cjk / 400 + latin / 200));
  }
  return Math.max(1, Math.ceil(latin / 220));
}
