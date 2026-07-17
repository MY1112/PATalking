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
          <h2>我的 Agents</h2>
        </div>
        <button className="icon-button" type="button" onClick={onRefresh} aria-label="刷新 Agents">
          ↻
        </button>
      </div>
      <div className="agent-list">
        {agents.length === 0 ? (
          <div className="empty-card">
            <span className="empty-icon">✦</span>
            <p>还没有 Agent</p>
            <small>创建一个属于你的 Agent</small>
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
                  aria-label={`编辑 ${agent.metadata.name}`}
                >
                  ⋯
                </button>
                {!agent.id.startsWith('builtin.') && (
                  <button
                    type="button"
                    onClick={() => onDelete(agent)}
                    aria-label={`删除 ${agent.metadata.name}`}
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
      <button className="create-agent-button" type="button" onClick={onCreate}>
        <span>＋</span> 创建 Agent
      </button>
    </aside>
  );
}
