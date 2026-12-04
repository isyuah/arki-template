export const languages = {
  zh: '中文',
  en: 'English',
} as const;

export type Lang = keyof typeof languages;

export const defaultLang: Lang = 'zh';

const zh = {
  skip: '跳到正文',

  'nav.home': '首页',
  'nav.blog': '博客',
  'nav.projects': '项目',
  'nav.about': '关于',
  'nav.main': '主导航',
  'nav.footer': '页脚导航',
  'nav.search': '搜索',
  'nav.menu': '打开菜单',
  'nav.closeMenu': '关闭菜单',
  'nav.langSwitch': 'EN',
  'nav.langLabel': '切换到英文',
  'nav.themeToDark': '切换到深色模式',
  'nav.themeToLight': '切换到浅色模式',

  'hero.greeting': 'Hi, 我是',
  'hero.github': 'GitHub',
  'hero.email': 'Email',
  'hero.rss': 'RSS',

  'home.latestPosts': '最新文章',
  'home.allPosts': '全部文章',
  'home.featuredProjects': '精选项目',
  'home.allProjects': '全部项目',

  'blog.title': '博客',
  'blog.description': '关于代码、工具、写作，以及一些还没想清楚的问题。',
  'blog.empty': '还没有文章。',
  'blog.rss': 'RSS',
  'blog.allTags': '全部标签',
  'blog.allSeries': '系列文章',

  'post.readingTime': '约 {minutes} 分钟',
  'post.published': '发布于',
  'post.updated': '更新于',
  'post.tags': '标签',
  'post.toc': '目录',
  'post.tocShort': '目录',
  'post.tocOpen': '打开目录',
  'post.tocClose': '关闭目录',
  'post.prev': '上一篇',
  'post.next': '下一篇',
  'post.nav': '文章导航',
  'post.back': '返回博客',
  'post.translation': 'English version',
  'post.draft': '草稿',
  'post.series': '系列',

  'media.viewer': '图片查看',
  'media.close': '关闭图片查看',
  'media.zoomIn': '放大',
  'media.zoomOut': '缩小',
  'media.reset': '恢复原始大小',

  'license.title': '版权声明',
  'license.author': '作者',
  'license.published': '发表于',
  'license.license': '许可',
  'license.notice': '本文采用 {license} 许可协议，转载请注明作者与出处。',

  'series.title': '系列',
  'series.description': '把相关的文章按顺序放在一起。',
  'series.empty': '还没有系列。',
  'series.in': '系列文章',
  'series.position': '第 {current} 篇 / 共 {total} 篇',
  'series.view': '查看系列',

  'projects.title': '项目',
  'projects.description': '做过的东西，以及一些还在长的想法。',
  'projects.empty': '项目正在整理中。',
  'projects.repo': 'GitHub',
  'projects.demo': 'Demo',
  'projects.details': '查看详情',
  'projects.back': '返回项目',
  'projects.year': '年份',
  'projects.status': '状态',
  'projects.tech': '技术栈',

  'tags.title': '标签',
  'tags.description': '按主题浏览文章。',
  'tags.empty': '还没有标签。',

  'about.title': '关于',
  'about.socials': '在这些地方找到我',
  'about.back': '回到首页',

  'search.title': '搜索',
  'search.placeholder': '搜索文章、项目…',
  'search.loading': '搜索中…',
  'search.empty': '没有找到结果。',
  'search.unavailable': '搜索暂时不可用，请稍后再试。',
  'search.close': '关闭搜索',
  'search.hint': '按 Esc 关闭',

  'footer.rights': '保留所有权利',
  'footer.rss': 'RSS',
  'footer.github': 'GitHub',
  'footer.email': 'Email',

  'error.title': '页面不存在',
  'error.description': '这个页面可能被移动或删除了。',
  'error.home': '回到首页',
  'error.blog': '去博客',

  'a11y.newTab': '在新标签页打开',
} as const;

const en: Record<keyof typeof zh, string> = {
  skip: 'Skip to content',

  'nav.home': 'Home',
  'nav.blog': 'Blog',
  'nav.projects': 'Projects',
  'nav.about': 'About',
  'nav.main': 'Main navigation',
  'nav.footer': 'Footer navigation',
  'nav.search': 'Search',
  'nav.menu': 'Open menu',
  'nav.closeMenu': 'Close menu',
  'nav.langSwitch': '中文',
  'nav.langLabel': 'Switch to Chinese',
  'nav.themeToDark': 'Switch to dark mode',
  'nav.themeToLight': 'Switch to light mode',

  'hero.greeting': "Hi, I'm",
  'hero.github': 'GitHub',
  'hero.email': 'Email',
  'hero.rss': 'RSS',

  'home.latestPosts': 'Latest writing',
  'home.allPosts': 'All posts',
  'home.featuredProjects': 'Selected projects',
  'home.allProjects': 'All projects',

  'blog.title': 'Blog',
  'blog.description': 'Notes on code, tools, writing, and questions I am still working through.',
  'blog.empty': 'No posts yet.',
  'blog.rss': 'RSS',
  'blog.allTags': 'All tags',
  'blog.allSeries': 'Series',

  'post.readingTime': '{minutes} min read',
  'post.published': 'Published',
  'post.updated': 'Updated',
  'post.tags': 'Tags',
  'post.toc': 'On this page',
  'post.tocShort': 'Contents',
  'post.tocOpen': 'Open table of contents',
  'post.tocClose': 'Close table of contents',
  'post.prev': 'Previous',
  'post.next': 'Next',
  'post.nav': 'Post navigation',
  'post.back': 'Back to blog',
  'post.translation': '中文版',
  'post.draft': 'Draft',
  'post.series': 'Series',

  'media.viewer': 'Image viewer',
  'media.close': 'Close image viewer',
  'media.zoomIn': 'Zoom in',
  'media.zoomOut': 'Zoom out',
  'media.reset': 'Reset zoom',

  'license.title': 'License',
  'license.author': 'Author',
  'license.published': 'Published',
  'license.license': 'License',
  'license.notice': 'This article is licensed under {license}. Please credit the author and link back when republishing.',

  'series.title': 'Series',
  'series.description': 'Related posts, collected in order.',
  'series.empty': 'No series yet.',
  'series.in': 'In this series',
  'series.position': 'Part {current} of {total}',
  'series.view': 'View series',

  'projects.title': 'Projects',
  'projects.description': 'Things I have built, plus a few ideas still taking shape.',
  'projects.empty': 'Projects are being organized.',
  'projects.repo': 'GitHub',
  'projects.demo': 'Demo',
  'projects.details': 'View details',
  'projects.back': 'Back to projects',
  'projects.year': 'Year',
  'projects.status': 'Status',
  'projects.tech': 'Stack',

  'tags.title': 'Tags',
  'tags.description': 'Browse writing by topic.',
  'tags.empty': 'No tags yet.',

  'about.title': 'About',
  'about.socials': 'Find me here',
  'about.back': 'Back home',

  'search.title': 'Search',
  'search.placeholder': 'Search posts and projects…',
  'search.loading': 'Searching…',
  'search.empty': 'No results found.',
  'search.unavailable': 'Search is temporarily unavailable. Please try again later.',
  'search.close': 'Close search',
  'search.hint': 'Press Esc to close',

  'footer.rights': 'All rights reserved',
  'footer.rss': 'RSS',
  'footer.github': 'GitHub',
  'footer.email': 'Email',

  'error.title': 'Page not found',
  'error.description': 'This page may have been moved or deleted.',
  'error.home': 'Back home',
  'error.blog': 'Go to blog',

  'a11y.newTab': 'Opens in a new tab',
};

export const ui = { zh, en } as const;

export type UIKey = keyof typeof zh;

function formatMessage(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return Object.entries(vars).reduce(
    (message, [key, value]) => message.replaceAll(`{${key}}`, String(value)),
    template,
  );
}

export function useTranslations(lang: Lang) {
  return (key: UIKey, vars?: Record<string, string | number>): string =>
    formatMessage(ui[lang][key] ?? ui[defaultLang][key], vars);
}
