# Overall Architecture

## 总体分层

```text
Desktop Shell / UI
        │  typed commands, events, UI schema
Application Facade
        │
Agent Runtime ── Workflow Engine ── Tool Registry/Executor
        │             │                    │
        ├─────────────┴──────────── Memory ─┘
        │
LLM Provider Registry ── Provider Adapters
        │
Storage / OS / Network adapters
```

核心依赖方向是由上至下的接口调用；具体实现通过依赖注入进入 Runtime。Domain 不依赖 UI、SDK 或数据库。

## 推荐目录结构

```text
PATalking/
├─ AGENTS.md
├─ docs/
│  ├─ vision.md
│  ├─ architecture.md
│  ├─ agent-definition.md
│  ├─ llm-provider.md
│  ├─ tool-system.md
│  ├─ memory-system.md
│  ├─ workflow-system.md
│  ├─ agent-builder.md
│  ├─ dynamic-ui.md
│  ├─ roadmap.md
│  └─ decisions/
├─ apps/
│  └─ desktop/              # 桌面壳、窗口和 UI
├─ packages/
│  ├─ domain/               # 纯模型与 Schema
│  ├─ runtime/              # 统一执行器
│  ├─ workflow/             # 工作流编排
│  ├─ providers/            # Provider 接口与适配器
│  ├─ tools/                # Tool 注册和执行
│  ├─ memory/               # Memory 接口与实现
│  ├─ builder/              # Agent Builder
│  ├─ ui-schema/            # 动态 UI 描述
│  └─ storage/              # 持久化接口与实现
├─ tests/
│  ├─ contract/
│  ├─ integration/
│  └─ fixtures/
└─ plugins/                 # 未来插件开发与示例
```

## 运行数据流

1. Desktop 通过 Application Facade 提交 `RunRequest`。
2. Runtime 加载指定版本的 AgentDefinition，校验输入和能力引用。
3. Workflow Engine 按定义创建执行上下文。
4. 每个 LLM 或 Tool 节点通过对应注册表取得能力实现。
5. Memory 在策略允许的边界内读取或写入上下文。
6. Runtime 发布结构化事件，并返回 Schema 校验过的 `RunResult`。
7. Desktop 只消费事件和 UI 描述，不理解 Agent 内部业务规则。

## 关键边界

Runtime 是平台的执行真相；Application Facade 是桌面与 Runtime 的稳定边界；Definition 是配置边界；Provider、Tool、Memory 和 Storage 是可替换基础设施边界。

## 错误模型

错误必须带有稳定的 `code`、用户可读 `message`、可选 `retryable`、`runId` 和安全的诊断信息。内部 SDK 错误在 Provider/Tool 边界转换，不能泄漏到 UI。取消、超时、权限拒绝和 Schema 错误应可区分。

## 生命周期

桌面启动 Runtime，完成能力注册和健康检查；每次运行创建隔离上下文；运行结束后释放临时资源。Runtime 崩溃不应损坏 Definition，持久化采用写入新版本或原子事务。
