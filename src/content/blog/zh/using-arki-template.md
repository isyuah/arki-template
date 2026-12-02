---
title: 用 Arki 搭一个自己的站点
description: 从模板启动、替换内容、构建搜索到部署上线的完整流程。
pubDate: 2026-12-02
tags:
  - Arki
  - 模板
translationKey: using-arki-template
---

Arki 是一个双语个人站点模板：中文在 `/`，英文在 `/en/`，没有英文译文的条目不会出现在英文站。首页、博客、系列、标签、项目、About、搜索和 RSS 都已经接好，你主要需要做的是换掉身份信息和写自己的内容。

这篇指南本身也是示例内容。正式开始写博客后，可以直接删除它。

## 先跑起来

需要 Node `>=22.23.4` 和 pnpm：

```bash
pnpm install
pnpm dev
```

打开 `http://localhost:4321`。构建和预览：

```bash
pnpm build
pnpm preview
```

`pnpm build` 会先生成静态页面，再让 Pagefind 扫描 `dist/` 建立搜索索引。开发服务器里没有搜索索引，所以搜索框会提示构建后可用，这是正常的。

## 换成你自己的信息

站点身份集中在 `src/config/site.ts`：站名、作者、简介、首页标题、头像和社交链接都在这里。先改这个文件，再替换下面这些资源：

- `public/avatar.jpg`：首页和 About 的头像
- `public/favicon.svg`：站点图标
- `public/og-default.png`：默认社交分享图，建议保持 1200 × 630

界面文案在 `src/i18n/ui.ts`。如果只是做个人站点，通常不需要动它；要做其他语言或改导航措辞时再改。

## 内容放在哪里

内容全部是仓库里的 Markdown / MDX，没有 CMS：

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

一篇文章的最小 frontmatter：

```md
---
title: 文章标题
description: 一句话摘要，会用于列表和 SEO。
pubDate: 2026-12-02
tags: [思考]
translationKey: my-post
---
```

可选字段：

- `updatedDate`：更新时间
- `series` 和 `seriesOrder`：加入系列，两个字段必须同时出现
- `draft: true`：只在开发环境可见，生产构建会排除
- `license: false`：隐藏文章末尾的版权声明块，适合转载或第三方内容

文章 URL 来自文件名：`src/content/blog/zh/hello.md` 会生成 `/blog/hello/`。

## 双语怎么工作

中文是源语言，英文是可选的翻译。两个语言版本用同一个 `translationKey` 关联：

```yaml
# src/content/blog/zh/hello.md
translationKey: hello
```

```yaml
# src/content/blog/en/hello.md
translationKey: hello
```

只有存在英文译文时，英文站才会出现这篇文章，并自动生成语言切换和 `hreflang`。没有译文时不会回退到中文，也不会自动翻译。

## 项目

项目支持两种形态：

- `kind: external`：卡片直接链到仓库或 Demo
- `kind: case-study`：生成 `/projects/<slug>/` 详情页，正文就是 Markdown

没有 `cover` 时会用项目名和序号生成排版封面，所以没有截图也可以正常展示。

## 搜索与构建

搜索使用 Pagefind，只在生产构建中生成：

```bash
pnpm build
pnpm preview
```

部署时要把 `dist/` 一起发布，不要只发布 HTML 而漏掉 `dist/pagefind/`。

## 部署

这是纯静态站点，不需要 Astro adapter。把站点仓库连接到 EdgeOne、Cloudflare Pages 或任意静态托管，构建命令设为：

```bash
pnpm build
```

输出目录设为 `dist`。站点地址通过构建环境变量提供：

```bash
SITE_URL=https://your-domain.com pnpm build
```

`SITE_URL` 必须在 shell、CI 或托管平台的构建变量里设置，不能只写在 `.env`：Astro 会在加载 `.env` 之前读取 `astro.config.mjs`。它影响 canonical、Open Graph、RSS、sitemap、robots 和版权声明里的原文链接。

让托管平台监听站点仓库的 `main` 分支即可，每次推送自动构建，不需要手动上传 `dist`。

## 让站点和模板保持独立

推荐把模板和站点分成两个仓库：

- `arki-template`：只放模板代码、示例内容和这篇指南
- `arki-site`：你的真实站点，文章和站点配置都在这里，部署也从这里触发

第一次创建站点时，用克隆而不是直接改模板仓库，这样能保留 Git 历史，之后合并模板更新会简单很多：

```bash
git clone https://github.com/<your-name>/arki-template.git arki-site
cd arki-site
git remote rename origin template
git remote add origin https://github.com/<your-name>/arki-site.git
git push -u origin main
```

之后模板发布新版本时，在站点仓库里合并对应的 tag：

```bash
git fetch template --tags
git merge v1.1.0
```

如果你是用 GitHub 的 “Use this template” 创建站点，两个仓库的历史是独立的，第一次合并需要加 `--allow-unrelated-histories`；之后正常合并即可。

合并时，下面这些路径应该始终保留站点自己的版本：

- `src/content/`
- `src/config/site.ts`
- `public/avatar.jpg`
- `public/favicon.svg`
- `public/og-default.png`

模板只负责组件、布局、路由、脚本和默认样式。模板升级如果改到这些站点自有文件，合并时以站点为准。想更省事，可以在站点仓库加一条定时 GitHub Action：拉取模板最新 tag，创建 `template-sync/vX.Y.Z` 分支，跑 `pnpm check` 和 `pnpm build`，然后开一个 PR。你只需要审查并合并，部署仍然由站点仓库的 `main` 触发。

## 许可

代码使用 MIT。文章默认使用 CC BY-NC-SA 4.0，并在文章末尾显示作者、原文链接和许可说明；转载或第三方内容在 frontmatter 里设置 `license: false`。详见仓库里的 `CONTENT-LICENSE.md`。
