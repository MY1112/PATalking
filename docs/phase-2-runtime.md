# Phase 2 Runtime Contract

Phase 2 实现了最小但完整的执行链：

```text
AgentDefinition
      ↓
AgentRuntime
      ↓
LlmProvider / ProviderRegistry
      ↓
AgentResponse
```

## 已实现模块

- `packages/domain`：`AgentDefinition`、`InputSchema`、`OutputSchema`、受限 Schema 校验和 Definition 校验。
- `packages/providers`：`LlmProvider`、`ProviderRegistry`、`MockLlmProvider`。
- `packages/runtime`：输入校验、Provider 解析、Provider 调用、输出校验和 `AgentResponse`。

## Runtime 约束

Runtime 接收 `AgentDefinition` 和用户输入，不读取 Agent 类型，也不包含翻译、课程评价等业务函数。Agent-specific 行为来自 Definition 的 instructions、InputSchema、OutputSchema 和 modelPolicy。

运行顺序：

1. 校验输入是否符合 InputSchema。
2. 按 `providerRef + modelRef` 从 ProviderRegistry 解析 Provider。
3. 将 Definition instructions、输入和 OutputSchema 传给 Provider。
4. 校验 Provider 输出是否符合 OutputSchema。
5. 返回包含 `agentId`、Definition 版本和结构化 output 的 AgentResponse。

## 暂不实现

Memory、Workflow Engine、Plugin、OCR、复杂 Tool Calling、流式输出、持久化 RunRecord 和真实 LLM SDK 均不属于本阶段。
