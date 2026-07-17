# PATalking Agent Platform

## 项目目标

PATalking 是一个桌面 Personal AI Agent Platform。用户可以使用内置 Agent，也可以通过自然语言创建、编辑和运行自定义 Agent。中英互译是第一个内置 Agent，不应成为 Runtime 的特殊分支。

平台必须把 Agent 表达为可持久化、可校验、可版本化的数据结构，并由统一 Agent Runtime 执行。输入、输出、LLM、Tools、Memory 和 Workflow 都通过显式配置与稳定接口组合。

## 核心架构原则

1. Agent 是数据，不是 `agentType` 分支中的硬编码业务逻辑。
2. 所有 Agent 通过统一 Runtime 执行。
3. 输入和输出均由 Schema 描述，UI 根据 Schema 动态生成。
4. LLM 通过统一 Provider 抽象层接入；Provider 细节不能泄漏到领域层。
5. Tool、Memory、Workflow 是独立模块，通过能力接口组合。
6. Agent Builder 也必须作为 Agent 运行，不能成为 Runtime 外的特例。
7. 核心模块依赖接口，不依赖具体桌面框架、Provider 或存储实现。
8. 每个阶段都必须能独立运行、测试和验收。
9. 采用 YAGNI：只实现当前阶段所需的最小可演进抽象。
10. 重要架构决策必须记录在 `docs/decisions/`。

## 模块职责

- `domain`：AgentDefinition、Schema、Run、事件和错误等纯领域模型。
- `runtime`：解析并校验 Definition，编排输入、Workflow、LLM、Tool、Memory，产出统一 RunResult。
- `providers`：LLM Provider、模型能力声明、请求映射、重试与取消适配。
- `tools`：工具注册、Schema、权限、调用、超时和审计。
- `memory`：短期上下文、长期记忆和检索策略；不拥有 Agent 业务规则。
- `workflow`：步骤、条件、循环、人工确认和恢复；不直接绑定 UI。
- `builder`：把自然语言需求转换为候选 AgentDefinition，并支持校验、预览和发布。
- `ui-schema`：把输入/输出 Schema 转为 UI 描述和渲染约束。
- `desktop`：窗口、用户会话、设置、文件选择、通知和 Runtime 生命周期适配。
- `storage`：Definition、版本、运行记录和配置的持久化接口及实现。

## 开发流程

1. 修改前先阅读相关架构文档和现有接口。
2. 先写或更新设计/决策文档，再修改接口。
3. 以一个可验收的垂直切片推进：模型 → Runtime → Provider/Tool → UI。
4. 先写失败测试，再写最小实现；每个模块保持独立测试。
5. 运行格式检查、类型检查、单元测试和必要的集成测试。
6. 完成后更新文档、变更记录和验收说明。

## 测试要求

- 领域模型：覆盖 Schema 校验、版本兼容和非法 Definition。
- Runtime：覆盖成功、失败、取消、超时、Tool 拒绝、Provider 错误和恢复。
- Provider：使用契约测试验证所有 Provider 的统一行为。
- Tool：覆盖参数校验、权限、超时、重试和审计事件。
- Memory：覆盖隔离、检索、删除和隐私边界。
- Workflow：覆盖顺序、条件、循环上限、人工确认和断点恢复。
- UI：覆盖 Schema 到表单/结果视图的关键映射；不以截图测试替代行为测试。
- 每个阶段必须有可重复的验收命令和最小端到端场景。

## 文档要求

架构、接口语义、数据生命周期和非显而易见的取舍必须文档化。公共接口变化要同步更新相关文档；过时内容应删除或标记为历史决策，而不是保留歧义描述。

## 架构变更规则

任何改变模块边界、公共接口、数据格式、执行语义、权限模型或 Provider/Tool/Memory/Workflow 生命周期的变更，都必须：

1. 先说明动机、替代方案和迁移影响。
2. 更新对应设计文档。
3. 新增一条 ADR，按 `NNNN-short-title.md` 命名。
4. 更新测试和 roadmap。
5. 明确兼容策略；不得静默破坏已发布 Definition。

## 禁止事项

- 禁止按 Agent 类型堆叠 `if/else` 业务执行逻辑。
- 禁止让桌面 UI 直接调用具体 LLM SDK。
- 禁止 Tool 绕过注册表、Schema 校验、权限和审计。
- 禁止 Memory 直接读取任意用户数据或跨 Agent 共享私有上下文。
- 禁止把 Provider、Tool 或桌面对象写入持久化 Definition。
- 禁止在未记录决策的情况下修改公共接口。
- 禁止当前阶段创建业务代码；当前阶段只维护架构文档。
- 禁止为了未来假设提前引入分布式调度、插件市场或复杂多租户系统。
