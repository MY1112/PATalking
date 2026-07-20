# Model Management System

## 目标

Model Management System 负责管理可被 Agent 使用的模型连接配置。它把“用户选择哪一个模型”与“如何调用某个服务”分开，使 Runtime 不依赖 OpenAI、Ollama 或任何具体 SDK。

本阶段支持 OpenAI、OpenAI Compatible 和 Ollama；同时注册 llama.cpp 的 Provider 接口占位，但暂不实现 llama.cpp 网络协议。

## 依赖方向

```text
AgentDefinition
      ↓ modelPolicy.profileRef
AgentRuntime
      ↓ resolve(request)
ModelResolver
      ↓ profile.providerType
ProviderRegistry
      ↓
LlmProvider adapter
      ↓
具体模型服务
```

Runtime 只依赖 `ModelResolver` 接口。ProviderRegistry 只负责按稳定的 Provider 类型查找适配器；模型名称、Base URL 和 Secret 引用属于 ModelProfile。

## ModelProfile

```ts
type ModelProviderType = 'openai' | 'openai-compatible' | 'ollama' | 'llama-cpp';

interface ModelProfile {
  id: string;
  name: string;
  providerType: ModelProviderType;
  model: string;
  baseUrl?: string;
  apiKeyRef?: string;
  enabled: boolean;
  isDefault?: boolean;
}
```

Profile 是可持久化配置，不包含 API Key 原文，也不包含 Provider 实例、SDK 对象或桌面对象。`apiKeyRef` 只能引用 SecretStore 中的密钥。

每个用户配置可以有多个 Profile，最多一个默认 Profile。显式绑定优先于默认 Profile。禁用 Profile 不得被 Resolver 选中。

## ModelResolver

解析顺序如下：

1. `AgentDefinition.modelPolicy.profileRef`；
2. 旧 Definition 的 `providerRef + modelRef`（兼容迁移）；
3. ModelProfileStore 的默认 Profile；
4. 若仍无法解析，返回稳定的 `MODEL_PROFILE_NOT_FOUND` 错误。

Resolver 返回 Profile 和 Provider，但不把 Provider 细节暴露给 Agent 或 UI。解析时必须校验 Profile 已启用，并通过 Registry 获取对应 Provider。

## Provider 契约

```ts
interface LlmProvider {
  generate(request: LlmRequest, profile: ModelProfile): Promise<LlmGenerationResult>;
  testConnection(profile: ModelProfile): Promise<ConnectionTestResult>;
}
```

`generate` 接收统一请求，适配器负责协议映射、鉴权、响应解析和错误归一化。`testConnection` 用于设置页的连接测试，不得把凭据写入日志。

- OpenAI：默认使用 `https://api.openai.com/v1/chat/completions`。
- OpenAI Compatible：使用 Profile 的 `baseUrl`，默认追加 `/chat/completions`。
- Ollama：默认使用 `http://127.0.0.1:11434/api/chat`。
- llama.cpp：提供同一接口的占位适配器，当前明确返回未支持错误。

所有 HTTP 调用都使用可注入的 fetch 实现，以便单元测试不依赖外部网络。

## SecretStore

SecretStore 是独立接口：

```ts
interface SecretStore {
  setSecret(ref: string, value: string): Promise<void>;
  getSecret(ref: string): Promise<string | undefined>;
  deleteSecret(ref: string): Promise<void>;
}
```

桌面实现应在 Electron 主进程使用 `safeStorage` 和 userData 目录，并通过最小 IPC 暴露操作。Renderer 不能访问原始文件系统或 Node API。测试使用内存实现。错误信息、请求日志和序列化 Profile 都必须过滤 API Key 与 Authorization header。

## UI 边界

模型设置属于 Application Facade 的能力：列出、保存、删除 Profile、设置默认 Profile、测试连接。React 组件只提交表单和显示状态，不调用 fetch 或 Provider SDK。

## 当前范围

本阶段不实现 Tool、Memory、Workflow、Plugin，也不引入模型市场、分布式调度、自动计费或复杂多租户配置。
