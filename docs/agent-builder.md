# Agent Builder

Agent Builder 是一个特殊的系统 Agent：它的输出是候选 AgentDefinition，而不是最终业务文本。它仍通过统一 Runtime、Provider、Tool 和 Memory 执行。

## 生成流程

1. 用户描述目标、输入、输出和约束。
2. Builder 生成候选 Definition、解释和待确认问题。
3. 平台执行格式、引用、Schema、权限和安全校验。
4. UI 展示可视化预览、风险提示和样例运行。
5. 用户确认后保存为草稿或发布版本。

## 重要限制

Builder 不得直接写入生产 Definition，不得自行授予高风险 Tool 权限，不得把自然语言中的秘密写入配置。生成结果必须是受限结构化输出，并保留来源描述和用户修改记录。

## Builder 的最小输出

`definitionDraft`、`assumptions[]`、`questions[]`、`validationWarnings[]`、`exampleInputs[]`。当需求不完整时，优先产生可编辑草稿，而不是猜测不可逆的权限或数据保留策略。

## 版本和反馈

每次用户确认生成新版本；用户修改 Definition 后可选择反馈给 Builder，但反馈属于可选的产品数据，不能默认写入长期 Memory。
