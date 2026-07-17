# Architecture Review

审查范围：`AGENTS.md`、`docs/vision.md`、`docs/architecture.md`、`docs/agent-definition.md`、`docs/llm-provider.md`、`docs/tool-system.md`、`docs/memory-system.md`、`docs/workflow-system.md`、`docs/agent-builder.md`、`docs/dynamic-ui.md`、`docs/roadmap.md`。

审查结论：当前设计方向正确，但还不能直接证明“新增 Agent 无需新增业务代码”。最大缺口是 AgentDefinition 没有包含足够的可执行语义；其次是模块接口、依赖方向和 Phase 1 边界还不够精确。建议在写业务代码前修正这些问题。

## 总体评级

| 检查项                 | 结论           | 说明                                                                 |
| ---------------------- | -------------- | -------------------------------------------------------------------- |
| 数据驱动 Agent         | 部分通过       | Definition 可序列化，但缺少 instructions、节点配置和输入映射。       |
| Runtime 执行不同 Agent | 部分通过       | 有统一 Runtime/Workflow 方向，但当前字段不足以区分翻译、总结等任务。 |
| 自然语言创建 Agent     | 设计上通过     | Builder 流程成立，但依赖完整 Definition Contract 和校验/预览闭环。   |
| Dynamic UI             | 基本通过       | Schema 映射清晰，但文件、敏感字段和 UI hint 还需标准化。             |
| Provider 可替换        | 通过，需修正   | 抽象边界正确；`countTokens` 与能力协商存在接口不一致。               |
| Tool 可扩展            | 通过           | 注册、Schema、权限和审计边界清楚。                                   |
| Memory 解耦            | 通过           | Memory 不拥有业务规则，策略由 Definition 声明。                      |
| Workflow 解耦          | 基本通过       | Engine 独立，但 Workflow Definition/模板的持久化形态尚未定义。       |
| Desktop 解耦           | 通过           | Application Facade 和事件 DTO 方向正确。                             |
| 循环依赖               | 未发现显式循环 | 当前图较抽象，需要补充依赖规则和禁止反向依赖。                       |
| 过度设计               | 中等风险       | checkpoint、长期记忆、插件隔离、复杂图编排均超出 Phase 1。           |
| 长期扩展性             | 良好但未闭合   | 主要扩展点存在，Definition 执行语义需补齐。                          |
| 个人长期维护           | 可行           | 前提是收窄首阶段并控制接口数量。                                     |

## 关键问题

### [P0] Definition 缺少可执行语义

当前 Definition 只有 `workflowId`、`entrypoint` 和 `modelPolicy`，没有系统指令、任务模板、节点参数、变量绑定或步骤图。`workflow.single-model` 因而必须在代码中知道翻译逻辑，或所有 Agent 只能执行同一种空泛流程。这与“新增 Agent 不新增业务代码”冲突。

修正：增加结构化 `instructions`、`workflowConfig` 和显式 `inputMappings`。Workflow 模板只定义通用控制流；AgentDefinition 提供任务指令、输入输出绑定和节点参数。详见 [agent-definition.md](agent-definition.md) 和 [workflow-system.md](workflow-system.md)。

### [P1] Workflow 的复用边界不完整

文档定义了节点类型和执行限制，但没有定义 WorkflowDefinition 如何存储、版本化和被 Agent 引用。若 Workflow 直接写成代码，扩展会回到硬编码；若完全允许任意脚本，又会破坏安全和可测试性。

修正：首阶段采用“有限节点类型 + 版本化 WorkflowTemplate + Definition 参数化”的模型，不支持任意脚本节点。

### [P1] Provider 能力契约不一致

`ModelClient.countTokens` 是必选方法，但能力列表又允许 Provider 不支持 token 估算。接口应将 token estimation 设为可选能力，Runtime 使用独立 `TokenEstimator` 或明确的保守预算策略。

修正：将 token 估算从必需的 ModelClient 主接口中移出，作为可选能力适配器。

### [P1] Dynamic UI 的 Schema 与控件映射不完整

当前 Schema 子集没有 `format` 或受控 UI hint，却要求支持文件选择器、敏感性提示和多种布局。若直接根据字段名推断控件，会产生业务硬编码。

修正：Schema 保持语义，`ui` 作为独立、可选、受限的表现层配置；文件字段使用明确的 `format: file` 和文件权限声明，未知 hint 安全忽略。

### [P2] Application Facade 未成为明确的公共边界

架构图中有 Application Facade，但目录结构中没有对应模块，也没有定义 Command/Event DTO 的版本策略。桌面与 Runtime 长期演进时可能互相引用内部模型。

修正：将 Facade 作为独立边界模块，桌面只依赖稳定 DTO、查询和命令，不直接依赖 Runtime 内部类。

### [P2] 首阶段范围偏大

Phase 1 之外的 checkpoint、长期记忆、插件进程隔离和复杂 Workflow 已影响核心模型。它们可以保留为边界，但不应进入第一版实现契约。

修正：Phase 1 只实现单次运行、有限 Workflow、Fake Provider/一个真实 Provider 和无 Memory Agent；其余能力采用空实现或明确的 capability-not-supported 错误。

## 依赖审查

推荐依赖方向：

```text
desktop -> application-facade -> runtime -> domain
                                      -> workflow-contract
                                      -> provider-contract
                                      -> tool-contract
                                      -> memory-contract
runtime adapters -> provider/tool/memory/storage contracts
ui-schema -> domain schemas
builder -> domain + application-facade capabilities
```

禁止方向：domain → runtime/UI；Provider/Tool/Memory → desktop；Tool → Workflow Engine；UI → concrete SDK；Builder → storage bypass。按此规则未发现必然循环依赖，但现有文档需要把这些规则写成实现约束。

## 数据驱动结论

修正前：部分数据驱动，不能保证不同 Agent 仅靠配置执行。

修正后目标：Agent-specific behavior 只能出现在 Definition 的指令、Schema、映射、策略和节点参数中；通用行为只能出现在 Runtime、WorkflowTemplate、Provider、Tool 和 Memory 实现中。任何新增 Agent 若要求修改 Runtime 分支，都应视为架构回归。

## 仍然存在的风险

1. LLM 可能不遵守输出 Schema，需要结构化输出约束、解析失败重试和最终校验。
2. Tool 权限和外部副作用的幂等性很难完全自动保证。
3. 本地凭据、文件访问和记忆数据的隐私模型仍需结合目标桌面系统验证。
4. Agent Builder 生成的 Definition 需要防止提示注入和不安全权限升级。
5. 多 Provider 的流式事件、工具调用和取消语义可能无法完全一致。
6. 长期维护成本取决于是否严格限制首阶段接口数量和 Workflow 节点种类。

## 建议下一步

1. 先接受本次 Definition/Workflow/Provider/Fascade 边界修正。
2. 写出一份可执行的 translation Definition 和 summary Definition fixture，但暂不写 Runtime 代码。
3. 明确首阶段技术栈、存储方式和第一个真实 Provider。
4. 为 `domain`、`runtime`、`application-facade` 建立最小契约测试计划。
5. 只有契约稳定后，才开始 Phase 1 的垂直切片实现。
