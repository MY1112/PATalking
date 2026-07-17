# Phase 2 Agent Runtime Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:test-driven-development for each behavior before implementation.

**Goal:** 实现最小但完整的 AgentDefinition、Input/Output Schema、抽象 LLM Provider、Mock Provider 和通用 AgentRuntime。

**Architecture:** Domain 定义可序列化 AgentDefinition 和受限 JSON Schema 校验；Provider 包提供稳定的 `LlmProvider` 接口和注册表；Runtime 只负责 Definition 校验、输入输出校验、Provider 解析和响应封装。Runtime 不包含翻译、课程评价等业务分支。

**Tech Stack:** TypeScript, Vitest, npm workspace。

---

### Task 1: Domain contract tests

**Files:**

- Create: `packages/domain/src/index.test.ts`

- [ ] 验证合法 InputSchema/OutputSchema 和非法必填字段。
- [ ] 验证 Definition 缺少必需字段时失败。

### Task 2: Provider contract tests

**Files:**

- Create: `packages/providers/src/index.test.ts`

- [ ] 验证 Mock Provider 返回配置响应。
- [ ] 验证 ProviderRegistry 可以按 providerRef/modelRef 解析 Provider。

### Task 3: Runtime behavior tests

**Files:**

- Create: `packages/runtime/src/index.test.ts`

- [ ] 验证 Runtime 将 Definition instructions、输入和 outputSchema 传给 Provider。
- [ ] 验证输入非法时不调用 Provider。
- [ ] 验证 Provider 输出非法时 Runtime 失败。
- [ ] 验证 translation Definition 与 course-review Definition 使用同一 Runtime 得到不同结构化结果。

### Task 4: Minimal implementation

**Files:**

- Create: `packages/domain/src/index.ts`
- Create: `packages/providers/src/index.ts`
- Create: `packages/runtime/src/index.ts`
- Create: `packages/domain/package.json`
- Create: `packages/providers/package.json`
- Create: `packages/runtime/package.json`
- Modify: `tsconfig.json`

- [ ] 实现受限 JSON Schema 校验和 Definition 校验。
- [ ] 实现 Provider 接口、Registry 和通用 Mock Provider。
- [ ] 实现 AgentRuntime、AgentResponse 和稳定错误码。

### Task 5: Verification and docs

- [ ] 运行 `npm.cmd run typecheck`、`npm.cmd run lint`、`npm.cmd run format:check`、`npm.cmd test`、`npm.cmd run build`。
- [ ] 更新 `docs/agent-definition.md`、`docs/llm-provider.md`、`docs/architecture.md` 和 `docs/roadmap.md`。
- [ ] 创建 ADR 记录 Phase 2 的最小执行语义和 Mock Provider 边界。
