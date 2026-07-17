# Dynamic UI System

Dynamic UI 根据 AgentDefinition 的输入输出 Schema 和 UI hints 生成界面。UI 是 Schema 的消费者，不是 Agent 业务逻辑的实现者。

## 输入 UI

受限 Schema 映射到文本框、数字框、开关、选择器、数组编辑器、文件选择器和多字段表单。每个控件显示 label、description、required、default、validation error 和敏感性提示。

## 输出 UI

结构化输出根据 Schema 映射到字段视图、表格、列表和 Markdown/纯文本视图。输出必须同时保留原始结构化结果，便于复制、导出和后续 Workflow 使用。

## UI Schema 层

UI Schema 是可选的表现层提示，如布局、顺序、控件偏好和折叠状态；它不能改变输入输出的语义校验。未知 hint 必须被安全忽略。

## 运行事件

Desktop 订阅统一 RunEvent：queued、started、step-started、model-delta、tool-requested、approval-required、step-completed、completed、failed、cancelled。UI 只根据事件更新状态，不直接观察 Runtime 内部对象。

## 桌面边界

Desktop 负责渲染、用户确认、文件选择、通知和设置；Application Facade 负责命令/事件 DTO；Runtime 负责校验和执行。桌面重启后可以通过 runId 查询历史状态，不依赖内存中的 UI 状态。
