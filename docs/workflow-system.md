# Workflow System

Workflow 描述 Agent 的执行步骤和控制流，Runtime 负责生命周期和事件，Workflow Engine 负责解释步骤。

## 初期节点

- `input`：读取已校验输入。
- `prompt`：渲染模板和上下文。
- `llm`：调用 ModelClient。
- `tool`：调用已授权 Tool。
- `transform`：执行受限、可测试的数据映射。
- `condition`：基于结构化结果分支。
- `approval`：暂停等待用户确认。
- `output`：校验并生成最终结果。

## 执行模型

Workflow 使用有向步骤图，但初期限制为无递归、有限循环、有最大步骤数、token 预算、时间预算和并发上限。每个节点产生事件和结构化输出，后续节点只能读取声明的输入映射。

## 恢复和取消

每个可恢复节点保存 checkpoint；重启后从最近安全边界恢复。取消传播到 Provider 和 Tool；不可取消的外部副作用必须在 ToolDescriptor 中声明。

## 与 AgentDefinition 的关系

Definition 引用 Workflow 版本并提供变量、策略和能力配置；Workflow 不知道具体 Agent 类型。简单 Agent 使用单节点模板，复杂 Agent 使用多节点图，但走同一 Runtime。
