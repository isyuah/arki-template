# 从模板更新站点

这份文档适用于一种情况：你希望自己的文章、站点配置和部署仓库独立，同时又能持续接收模板对组件、样式、路由和构建流程的改进。

如果只是用模板做一个自己的站点，不需要看这里。直接用 GitHub 的 “Use this template” 创建仓库，替换内容，连接静态托管即可。

## 创建站点仓库

建议保留一个模板仓库作为上游，站点仓库从它克隆。这样两个仓库共享 Git 历史，之后合并模板版本不需要处理无关历史。

```bash
git clone https://github.com/<template-owner>/<template-repo>.git my-site
cd my-site
git remote rename origin template
git remote add origin https://github.com/<your-name>/<site-repo>.git
git push -u origin main
```

如果你已经用 “Use this template” 创建了站点仓库，也可以补上上游：

```bash
git remote add template https://github.com/<template-owner>/<template-repo>.git
git fetch template --tags
```

## 合并模板更新

模板维护者用 tag 发布版本。站点仓库更新时合并 tag，而不是直接合并 `main`，这样每次更新都有明确的版本边界：

```bash
git fetch template --tags
git merge v1.1.0
```

如果站点仓库和模板仓库没有共同历史（例如通过 “Use this template” 创建），第一次合并需要：

```bash
git merge --allow-unrelated-histories v1.1.0
```

之后的合并就是普通的 `git merge`。

## 保留站点自有文件

合并时，下面这些路径应该使用站点仓库的版本，而不是模板仓库的版本：

- `src/content/`：文章、系列、项目、About
- `src/config/site.ts`：站名、作者、头像和社交链接
- `public/avatar.jpg`
- `public/favicon.svg`
- `public/og-default.png`

如果模板升级改到了这些文件，先保留站点版本，再按需把模板的新字段或新默认值手动补进来。

## 合并后检查

```bash
pnpm install
pnpm check
pnpm build
```

`pnpm build` 会同时生成 Pagefind 索引。确认构建通过、页面和搜索正常，再提交合并结果。

## 部署

站点仓库连接 EdgeOne、Cloudflare Pages 或任意静态托管，构建命令使用 `pnpm build`，输出目录使用 `dist`，并设置：

```bash
SITE_URL=https://your-domain.com
```

托管平台监听站点仓库的 `main` 分支；推送或合并后自动构建，不需要手动上传 `dist`。模板仓库的更新先合并进站点仓库，再由站点仓库触发部署。

## 关于冲突

冲突通常出现在站点改动过的界面文案、样式或配置上。处理原则很简单：

- 内容、站点身份和品牌资源：保留站点版本。
- 组件、布局、路由、构建脚本：接受模板版本，再按站点自定义补回差异。
- 模板新增了必填配置字段时，构建会报错；按模板的迁移说明补上即可。

如果之后想减少手动步骤，可以把“拉取模板 tag、合并、检查”写成站点仓库的 CI 任务，在 PR 中运行 `pnpm check` 和 `pnpm build`，确认后再合并。
