---
title: Arki
description: 一个双语个人站点：Astro 7、内容集合、自托管字体和克制的动效。
year: 2026
tech:
  - Astro
  - TypeScript
  - Pagefind
featured: true
kind: case-study
status: 持续维护
order: 1
translationKey: arki
---

Arki 是我自己的个人站点。做它的原因很简单：我需要一个不被平台格式限制的地方，放文章、项目，以及一些还没想清楚的问题。

它不是产品官网，也不是简历页。它更像一个长期使用的桌面：东西会慢慢变多，但不应该因此变得难用。

## 约束

一开始就确定了几件事：

- 中文是源语言，英文是可选的翻译；没有英文版的文章不出现在英文站，也不做中文回退。
- 内容用 Markdown / MDX 写在仓库里，提交即发布，不接 CMS。
- 站点是完全静态的，搜索也不能依赖后端服务。
- 主要读者在国内，域名已备案，所以部署要照顾国内访问。
- 构建必须能使用最新 Astro，不被托管平台的模板版本限制。

这些约束决定了技术选型，也决定了哪些功能不做：没有评论、没有统计、没有 newsletter。少一个服务，就少一处需要维护的地方。

## 技术栈

站点用 Astro 7 生成。内容集合 + Zod 负责文章、系列和项目的结构校验；MDX 走 Astro 7 自带的 Sätteri 管线，不需要额外的 remark / rehype 插件。样式是手写 CSS，设计令牌集中在 `src/styles/global.css`，没有引入 UI 框架。

搜索用 Pagefind。它在构建完成后扫描 `dist`，按 `<html lang>` 自动分语言建索引；中文分词也能工作，不需要额外的搜索服务。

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

部署目标是 EdgeOne Makers。Astro 的 adapter 只用于 SSR / 按需渲染，纯静态输出不需要；构建在本地或 CI 里完成，再把 `dist` 传上去。托管平台只负责分发文件，所以不会限制 Astro 的版本。

## 设计

视觉方向是“现代编辑”：冷白背景、钴蓝强调、Source Serif 4 + 思源宋体做标题、Inter + 思源黑体做正文、JetBrains Mono 只用于日期和数字。没有米色、没有复古装饰，也没有把等宽字体用在中文标签上。

项目卡片支持两种状态：有截图时用截图，没有截图时用项目名、序号和强调线生成排版封面。两种状态共用 16:9 画布和同一层内描边，所以混合在一起也不会显得缺了一块。

动效服务于状态变化：入场有错峰，滚动有 reveal，卡片悬停时项目名上浮、强调线变长，主题切换用 350ms 的同步颜色过渡。所有动画都只走 transform / opacity / color，并且尊重 `prefers-reduced-motion`。

## 下一步

先让内容长起来：更多文章、真实项目截图、以及需要时的英文翻译。Arki 本身也会继续作为这个站点的第一个案例，记录结构上的取舍，而不是做成一个功能清单。

如果这个站以后变成开源模板，希望它至少做到一件事：别人 fork 之后，改一个配置文件和几篇内容，就能得到自己的站点。
