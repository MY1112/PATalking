# AgentDefinition

AgentDefinition 是描述一个 Agent 的版本化数据结构。它只包含可序列化配置，不包含函数、SDK 对象、桌面引用或秘密。

## 顶层结构

```json
{
  "schemaVersion": "1.0",
  "id": "builtin.translation",
  "version": 1,
  "kind": "task",
  "metadata": { "name": "中英互译", "description": "...", "tags": ["translation"] },
  "inputSchema": {
    "type": "object",
    "properties": { "text": { "type": "string" } },
    "required": ["text"]
  },
  "outputSchema": {
    "type": "object",
    "properties": { "translation": { "type": "string" } },
    "required": ["translation"]
  },
  "runtime": { "workflowId": "workflow.single-model", "entrypoint": "main" },
  "modelPolicy": { "providerRef": "default", "modelRef": "configured" },
  "tools": [],
  "memoryPolicy": { "mode": "none" },
  "ui": { "inputLayout": "form", "outputView": "structured" },
  "security": { "capabilities": [] }
}
```

## 设计约束

- `id + version` 唯一标识不可变版本；编辑创建新版本。
- `schemaVersion` 用于 Definition 格式迁移，不能与 Agent 业务版本混淆。
- `inputSchema` 和 `outputSchema` 使用受限 JSON Schema 子集，初期只支持 object、string、number、boolean、array、enum、description、default、required。
- `runtime` 只引用已注册 Workflow，不携带执行代码。
- `modelPolicy` 声明偏好和能力要求，不保存 API Key。
- `tools` 只声明 Tool 引用、允许操作和参数映射。
- `memoryPolicy` 声明范围、读写和保留策略。
- `security.capabilities` 是最小权限声明，运行前必须获得用户授权。

## 校验层级

导入时校验格式；保存时校验引用和 Schema；发布时校验安全策略；运行时校验实际输入、Provider 能力、Tool 权限和输出。任何失败都不应执行副作用。

## 兼容和迁移

Definition 采用显式迁移器。读取旧版本时迁移到当前内存模型，保存时写入当前格式；不自动覆盖用户原始文件。删除字段应经过至少一个弃用周期。
