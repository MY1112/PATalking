# Architecture Review Amendments

本文件是本次审查提出、应合并到相关设计文档的修订基线。由于当前 Windows 沙箱对既有 Markdown 文件的 patch refresh 操作失败，先以独立修订文档保留完整内容；恢复文件更新能力后，应将以下内容合并回原文，并删除本文件。

## AgentDefinition 修订

顶层 Definition 应新增：

```json
{
  "schemaVersion": "1.1",
  "instructions": { "system": "...", "taskTemplate": "..." },
  "runtime": { "workflowTemplateRef": "workflow.single-model@1", "entrypoint": "main" },
  "workflowConfig": {
    "inputMappings": { "main.text": "input.text" },
    "outputMapping": { "translation": "main.result" }
  }
}
```

`instructions`、`workflowConfig`、输入映射和输出映射承载 Agent-specific 语义；Runtime 不得根据 Agent id 或 kind 分支。`runtime` 只引用版本化 WorkflowTemplate，不携带执行代码。Schema 子集增加受控 `format`，UI 仍不能改变语义校验。

## Workflow 修订

Workflow 应明确为版本化 WorkflowTemplate：只定义通用节点类型、端口、控制流和参数 Schema，不包含具体 Agent 分支或任意脚本。AgentDefinition 通过 `workflowTemplateRef` 引用模板，并注入节点参数、变量和输入输出映射。首阶段不支持任意代码节点、递归和动态脚本；checkpoint/恢复延后到后续阶段。

## Provider 修订

`countTokens` 不应是所有 Provider 的强制 ModelClient 方法。token estimation 应作为可选能力适配器；不支持时 Runtime 使用保守预算或返回明确的能力不足错误。

## Dynamic UI 修订

文件选择器、敏感字段和控件偏好必须来自受控 Schema `format` 与独立 UI hints，禁止根据字段名或 Agent id 推断控件。

## Architecture 修订

补充 `application-facade` 作为独立模块，桌面只依赖稳定的 Command/Event DTO。依赖规则为：`desktop -> application-facade -> runtime -> domain/contracts`；Domain 不依赖上层；Provider、Tool、Memory 和 Storage 实现只依赖各自契约；Tool 不依赖 Workflow Engine。
