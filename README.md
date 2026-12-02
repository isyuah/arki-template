# Arki

一个双语个人站点模板：首页、博客、项目、系列、标签和 About，全部静态生成。中文在 `/`，英文在 `/en/`；没有英文译文的条目不会出现在英文站，也不做机器翻译或中文回退。仓库自带一篇双语的模板使用指南，开始写自己的内容后可以直接删除。

技术栈：Astro 7 · TypeScript · 手写 CSS · Content Collections · Pagefind · 自托管字体。

## 功能

- 双语内容：中文为源语言，英文通过 `translationKey` 关联，可逐篇翻译
- 博客：标签、系列、阅读时长、目录、上一篇 / 下一篇、草稿标记
- 项目：外链卡片与案例研究页两种形态；无截图时自动生成排版封面
- 搜索：Pagefind 静态索引，按 `<html lang>` 分语言检索
- SEO：canonical、hreflang、Open Graph、JSON-LD、RSS、sitemap、robots
- 主题：亮 / 暗模式，初始脚本避免闪烁，颜色过渡同步
- 动效：入场错峰、滚动 reveal、卡片悬停、页面过渡，并尊重 `prefers-reduced-motion`
- 部署：纯静态，无 adapter，`dist/` 可直接上传

## 快速开始

需要 Node `>=22.23.4` 和 pnpm。

```bash
pnpm install
pnpm dev
```

构建与预览：

```bash
pnpm build
pnpm preview
```

`pnpm build` 会先执行 `astro build`，再运行 Pagefind 扫描 `dist/` 生成搜索索引。要检查类型：

```bash
pnpm check
```

## 配置

大部分个人身份信息集中在 [`src/config/site.ts`](src/config/site.ts)：站名、作者、简介、首页标题、头像和社交链接。换站时先改这里。

站点地址通过构建环境变量 `SITE_URL` 提供：

```bash
SITE_URL=https://example.com pnpm build
```

未设置时回退为 `https://arki.example`，只适合本地构建。canonical、Open Graph、RSS、sitemap 和 robots 都依赖它，正式部署时务必设置。

注意：`SITE_URL` 需要在 shell、CI 或托管平台的构建变量中设置，不能只写在 `.env` 里。Astro 会在加载 `.env` 之前读取 `astro.config.mjs`。

其他可替换资源：

- `public/avatar.jpg`：首页与 About 头像
- `public/favicon.svg`：站点图标
- `public/og-default.png`：默认社交分享图，1200 × 630
- `src/styles/global.css`：设计令牌、布局与动效

## 内容

内容全部是仓库内的 Markdown / MDX，提交即发布，没有 CMS。中英文使用独立集合，目录如下：

```text
src/content/
├── blog/zh/          # 中文文章
├── blog/en/          # 英文文章（可选）
├── series/zh/        # 中文系列元数据
├── series/en/        # 英文系列元数据
├── projects/zh/      # 中文项目
├── projects/en/      # 英文项目
├── about/zh/about.md
└── about/en/about.md
```

### 文章

```md
---
title: 提问的艺术
description: 一句话摘要，会用于列表与 SEO。
pubDate: 2026-12-02
updatedDate: 2026-12-10   # 可选
tags: [思考, 沟通]
series: asking-better-questions
seriesOrder: 1
draft: false
license: true            # 转载或第三方内容设为 false
translationKey: the-art-of-asking
---

正文……
```

- `series` 的值是 `src/content/series/<lang>/` 下的文件名（不含扩展名）。设置 `series` 时必须同时设置 `seriesOrder`。
- `seriesOrder` 决定系列内的阅读顺序，从小到大。
- `draft: true` 的文章只在开发环境可见，生产构建会排除。
- `license: false` 会隐藏文章末尾的版权声明块，用于转载或版权不属于你的内容；请在正文中注明原作者和来源。
- 每篇文章必须有 `translationKey`；英文版的 `translationKey` 与中文版一致，才能建立译文链接与 hreflang。
- 文章 URL 来自文件名：`src/content/blog/zh/hello.md` → `/blog/hello/`。

### 系列

```md
---
title: 把问题问好
description: 一个关于提问与回答的系列。
translationKey: asking-better-questions
order: 1
---
```

系列本身没有正文，只提供标题、简介和排序。英文系列按同样方式放在 `series/en/`；没有英文系列或英文文章时，英文站不会显示该系列。

### 项目

```md
---
title: Arki
description: 一句话项目简介。
year: 2026
tech: [Astro, TypeScript, Pagefind]
repo: https://github.com/example/arki   # 可选
demo: https://example.com               # 可选
cover: /images/projects/arki.png        # 可选，public 下的路径
coverAlt: Arki 首页截图
featured: true
kind: case-study                        # 或 external
status: 持续维护
order: 1
translationKey: arki
---
```

- `kind: external`：只展示卡片，主链接优先使用 `repo`，其次 `demo`，均在新标签页打开。
- `kind: case-study`：生成 `/projects/<id>/` 详情页，卡片上的“查看详情”指向站内页面，正文就是本文件的 Markdown。
- `cover` 可省略。没有截图时会用项目名、序号和强调线生成排版封面，两种状态共用 16:9 画布，可以混排。

### About

`src/content/about/<lang>/about.md` 是 About 页正文；头像和社交链接来自 `src/config/site.ts`。文件必须叫 `about.md`。

## 路由

| 中文 | 英文 |
| --- | --- |
| `/` | `/en/` |
| `/blog/` | `/en/blog/` |
| `/blog/<slug>/` | `/en/blog/<slug>/` |
| `/projects/` | `/en/projects/` |
| `/projects/<slug>/`（仅 case-study） | `/en/projects/<slug>/` |
| `/series/` | `/en/series/` |
| `/series/<slug>/` | `/en/series/<slug>/` |
| `/tags/` | `/en/tags/` |
| `/tags/<tag>/` | `/en/tags/<tag>/` |
| `/about/` | `/en/about/` |
| `/rss.xml` | `/en/rss.xml` |

标签 slug 对中文保留原字符（浏览器会做 URL 编码），对拉丁字符转小写并用连字符连接。中英文标签各自维护，不会自动互相关联。

## 搜索

Pagefind 在构建后扫描 `dist/`，只索引带 `data-pagefind-body` 的页面（文章页和项目案例页），并按页面语言建立独立索引。

开发服务器没有 Pagefind 产物，搜索框会提示“搜索在构建后可用”。要验证搜索，请运行：

```bash
pnpm build
pnpm preview
```

## 部署

这是纯静态站点，不需要 Astro adapter。adapter 只用于 SSR / 按需渲染；本项目在构建时生成全部 HTML。

1. 用 Node `>=22.23.4` 安装依赖
2. 设置 `SITE_URL`
3. 执行 `pnpm build`
4. 将 `dist/` 上传到静态托管，构建产物已包含 Pagefind 索引

EdgeOne Makers 等静态托管可以直接使用这套流程。托管平台只分发文件，不会限制 Astro 版本。

## Fork 清单

1. 修改 `src/config/site.ts` 的站名、作者、简介、头像和社交链接
2. 替换 `public/avatar.jpg`、`public/favicon.svg`、`public/og-default.png`
3. 按需调整 `src/i18n/ui.ts` 的界面文案
4. 清空 `src/content/` 下的示例内容（包括 `using-arki-template` 这篇指南），写入自己的文章、系列和项目
5. 设置 `SITE_URL` 并部署
6. 如不需要英文站，可删除 `src/pages/en/`、英文集合和语言切换，或保留空目录作为占位

## 模板与站点分离

推荐把模板和自己的站点放在两个仓库：模板仓库只负责代码、示例内容和指南，站点仓库放真实内容，部署也只监听站点仓库。

站点仓库从模板克隆，而不是直接修改模板仓库，这样能保留 Git 历史：

```bash
git clone https://github.com/<your-name>/arki-template.git arki-site
cd arki-site
git remote rename origin template
git remote add origin https://github.com/<your-name>/arki-site.git
git push -u origin main
```

模板发布新版本后，在站点仓库合并对应的 tag：

```bash
git fetch template --tags
git merge v1.1.0
```

合并时以下路径保留站点版本，不接受模板覆盖：

- `src/content/`
- `src/config/site.ts`
- `public/avatar.jpg`
- `public/favicon.svg`
- `public/og-default.png`

如果是用 GitHub 的 “Use this template” 创建的站点，第一次合并需要加 `--allow-unrelated-histories`，之后正常合并。也可以在站点仓库加一条定时 GitHub Action，自动把模板新版本合并到 `template-sync/vX.Y.Z` 分支并开 PR，检查通过后再合并。

## 目录结构

```text
src/
├── components/      # 通用组件与页面级组件
├── config/          # 站点身份配置
├── content/         # Markdown / MDX 内容
├── i18n/            # 双语字典与路径工具
├── layouts/         # BaseLayout
├── lib/             # 内容查询与阅读时长
├── pages/           # 文件路由、RSS、robots
├── scripts/         # 主题、搜索、动效、代码复制
└── styles/          # 设计令牌与全局样式
```

## License

- 代码：[MIT](LICENSE)
- 站内文章：默认采用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 许可，可在 `src/config/site.ts` 修改。文章末尾会显示作者、原文链接和许可说明。
- 转载或第三方内容：在文章的 frontmatter 中设置 `license: false`，文章末尾的版权声明块会隐藏；正文中请保留原作者和来源。

详见 [CONTENT-LICENSE.md](CONTENT-LICENSE.md)。
