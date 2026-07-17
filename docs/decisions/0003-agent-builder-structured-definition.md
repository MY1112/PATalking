# ADR-0003: Agent Builder 只生成结构化 AgentDefinition

状态：Accepted
日期：2026-07-17

## 背景

用户需要通过自然语言创建 Agent。若 Builder 生成代码或动态执行字符串，会破坏 Agent 数据驱动原则，并引入安全和可移植性风险。

## 决策

Agent Builder 通过抽象 LLM Provider 请求结构化 AgentDefinition。生成结果必须经过 DefinitionValidator，展示为可编辑 Preview，只有用户确认后才写入 AgentDefinitionStore。

Builder 禁止：

- `eval`、`Function` 或任意动态代码执行。
- 生成或写入 TypeScript/JavaScript 业务文件。
- 自动授予未声明的 Tool 权限。
- 将自然语言中的秘密写入 Definition。
- 绕过 Validator 直接持久化。

## 影响

生成质量依赖 Provider 的结构化输出能力，必须保留校验失败和待确认问题。当前实现使用 Mock Provider 验证边界，真实 LLM 接入属于后续工作。
