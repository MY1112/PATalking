# ADR-0002: Phase 2 最小 Agent Runtime 契约

状态：Accepted
日期：2026-07-17

## 背景

Phase 1 只有桌面基础设施。Phase 2 需要验证 Definition 数据驱动原则，同时避免提前实现 Workflow、Memory、Tool 和真实 Provider。

## 决策

采用最小同步语义的统一 Runtime：

- Runtime 接收 `AgentDefinition` 和 JSON 输入。
- Definition 的 InputSchema 和 OutputSchema 使用受限 JSON Schema 子集。
- Provider 通过 `ProviderRegistry` 按 providerRef/modelRef 解析。
- Provider 接收 instructions、输入和 OutputSchema，返回结构化输出。
- Runtime 在 Provider 调用前后分别校验输入和输出。
- Provider、Runtime 和 Definition 通过稳定错误码区分验证失败、Provider 缺失和 Provider 执行失败。
- Mock Provider 只按测试配置返回响应，不包含业务类型分支。

## 备选方案

- 在 Runtime 中按 Agent 类型调用翻译/评价函数：违反数据驱动原则，拒绝。
- 让测试直接调用业务函数：无法证明 Runtime 和 Provider 边界，拒绝。
- 首阶段接入真实 LLM：引入网络、凭据和非确定性，不利于最小验收，暂缓。

## 影响

当前 Runtime 尚不支持 Workflow、多轮上下文、流式响应、Tool Calling、Memory 和持久化运行记录。后续扩展必须保持现有 `AgentRuntime.run` 的 Definition/输入边界，并通过新的能力接口接入。

## 验证

翻译 Agent 和课程评价 Agent 使用不同 Definition，通过同一个 AgentRuntime 和同一个 Mock Provider Registry 执行；Runtime 没有业务类型分支。
