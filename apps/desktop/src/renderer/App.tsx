import { useEffect, useMemo, useState } from 'react';
import type { AgentDefinition, JsonValue } from '../../../../packages/domain/src';
import type { AgentDefinitionDraftWithPreview } from '../../../../packages/builder/src';
import { createDemoAgentPlatformService } from '../application/agent-platform-service';
import { AgentBuilderPanel } from './components/AgentBuilderPanel';
import { AgentSidebar } from './components/AgentSidebar';
import { DynamicInputForm } from './components/DynamicInputForm';
import { ModelSettingsPanel } from './components/ModelSettingsPanel';
import { ResultPanel } from './components/ResultPanel';
import { WindowTitleBar } from './components/WindowTitleBar';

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
  const [settingsOpen, setSettingsOpen] = useState(false);
  const selectedAgent = agents.find((agent) => agent.id === selectedAgentId) ?? null;

  useEffect(() => {
    void service
      .initialize()
      .then((loaded) => {
        setAgents(loaded);
        setSelectedAgentId(loaded[0]?.id ?? null);
      })
      .catch((reason: unknown) => {
        setError(reason instanceof Error ? reason.message : 'Unable to load Agents');
      });
  }, [service]);

  function selectAgent(agentId: string): void {
    setSelectedAgentId(agentId);
    setInputValues({});
    setResult(null);
    setExecutionState('idle');
    setError(null);
    setBuilderOpen(false);
    setSettingsOpen(false);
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
      setError(reason instanceof Error ? reason.message : 'Agent execution failed');
    }
  }

  async function generateAgent(): Promise<void> {
    setBuilderLoading(true);
    setBuilderError(null);
    setBuilderDraft(null);
    try {
      setBuilderDraft(await service.generateAgent(builderDescription));
    } catch (reason) {
      setBuilderError(reason instanceof Error ? reason.message : 'Agent generation failed');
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
      setBuilderError(reason instanceof Error ? reason.message : 'Agent save failed');
    }
  }

  async function refreshAgents(): Promise<void> {
    try {
      setAgents(await service.refresh());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Refresh failed');
    }
  }

  async function deleteAgent(agent: AgentDefinition): Promise<void> {
    try {
      await service.deleteAgent(agent.id, agent.version);
      const next = await service.listAgents();
      setAgents(next);
      if (selectedAgentId === agent.id) selectAgent(next[0]?.id ?? '');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Delete failed');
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
      setError(reason instanceof Error ? reason.message : 'Edit failed');
    }
  }

  return (
    <main className="platform-shell">
      <WindowTitleBar />
      <div className="platform-layout">
        {settingsOpen ? (
          <section className="workspace settings-workspace">
            <div className="workspace-scroll">
              <ModelSettingsPanel service={service} onClose={() => setSettingsOpen(false)} />
            </div>
          </section>
        ) : (
          <>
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
              <div className="workspace-scroll">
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
                      <div className="workspace-heading-actions">
                        <button
                          className="secondary-button"
                          type="button"
                          onClick={() => setSettingsOpen(true)}
                        >
                          Model settings
                        </button>
                        <button
                          className="secondary-button"
                          type="button"
                          onClick={() => startEdit(selectedAgent)}
                        >
                          Edit Agent
                        </button>
                      </div>
                    </div>
                    {error && <div className="error-banner">{error}</div>}
                    <div className="workspace-grid">
                      <section className="input-card">
                        <div className="card-heading">
                          <div>
                            <p className="section-kicker">Input</p>
                            <h2>Tell the Agent what you need</h2>
                          </div>
                          <button
                            className="text-button"
                            type="button"
                            aria-label="Clear input"
                            onClick={() => {
                              setInputValues({});
                              setError(null);
                            }}
                          >
                            Clear
                          </button>
                        </div>
                        <div className="card-scroll">
                          <DynamicInputForm
                            schema={selectedAgent.inputSchema}
                            values={inputValues}
                            disabled={executionState === 'running'}
                            onChange={(name, value) =>
                              setInputValues((current) => ({ ...current, [name]: value }))
                            }
                          />
                        </div>
                        <div className="card-footer">
                          <button
                            className="run-button"
                            type="button"
                            disabled={executionState === 'running'}
                            onClick={() => void runAgent()}
                          >
                            {executionState === 'running' ? (
                              <>
                                <span className="spinner" /> Running...
                              </>
                            ) : (
                              <>
                                Run Agent <span>→</span>
                              </>
                            )}
                          </button>
                        </div>
                      </section>
                      <section className="result-card">
                        <div className="card-heading">
                          <div>
                            <p className="section-kicker">Result</p>
                            <h2>Execution result</h2>
                          </div>
                          {executionState === 'success' && (
                            <span className="success-label">Completed</span>
                          )}
                        </div>
                        <ResultPanel result={result} />
                      </section>
                    </div>
                  </>
                ) : (
                  <div className="no-agent">
                    <span>✦</span>
                    <h1>Select an Agent to begin</h1>
                    <p>Choose an Agent from the sidebar or create a new one.</p>
                    <button
                      className="primary-button"
                      type="button"
                      onClick={() => setBuilderOpen(true)}
                    >
                      Create Agent
                    </button>
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </div>
      {editingAgent && (
        <div className="modal-backdrop">
          <section className="edit-modal">
            <div className="modal-heading">
              <div>
                <p className="section-kicker">Edit Agent</p>
                <h2>Agent details</h2>
              </div>
              <button
                className="icon-button"
                type="button"
                aria-label="Close edit dialog"
                onClick={() => setEditingAgent(null)}
              >
                ×
              </button>
            </div>
            <label className="field">
              <span className="field-label">Name</span>
              <input value={editName} onChange={(event) => setEditName(event.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">Description</span>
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
                Cancel
              </button>
              <button
                className="primary-button"
                type="button"
                disabled={!editName.trim()}
                onClick={() => void saveEdit()}
              >
                Save changes
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

export default App;
