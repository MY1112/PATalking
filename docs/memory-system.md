# Memory System

Memory 是独立于 Agent Runtime 的上下文存取模块。它不决定 Agent 目标，只根据 Agent 声明的策略提供可控的记忆能力。

## 层次

- Run context：单次运行临时上下文，默认运行结束销毁。
- Session memory：用户与某 Agent 的短期会话上下文。
- Long-term memory：用户明确允许保存的事实、偏好或文档索引。

## 接口语义

```text
MemoryStore.append(scope, item, policy)
MemoryStore.search(scope, query, filter, limit)
MemoryStore.delete(scope, selector)
MemoryStore.clear(scope)
```

所有操作都带 scope、agentId、userId 和 retention policy。默认 Agent 之间隔离；跨 Agent 共享必须通过显式共享范围和授权。

## 检索和写入

MemoryPolicy 控制是否读、是否写、最大条数、敏感信息策略、保留时间和人工确认。Runtime 将检索结果作为带来源的上下文片段注入，而不是拼接不可追踪的字符串。

## 隐私

提供查看、删除和导出能力；敏感字段默认不写入长期记忆；日志不得复制完整记忆内容。向量数据库只是未来可替换实现，不能成为核心接口的一部分。
