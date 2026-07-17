# ADR-0001: AgentDefinition 承载 Agent-specific 执行语义

状态：Accepted
日期：2026-07-16

## 背景

原始 Definition 只有 Workflow 引用和模型策略，没有任务指令、节点配置或输入映射。这样不同 Agent 的行为仍可能被迫写入 Runtime 或 Workflow 代码，违反数据驱动原则。

## 决策

AgentDefinition 必须承载 Agent-specific 的结构化执行语义，包括：

- `instructions`：系统指令、任务模板和结构化输出要求。
- `workflowConfig`：所引用 WorkflowTemplate 的节点参数。
- `inputMappings`：输入字段到步骤输入的显式映射。
- `outputMapping`：步骤结果到最终输出 Schema 的显式映射。

WorkflowTemplate 只提供有限、通用、版本化的控制流和节点类型，不包含某个具体 Agent 的业务分支。

## 备选方案

- 为每个 Agent 编写 Runtime 分支：实现快，但直接造成硬编码，拒绝。
- 允许 Definition 携带任意脚本：表达力强，但破坏安全、可移植性和测试边界，拒绝。
- 使用有限 WorkflowTemplate 加 Definition 参数：表达力足够，适合个人维护，采用。

## 影响

Definition 和 Workflow 文档需要明确模板参数、变量作用域和映射校验。Runtime 需要实现通用解释器，而不是 Agent 类型判断。首阶段只支持少量节点和模板。

## 迁移与验证

现有示例需要补充 `instructions`、`workflowConfig`、输入映射和输出映射。实现阶段必须至少用 translation 与 summary 两个 Definition fixture 验证：不修改 Runtime 业务代码即可执行不同任务。
