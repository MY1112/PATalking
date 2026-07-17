# Architecture Decision Records

本目录记录影响模块边界、公共接口、数据格式、权限或执行语义的架构决策。

## 命名

使用递增编号和短标题，例如 `0001-local-runtime-boundary.md`。编号只分配一次，不复用。

## 模板

```markdown
# ADR-NNNN: 标题

状态：Proposed | Accepted | Superseded | Rejected
日期：YYYY-MM-DD

## 背景

## 决策

## 备选方案

## 影响

## 迁移与验证
```

## 当前基线决策

本阶段已形成的基线决策记录在主架构文档中：桌面与 Runtime 分离、Definition 数据驱动、统一 Provider/Tool/Memory/Workflow 接口、受限 JSON Schema、显式权限、版本化 Definition 和 YAGNI。实现阶段开始前应将这些决策分别落为正式 ADR。
