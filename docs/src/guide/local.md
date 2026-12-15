# 💻 本地部署

## 前置要求

- **Bun 1.4.5**（`package.json` 的 `engines.bun` 已声明 `>=1.4.5`，`packageManager` 固定为 `bun@1.4.5`）
- Git

不需要安装 Node.js 或 pnpm；本仓库的运行时、包管理、构建和测试都使用 Bun。

## 克隆项目

```bash
git clone https://github.com/haoqi75/markdown-viewer-moe.git
cd markdown-viewer-moe
```

Codeberg 备份仓库：

```bash
git clone https://codeberg.org/haoqi75/markdown-viewer-moe.git
cd markdown-viewer-moe
```

## 安装依赖

在仓库根目录执行即可，Bun workspaces 会同时安装 `tools/` 的依赖：

```bash
bun install
```

## 开发模式

```bash
# 主预览器（Vite + Vue）：http://localhost:8520
bun run dev

# JSON 配置编辑器：http://localhost:3000
bun run dev:tools

# 文档站：http://localhost:5173
bun run dev:docs
```

`bun run dev` 使用 Vite 开发服务器，修改 `src/` 下的文件会自动热更新。

## 生产构建

```bash
# V2 主程序：多文件输出 → dist/server/
bun run build

# V2 Release：Vite 构建 → Gulp 打包并自动压缩 → dist/index.html
bun run build:release

# 只重新压缩已生成的 Release 文件
bun run minify-html

# JSON 编辑器 → dist/tools.html
bun run build:tools

# 带版本号的 Tools → dist/tools-vX.X.X.html
bun run build:tools-release

# 文档站 → docs/.vitepress/dist
bun run build:docs
```


## 构建 Release 版本

```bash
# 主程序单文件 Release
bun run build:release

# Tools 单文件 Release
bun run build:tools-release
```

主程序 Release 会把 Vite 生成的 CSS、JS 内联进 `dist/index.html`。

::: tip
文档站使用 pagefind 生成搜索索引。pagefind 没有 Android/Termux 的预编译二进制，在这些平台上 `bun run build:docs` 可能在最后的搜索索引步骤失败，建议在桌面系统或 CI 中构建。
:::

## 运行本地服务器

`bun run start` 会通过 `server.js` 托管 V2 的生产构建目录 `dist/server/`：

```bash
bun run build
bun run start
```

## 其他命令

```bash
# 运行 V2 构建测试
# 结束后会在根目录生成 validation.txt（已 gitignore）
bun run test

# 检查 tools 的 TypeScript 类型
bun run lint:tools
```

## 目录说明

| 目录 | 内容 |
| --- | --- |
| `src/` | V2 主预览器源码（Vite + Vue + TypeScript + SCSS） |
| `tools/` | JSON 配置编辑器（React + Vite + TypeScript） |
| `docs/` | 当前文档站（VitePress） |
| `dist/server/` | V2 生产构建，多文件输出（含 `index.html`、`about.html`） |
| `dist/index.html` | V2 单文件 Release，可用 `?p=about` 打开关于页 |
| `scripts/` | Tools 构建、图标注入、HTML 压缩和测试脚本 |
