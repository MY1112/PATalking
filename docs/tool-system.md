# Tool System

Tool 是 Runtime 可调用的、具有明确输入输出 Schema 和权限声明的能力单元。LLM 只能请求已声明且已授权的 Tool。

## ToolDescriptor

```text
id, version, name, description
inputSchema, outputSchema
capabilities[]
executionPolicy { timeoutMs, retryPolicy, confirmation }
```

Tool 实现通过 `ToolExecutor.execute(call, context)` 调用。`context` 提供 runId、agentId、用户授权、取消信号和受限日志器，不提供任意桌面对象。

## 调用流程

注册 → Definition 引用 → 运行前权限检查 → 参数 Schema 校验 → 用户确认（如需要）→ 执行 → 输出校验 → 审计事件。

## 初期 Tool 类型

优先支持纯函数文本转换、受限文件读取和剪贴板读写。网络、命令执行和批量文件写入属于高风险能力，必须显式授权、隔离和审计，首阶段不默认启用。

## 设计规则

Tool 不直接决定 Workflow；Tool 失败必须可分类；副作用 Tool 应尽量幂等；结果不得包含未脱敏的秘密。插件 Tool 与内置 Tool 使用同一注册和安全流程。
