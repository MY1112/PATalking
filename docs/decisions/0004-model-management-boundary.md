# ADR 0004: Separate model profiles from provider adapters

## 状态

已接受

## 背景

现有 Runtime 直接依赖 ProviderRegistry，且 AgentDefinition 使用 `providerRef/modelRef` 同时表达模型选择和 Provider 查找。这样会让 Runtime 了解具体注册方式，也无法自然支持用户配置多个模型、默认模型和 Agent 级绑定。

## 决策

引入 ModelProfile、ModelResolver 和 ProviderRegistry 三个明确边界：

- ModelProfile 只保存模型连接配置和 Secret 引用；
- ModelResolver 根据 Agent 绑定或默认配置解析 Profile；
- ProviderRegistry 根据 `providerType` 返回 LLM Provider 适配器；
- AgentRuntime 只依赖 ModelResolver；
- 旧 `providerRef/modelRef` 保留为读取兼容路径，不再作为新 UI 的主存储格式。

## 取舍

Provider 类型注册与 Profile 存储分离会增加一个 Resolver 层，但可避免每个 Profile 重复创建 Provider，也使 OpenAI Compatible、Ollama 和未来 llama.cpp 能共享统一 Runtime 契约。

API Key 不写入 Profile，使用 SecretStore 引用。桌面 SecretStore 由主进程负责，避免 Renderer 和 localStorage 暴露凭据。

## 兼容与迁移

现有 Definition 仍可使用 `providerRef/modelRef`，Resolver 会通过兼容 Profile 或注册表路径解析。新 Definition 应优先写入 `profileRef`。在明确的迁移版本发布前，不删除旧字段。
