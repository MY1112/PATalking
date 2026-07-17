# Product UI Implementation Plan

**Goal:** 将 Electron Renderer 升级为可选择、运行、创建、编辑和持久化 Agent 的桌面平台 UI。

**Architecture:** 新增桌面应用层 Facade，负责内置 Definition、Runtime、Builder、ProviderRegistry 和持久化适配器的组合；React 只负责展示和派发命令。动态表单和结果视图根据 Definition Schema 渲染，不新增业务类型分支。

**Tech Stack:** React, TypeScript, Electron Renderer, existing AgentRuntime, AgentBuilderService, Vitest。

---

### Task 1: Write application-layer tests

**Files:**

- Create: `apps/desktop/src/application/agent-platform-service.test.ts`

- [ ] 验证内置 Agent 加载和选择。
- [ ] 验证运行命令通过同一个 Runtime 返回结果。
- [ ] 验证 Builder 生成/确认保存后 Agent 列表更新。
- [ ] 验证 localStorage 持久化可恢复。

### Task 2: Implement desktop application facade

**Files:**

- Create: `apps/desktop/src/application/built-in-agents.ts`
- Create: `apps/desktop/src/application/local-agent-definition-store.ts`
- Create: `apps/desktop/src/application/agent-platform-service.ts`

- [ ] 组合现有 Runtime、Builder、ProviderRegistry 和 Store。
- [ ] 定义内置 translation/course-review Definition。
- [ ] 提供 Agent 列表、运行、创建、删除、编辑和刷新命令。

### Task 3: Write UI component tests

**Files:**

- Create: `apps/desktop/src/renderer/App.test.tsx`
- Modify: `vitest.config.ts`
- Modify: `package.json`

- [ ] 添加 jsdom 和 React Testing Library 配置。
- [ ] 验证动态字段、空状态、运行状态、Builder 和错误状态。

### Task 4: Implement Product UI

**Files:**

- Modify: `apps/desktop/src/renderer/App.tsx`
- Modify: `apps/desktop/src/renderer/styles.css`
- Create: `apps/desktop/src/renderer/components/*`

- [ ] 实现 Header、Sidebar、Workspace、DynamicForm、ResultPanel、BuilderPanel。
- [ ] 组件只使用应用层 Facade 和 Schema，不包含业务函数。

### Task 5: Verify and document

- [ ] 运行 typecheck、lint、format check、全部测试和 build。
- [ ] 启动 Electron 进行 UI 验收。
- [ ] 更新 `docs/product-ui.md` 和 roadmap 状态。
