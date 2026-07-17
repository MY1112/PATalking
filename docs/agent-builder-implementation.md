# Agent Builder Implementation

## 当前实现

实现位于 `packages/builder`，由四个边界组成：

- `LlmAgentDefinitionGenerator`：接收自然语言描述，通过抽象 `LlmProvider` 请求结构化 Definition，不生成代码。
- `AgentDefinitionValidator`：校验 Definition 基础字段、Input/Output Schema、required 字段声明，并拒绝 `code` 字段。
- `previewAgentDefinition`：将 Definition 转为名称、描述、Prompt、输入字段、输出字段和 JSON 预览。
- `AgentDefinitionStore`：提供确认后的保存、读取和列表接口；当前有内存实现和 JSON 文件实现。

## 生成与确认流程

```text
自然语言描述
      ↓
LlmAgentDefinitionGenerator
      ↓
AgentDefinitionDraft
      ↓
AgentDefinitionValidator
      ↓
AgentDefinitionPreview
      ↓ 用户修改/确认
AgentDefinitionStore.save
```

Provider 返回的内容必须是结构化 JSON。Builder 不执行返回内容，不使用 `eval`，不写入 TypeScript 文件，也不接受任意脚本节点。

## 当前测试覆盖

- 翻译 Agent Definition
- 英文课程评价 Agent Definition
- 文本总结 Agent Definition
- 非法 Definition
- required 字段未在 properties 声明
- Provider 返回可执行代码字段
- Preview 和确认后保存
- JSON 文件持久化

## 当前边界

本阶段提供 Builder 核心服务和持久化能力，尚未把 Builder 表单接入 Electron Renderer，也尚未接入真实 LLM Provider。真实 Provider 接入后，仍必须通过同一结构化输出和 Validator 边界。
