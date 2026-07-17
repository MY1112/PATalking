# Product UI Design

## 目标

Product UI 是桌面 Agent 平台的用户入口。它负责展示 Agent、收集动态输入、触发运行、展示结果，以及驱动 Agent Builder 的生成/预览/确认流程。UI 不包含翻译、课程评价或其他 Agent-specific 业务函数。

## 页面结构

```text
App Shell
├─ Header: PATalking / 当前状态
└─ Main Layout
   ├─ Agent Sidebar
   │  ├─ 我的 Agents
   │  ├─ Agent 列表项
   │  ├─ 刷新
   │  └─ 创建 Agent
   └─ Agent Workspace
      ├─ Agent Header
      ├─ Dynamic Input Form
      ├─ Run Controls
      └─ Result Panel
```

## 状态模型

应用层维护：`agents`、`selectedAgentId`、`inputValues`、`executionState`、`result`、`builderState` 和 `error`。React 组件只通过应用层命令读取/更新这些状态，不直接创建 Provider、Runtime 或 Store。

## 动态表单

表单由 AgentDefinition 的 InputSchema 生成：object properties 映射字段，string/number/boolean/array 映射基础控件，required 控制校验，description 显示辅助文本。未知 Schema 类型显示不可用提示，不根据 Agent id 推断控件。

## 执行流程

```text
用户填写输入 → ApplicationFacade.runSelectedAgent
             → AgentRuntime.run(definition, input)
             → AgentResponse
             → ResultPanel
```

运行状态：`idle`、`running`、`success`、`error`。运行期间禁用执行按钮，允许清空输入；成功结果提供复制文本/JSON 的操作。

## Builder 流程

用户点击“创建 Agent”后进入 Builder 面板：自然语言输入 → `AgentBuilderService.generate` → Definition Validator → Preview → 用户编辑 → 确认保存。取消不会写入 Store；确认后通过 Store 保存、刷新列表并自动选中新 Agent。

## 持久化

当前桌面 Renderer 使用本地存储适配器保存 Definition JSON，应用启动时加载并合并内置 Agent。核心 Runtime/Builder 不依赖 localStorage；存储通过应用层 Facade 注入。保存失败显示 Error 状态，不丢失当前编辑草稿。

## 内置 Agent

内置翻译和课程评价 Agent 都是普通 AgentDefinition，通过同一个 AgentRuntime 执行。UI 只读取它们的 Schema 和 metadata，不能包含 Agent 类型分支。

## 空、错误和加载状态

- Agent 列表为空：显示创建 Agent 引导。
- 未选择 Agent：显示选择提示。
- Builder 加载：显示生成中状态并禁用确认。
- Runtime 运行：显示执行中状态。
- Runtime/Builder/Store 失败：显示可读错误和重试/返回操作。
