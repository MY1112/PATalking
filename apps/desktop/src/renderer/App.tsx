import { useEffect, useMemo, useState } from 'react';
import type { AgentDefinition, JsonValue } from '../../../../packages/domain/src';
import type { AgentDefinitionDraftWithPreview } from '../../../../packages/builder/src';

import { createDemoAgentPlatformService } from '../application/agent-platform-service';
import { AgentBuilderPanel } from './components/AgentBuilderPanel';
import { AgentSidebar } from './components/AgentSidebar';
import { DynamicInputForm } from './components/DynamicInputForm';
import { ResultPanel } from './components/ResultPanel';
import { APP_NAME } from '../shared/app-info';

type ExecutionState = 'idle' | 'running' | 'success' | 'error';

function App(): JSX.Element {
  const service = useMemo(() => createDemoAgentPlatformService(), []);
  const [agents, setAgents] = useState<readonly AgentDefinition[]>([]);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [inputValues, setInputValues] = useState<Record<string, JsonValue>>({});
  const [executionState, setExecutionState] = useState<ExecutionState>('idle');
  const [result, setResult] = useState<JsonValue | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [builderDescription, setBuilderDescription] = useState('');
  const [builderDraft, setBuilderDraft] = useState<AgentDefinitionDraftWithPreview | null>(null);
  const [builderLoading, setBuilderLoading] = useState(false);
  const [builderError, setBuilderError] = useState<string | null>(null);
  const [editingAgent, setEditingAgent] = useState<AgentDefinition | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const selectedAgent = agents.find((agent) => agent.id === selectedAgentId) ?? null;

  useEffect(() => {
    void service
      .initialize()
      .then((loaded) => {
        setAgents(loaded);
        setSelectedAgentId(loaded[0]?.id ?? null);
      })
      .catch((reason: unknown) =>
        setError(reason instanceof Error ? reason.message : '无法加载 Agents'),
      );
  }, [service]);
  function selectAgent(agentId: string): void {
    setSelectedAgentId(agentId);
    setInputValues({});
    setResult(null);
    setExecutionState('idle');
    setError(null);
    setBuilderOpen(false);
  }
  function updateInput(name: string, value: JsonValue): void {
    setInputValues((current) => ({ ...current, [name]: value }));
    setError(null);
  }
  async function runAgent(): Promise<void> {
    if (!selectedAgent) return;
    setExecutionState('running');
    setResult(null);
    setError(null);
    try {
      const response = await service.run(selectedAgent.id, inputValues);
      setResult(response.output);
      setExecutionState('success');
    } catch (reason) {
      setExecutionState('error');
      setError(reason instanceof Error ? reason.message : 'Agent 执行失败');
    }
  }
  async function generateAgent(): Promise<void> {
    setBuilderLoading(true);
    setBuilderError(null);
    setBuilderDraft(null);
    try {
      setBuilderDraft(await service.generateAgent(builderDescription));
    } catch (reason) {
      setBuilderError(reason instanceof Error ? reason.message : 'Agent 生成失败');
    } finally {
      setBuilderLoading(false);
    }
  }
  async function confirmAgent(): Promise<void> {
    if (!builderDraft) return;
    try {
      const saved = await service.confirmAgent(builderDraft);
      setAgents(await service.listAgents());
      setBuilderOpen(false);
      setBuilderDraft(null);
      setBuilderDescription('');
      selectAgent(saved.id);
    } catch (reason) {
      setBuilderError(reason instanceof Error ? reason.message : 'Agent 保存失败');
    }
  }
  async function refreshAgents(): Promise<void> {
    try {
      setAgents(await service.refresh());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '刷新失败');
    }
  }
  async function deleteAgent(agent: AgentDefinition): Promise<void> {
    try {
      await service.deleteAgent(agent.id, agent.version);
      const next = await service.listAgents();
      setAgents(next);
      if (selectedAgentId === agent.id) selectAgent(next[0]?.id ?? '');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '删除失败');
    }
  }
  function startEdit(agent: AgentDefinition): void {
    setEditingAgent(agent);
    setEditName(agent.metadata.name);
    setEditDescription(agent.metadata.description ?? '');
  }
  async function saveEdit(): Promise<void> {
    if (!editingAgent) return;
    try {
      await service.updateAgent(editingAgent.id, {
        metadata: { ...editingAgent.metadata, name: editName, description: editDescription },
      });
      setAgents(await service.listAgents());
      setEditingAgent(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '编辑失败');
    }
  }

  return (
    <main className="platform-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-orbit">✦</span>
          <span>{APP_NAME}</span>
          <span className="brand-badge">AI AGENT PLATFORM</span>
        </div>
        <span className="topbar-status">
          <span className="status-dot" /> Local workspace
        </span>
      </header>
      <div className="platform-layout">
        <AgentSidebar
          agents={agents}
          selectedAgentId={selectedAgentId}
          onSelect={selectAgent}
          onCreate={() => {
            setBuilderOpen(true);
            setBuilderDraft(null);
            setBuilderError(null);
          }}
          onRefresh={() => void refreshAgents()}
          onDelete={(agent) => void deleteAgent(agent)}
          onEdit={startEdit}
        />
        <section className="workspace">
          {builderOpen ? (
            <AgentBuilderPanel
              description={builderDescription}
              draft={builderDraft}
              loading={builderLoading}
              error={builderError}
              onDescriptionChange={setBuilderDescription}
              onGenerate={() => void generateAgent()}
              onConfirm={() => void confirmAgent()}
              onCancel={() => {
                setBuilderOpen(false);
                setBuilderDraft(null);
              }}
            />
          ) : selectedAgent ? (
            <>
              <div className="workspace-heading">
                <div>
                  <p className="section-kicker">Current Agent</p>
                  <h1>{selectedAgent.metadata.name}</h1>
                  <p>{selectedAgent.metadata.description}</p>
                </div>
                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => startEdit(selectedAgent)}
                >
                  编辑 Agent
                </button>
              </div>
              {error && <div className="error-banner">{error}</div>}
              <div className="workspace-grid">
                <section className="input-card">
                  <div className="card-heading">
                    <div>
                      <p className="section-kicker">Input</p>
                      <h2>告诉 Agent 你需要什么</h2>
                    </div>
                    <button
                      className="text-button"
                      type="button"
                      onClick={() => {
                        setInputValues({});
                        setError(null);
                      }}
                    >
                      清空
                    </button>
                  </div>
                  <DynamicInputForm
                    schema={selectedAgent.inputSchema}
                    values={inputValues}
                    disabled={executionState === 'running'}
                    onChange={updateInput}
                  />
                  <button
                    className="run-button"
                    type="button"
                    disabled={executionState === 'running'}
                    onClick={() => void runAgent()}
                  >
                    {executionState === 'running' ? (
                      <>
                        <span className="spinner" /> 执行中…
                      </>
                    ) : (
                      <>
                        运行 Agent <span>→</span>
                      </>
                    )}
                  </button>
                </section>
                <section className="result-card">
                  <div className="card-heading">
                    <div>
                      <p className="section-kicker">Result</p>
                      <h2>执行结果</h2>
                    </div>
                    {executionState === 'success' && <span className="success-label">完成</span>}
                  </div>
                  <ResultPanel result={result} />
                </section>
              </div>
            </>
          ) : (
            <div className="no-agent">
              <span>✦</span>
              <h1>选择一个 Agent 开始</h1>
              <p>从左侧选择已有 Agent，或创建一个新的 Agent。</p>
              <button className="primary-button" type="button" onClick={() => setBuilderOpen(true)}>
                创建 Agent
              </button>
            </div>
          )}
        </section>
      </div>
      {editingAgent && (
        <div className="modal-backdrop">
          <section className="edit-modal">
            <div className="modal-heading">
              <div>
                <p className="section-kicker">Edit Agent</p>
                <h2>编辑 Agent</h2>
              </div>
              <button className="icon-button" type="button" onClick={() => setEditingAgent(null)}>
                ×
              </button>
            </div>
            <label className="field">
              <span className="field-label">名称</span>
              <input value={editName} onChange={(event) => setEditName(event.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">描述</span>
              <textarea
                rows={3}
                value={editDescription}
                onChange={(event) => setEditDescription(event.target.value)}
              />
            </label>
            <div className="modal-actions">
              <button
                className="secondary-button"
                type="button"
                onClick={() => setEditingAgent(null)}
              >
                取消
              </button>
              <button
                className="primary-button"
                type="button"
                disabled={!editName.trim()}
                onClick={() => void saveEdit()}
              >
                保存修改
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

export default App;
