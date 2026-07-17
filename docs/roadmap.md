# Roadmap

每个阶段都应有独立的验收标准，未完成阶段不阻塞文档中对未来扩展点的描述。

## Phase 0 — Architecture baseline

交付：本组架构文档、Definition 示例、模块依赖图、ADR 规则。

验收：团队能用文档回答一次运行如何从桌面到 Provider，并能识别所有高风险边界。

## Phase 1 — Minimal Runtime

交付：Definition/Schema 校验、单 Workflow、一个 Provider 契约、结构化 RunEvent、内置中英互译 Agent。

验收：离线 fake Provider 能运行成功、失败和取消场景；桌面可提交输入并展示结果。

## Phase 2 — Agent management and Dynamic UI

交付：Definition 草稿、版本、导入导出、动态输入输出界面和运行历史。

验收：无需新增业务代码即可新增一个文本总结 Agent。

## Phase 3 — Tools and Memory

交付：Tool Registry、权限和审计；Session Memory 与用户删除/导出能力。

验收：一个 Agent 可以受控读取文件或剪贴板，并在授权范围内复用会话上下文。

## Phase 4 — Workflow and Builder

交付：条件、审批、恢复、预算；Agent Builder 生成可校验草稿。

验收：用户通过自然语言生成并修改一个多步骤 Agent，所有高风险权限需确认。

## Phase 5 — Plugin foundation

交付：版本化插件 Manifest、进程隔离、能力注册、签名/信任策略和兼容性检查。

验收：第三方插件可添加 Provider 或 Tool，不能绕过 Runtime 安全边界。

## 明确暂缓

云端同步、插件市场、分布式执行、多租户计费、自动长时间自治循环。只有在真实使用场景证明需要时再单独立项。
