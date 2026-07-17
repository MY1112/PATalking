# Phase 1 Infrastructure Implementation Plan

**Goal:** 建立可启动、可构建、可测试的 Electron + React + TypeScript 项目基础设施，不实现 Agent 业务能力。

**Architecture:** Electron 主进程负责窗口生命周期，Preload 暴露最小安全桥接，React Renderer 负责界面入口。项目以 npm workspace 组织，`packages/*` 先建立模块边界和占位说明，Runtime、Provider、Tool、Memory、Workflow、Builder 均不实现。

**Tech Stack:** Electron, React, TypeScript, Vite, electron-vite, Vitest, ESLint, Prettier, npm workspaces。

---

### Task 1: 项目清单和 TypeScript 基线

**Files:**

- Create: `package.json`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `.gitignore`

- [ ] 配置 npm workspace、脚本、运行时依赖和开发依赖。
- [ ] 配置 Renderer 与 Node/Electron 的 TypeScript 基线。

### Task 2: Electron/Vite 配置

**Files:**

- Create: `electron.vite.config.ts`
- Create: `apps/desktop/src/main/main.ts`
- Create: `apps/desktop/src/preload/preload.ts`

- [ ] 配置 main、preload、renderer 三个构建入口。
- [ ] 主进程创建 BrowserWindow，开发环境加载 Vite，生产环境加载构建产物。
- [ ] Preload 只暴露版本信息，不暴露 Node 原始 API。

### Task 3: React Renderer

**Files:**

- Create: `apps/desktop/index.html`
- Create: `apps/desktop/src/renderer/main.tsx`
- Create: `apps/desktop/src/renderer/App.tsx`
- Create: `apps/desktop/src/renderer/styles.css`
- Create: `apps/desktop/src/shared/app-info.ts`

- [ ] 创建可见的最小启动页。
- [ ] 保持 UI 仅展示平台占位信息，不创建 Agent Runtime 逻辑。

### Task 4: 质量工具和测试

**Files:**

- Create: `eslint.config.mjs`
- Create: `.prettierrc.json`
- Create: `.prettierignore`
- Create: `vitest.config.ts`
- Create: `apps/desktop/src/shared/app-info.test.ts`

- [ ] 配置 ESLint、Prettier 和 Vitest。
- [ ] 用一个纯基础设施测试验证测试框架和 TypeScript 测试入口可运行。

### Task 5: packages 边界

**Files:**

- Create: `packages/domain/README.md`
- Create: `packages/runtime/README.md`
- Create: `packages/providers/README.md`
- Create: `packages/tools/README.md`
- Create: `packages/memory/README.md`
- Create: `packages/workflow/README.md`
- Create: `packages/builder/README.md`
- Create: `packages/ui-schema/README.md`
- Create: `packages/storage/README.md`
- Create: `packages/application-facade/README.md`

- [ ] 创建架构文档中定义的包边界。
- [ ] 所有占位包明确本阶段不实现业务能力。

### Task 6: 验证和文档

- [ ] 运行 `npm install`。
- [ ] 运行 `npm run lint`、`npm run format:check`、`npm test`、`npm run build`。
- [ ] 修复实际失败项。
- [ ] 更新 `docs/roadmap.md`，记录 Phase 1 基础设施实际完成范围和未完成范围。
