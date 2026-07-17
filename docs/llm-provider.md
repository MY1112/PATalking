# LLM Provider Abstraction

## 目标

让 Runtime 只依赖统一的模型调用契约，Provider SDK、鉴权、请求格式、流式协议和错误细节均封装在适配器内。

## 核心接口语义

```text
ProviderRegistry.resolve(providerRef, modelRef) -> ModelClient
ModelClient.describeCapabilities() -> ModelCapabilities
ModelClient.generate(request, context) -> GenerateResponse | Stream<GenerateEvent>
ModelClient.countTokens(input) -> TokenEstimate
```

`GenerateRequest` 至少包含消息、系统指令、结构化输出 Schema、工具声明、采样参数、取消信号和预算。`GenerateResponse` 包含文本/结构化内容、使用量、finish reason、provider request id 和安全的原始事件摘要。

## 能力协商

Provider 必须声明是否支持结构化输出、工具调用、流式响应、视觉输入、取消、token 估算和 reasoning。Runtime 根据 AgentDefinition 和能力声明决定是否执行；不支持的能力返回明确错误，不静默降级。

## 责任分界

- Registry：注册、查找、健康状态和配置引用。
- Adapter：SDK 映射、鉴权、重试、限流、流解析和错误归一化。
- Runtime：提示词上下文、预算、步骤顺序和结果校验。
- Desktop：Provider 设置界面和凭据入口，不参与请求拼装。

## 安全和可靠性

凭据放在 OS 安全存储或独立 SecretStore；Definition 只能引用 secretRef。重试只针对明确的瞬时错误，并受次数、时间和幂等性约束。所有请求都支持取消和超时。
