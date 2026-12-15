# AGENTS.md

## Commands

```bash
bun install             # install deps (Bun 1.4.5; pin in package.json)
bun run test            # Bun test runner via scripts/run-tests.ts → also writes validation.txt (gitignored)

bun run dev             # Vite + Vue dev server on :8520
bun run build           # Vite production build → dist/server/ (index.html + about.html)
bun run build:release   # Vite build + Gulp inline + minify → dist/index.html
bun run minify-html     # re-minify dist/index.html only
bun run start           # serve dist/server/ with server.ts

# tools/ workspace (moe-json-editor, React/Vite/TS config editor)
bun run build:tools         # tools typecheck + Vite build → single tools.html, then copy to dist/tools.html
bun run build:tools-release # names output dist/tools-<tools-version>.html
bun run dev:tools           # Vite dev on :3000
bun run lint:tools          # tsc --noEmit (tools only)

# docs/ site (VitePress, Chinese)
bun run dev:docs        # vitepress dev docs (default :5173)
bun run build:docs      # vitepress build docs → docs/.vitepress/dist (+ pagefind index)
bun run preview:docs    # preview the built docs site
```

`bun run build` builds only the v2 viewer; Tools and Docs are separate targets.

Tests live in `tests/` and use Bun's built-in test runner (`bun:test`); run `bun run test`. The only test currently covers the v2 build outputs.

## Repo layout

Three parts in one repo; `workspaces: ['tools']` in the root `package.json`:

- root = v2 single-page viewer (Vite + Vue 3 + TypeScript + SCSS)
- `tools/` = `moe-json-editor`, React 19 + Vite 6 + Tailwind 4 SPA
- `docs/` = VitePress 2 docs site (Chinese); dependencies live in the root `package.json`

The legacy v1 viewer (Gulp + vanilla TypeScript + `src/ts`, `src/styles`, `src/index.html`) lives on the **`v1` branch**. Do not reintroduce those files on `v2preview`.

A single root `bun.lock` covers root + `tools/`. Toolchain pins: `packageManager: bun@1.4.5` and `engines.bun: >=1.4.5` in `package.json`. Keep these pins, the README badges, docs, and the lockfile in sync. Use `bun install --frozen-lockfile` in CI.

This repo is Bun-only: do not reintroduce Node.js/pnpm runtime requirements, `.nvmrc`, `pnpm-workspace.yaml`, or `pnpm-lock.yaml`.

## v2 viewer

| Path | Role |
|------|------|
| `src/index.html` | Vite entry HTML |
| `src/about.html` | Vite entry for the production about page (`dist/server/about.html`) |
| `src/main.ts` | Mounts the Vue app and imports SCSS; both HTML entries share it |
| `src/App.vue` | iOS Liquid Glass app shell; selects `AboutView` from `data-page` or `?p=about` |
| `src/components/` | `AppHeader`, `ReaderView`, `AboutView`, `AppDock`, `AppFooter`, `AmbientBackground` |
| `src/composables/` | `useTheme` (persisted light/dark) and `useReadme` (README loading/rendering) |
| `src/utils/` | `markdown` (GitHub callouts) and `prism` (code highlighting) |
| `src/style.scss` | SCSS entry; `@use`s partials in `src/styles/` |
| `src/styles/` | `tokens`, `base`, `topbar`, `reader`, `markdown`, `callouts`, `about`, `dock`, `animations`, `responsive` |
| `src/env.d.ts` | Vite/Vue/global version types |
| `vite.config.ts` | Vite root `src`; outDir `dist/server`; base `./`; normal builds include `index.html` + `about.html`, release builds only `index.html`; serves/copies root `images/` for README images |
| `gulpfile.js` | Inlines Vite CSS/JS and linked image assets into `dist/index.html` |
| `server.ts` | Static server for `dist/server/` |

Build pipeline:

1. Normal `vite build` compiles `src/index.html` and `src/about.html` into `dist/server/` + hashed `assets/`; `about.html` is directly accessible on the production server.
2. `bun run build:release` runs Vite in `release` mode (only the main entry), then Gulp inlines CSS/JS and linked images into `dist/index.html`.
3. The release bundle includes `AboutView`, so `dist/index.html?p=about` works without a separate `about.html` file. Normal production uses `dist/server/about.html`.
4. Gulp's `minify-html` task calls `scripts/minify-html.ts` to compress the final Release HTML; `gulp release` includes it by default.
5. The release artifact is a single minified file in `dist/`; production is multi-file in `dist/server/`.

The v2 app currently renders the repository root `README.md` as the homepage. `marked` handles Markdown and Prism handles code blocks. Relative README images use local `./images/` in normal builds and remote GitHub raw URLs in `--mode release` builds, keeping the release HTML self-contained apart from those external images.

Legacy viewer features (routing, TOC, themes, RAW copy, update checker) are **not yet ported**; do not document them as currently available until they are implemented in `src`.

## tools/ build pipeline (`tools/gulpfile.js`)

- `build:html` first runs `tsc --noEmit`, then gulp runs `vite build`, inlines all `/assets/*.css` and `/assets/*.js` into one `dist/index.html`, inlines `public/icon.png` as base64, and replaces `__APP_VERSION__` with `tools/package.json` version → `tools/dist/tools.html`
- `scripts/copy-tools.ts` copies it to root `dist/tools.html` (or `dist/tools-<version>.html` with `--release`) and injects the Tools icon from `tools/public/icon.png`
- `scripts/minify-html.ts` minifies copied Tools HTML; it supports `tools-v*.html` globs

## Docs site (`docs/`)

VitePress 2 (alpha) Chinese documentation site, published at <https://docs.moe520.cc.cd/>.

| Path | Role |
|------|------|
| `docs/src/` | Markdown content: `index.md`, `guide/`, `config/`, `about.md` |
| `docs/src/public/` | Static assets copied as-is |
| `docs/.vitepress/config.mts` | `srcDir: ./src`, `outDir: ./.vitepress/dist`, `cleanUrls`, zh-cn nav/sidebar, pagefind search |
| `docs/.vitepress/theme/` | Extends the default theme; Catppuccin + local styles |

- Docs dependencies live in the **root** `package.json`.
- `build:docs` is separate from `bun run build`; search indexing uses pagefind.
- **Termux/Android limitation**: pagefind has no `android-arm64` binary, so `bun run build:docs` fails at the pagefind step on this machine. Use Linux/macOS/Windows or CI.
- Many docs pages still describe v1 APIs/features. Update them as v2 features are migrated.

## CI workflows (`.github/` and `.forgejo/`)

Both dirs contain `release.yml` + `static.yml`; shared build steps should stay in sync, but deploy/publish steps are platform-specific.

- Both use `actions/checkout@v7`.
- Both use `oven-sh/setup-bun@v2` (`bun-version: 1.4.5`) followed by `bun install --frozen-lockfile`.
- Both run `bun run test` before building and append `validation.txt` / build info to the step summary.
- `release.yml` triggers on `push tags: ['v*']` or `workflow_dispatch`.
- `static.yml` currently targets the `v1` branch and legacy Pages layout; retarget it to `v2preview` / `dist/server` when v2 deployment is ready.
- After pushing a branch or tag, do **not** poll CI or verify that the Release/Pages deployment succeeded unless the user explicitly asks; treat the push as the handoff point.
