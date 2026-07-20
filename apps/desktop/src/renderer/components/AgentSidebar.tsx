import type { AgentDefinition } from '../../../../../packages/domain/src';

interface Props {
  agents: readonly AgentDefinition[];
  selectedAgentId: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onRefresh: () => void;
  onDelete: (agent: AgentDefinition) => void;
  onEdit: (agent: AgentDefinition) => void;
}

export function AgentSidebar({
  agents,
  selectedAgentId,
  onSelect,
  onCreate,
  onRefresh,
  onDelete,
  onEdit,
}: Props): JSX.Element {
  return (
    <aside className="sidebar">
      <div className="sidebar-heading">
        <div>
          <p className="section-kicker">Workspace</p>
          <h2>My Agents</h2>
          <span className="sidebar-count">{agents.length} configured</span>
        </div>
        <button
          className="icon-button"
          type="button"
          onClick={onRefresh}
          aria-label="Refresh Agents"
          title="Refresh Agents"
        >
          ↻
        </button>
      </div>
      <div className="agent-list-scroll">
        <div className="agent-list">
          {agents.length === 0 ? (
            <div className="empty-card">
              <span className="empty-icon">✦</span>
              <p>No Agents yet</p>
              <small>Create your first Agent to get started.</small>
            </div>
          ) : (
            agents.map((agent) => (
              <div
                className={`agent-list-item ${selectedAgentId === agent.id ? 'is-selected' : ''}`}
                key={`${agent.id}@${agent.version}`}
              >
                <button className="agent-select" type="button" onClick={() => onSelect(agent.id)}>
                  <span className="agent-mark">{agent.metadata.name.slice(0, 1)}</span>
                  <span className="agent-copy">
                    <strong>{agent.metadata.name}</strong>
                    <small>{agent.metadata.description}</small>
                  </span>
                </button>
                <div className="agent-actions">
                  <button
                    type="button"
                    onClick={() => onEdit(agent)}
                    aria-label={`Edit ${agent.metadata.name}`}
                    title="Edit"
                  >
                    ✎
                  </button>
                  {!agent.id.startsWith('builtin.') && (
                    <button
                      type="button"
                      onClick={() => onDelete(agent)}
                      aria-label={`Delete ${agent.metadata.name}`}
                      title="Delete"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      <button className="create-agent-button" type="button" onClick={onCreate}>
        <span>+</span>
        <strong>Create Agent</strong>
        <small>Describe what you want to build</small>
      </button>
    </aside>
  );
}
