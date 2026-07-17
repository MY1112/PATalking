import type { AgentDefinitionDraftWithPreview } from '../../../../../packages/builder/src';

interface Props {
  description: string;
  draft: AgentDefinitionDraftWithPreview | null;
  loading: boolean;
  error: string | null;
  onDescriptionChange: (value: string) => void;
  onGenerate: () => void;
  onConfirm: () => void;
  onCancel: () => void;
}
export function AgentBuilderPanel({
  description,
  draft,
  loading,
  error,
  onDescriptionChange,
  onGenerate,
  onConfirm,
  onCancel,
}: Props): JSX.Element {
  return (
    <section className="builder-panel">
      <div className="workspace-heading">
        <div>
          <p className="section-kicker">Agent Builder</p>
          <h1>用自然语言创建 Agent</h1>
          <p>描述你想完成的任务，系统会生成一个可编辑的 AgentDefinition。</p>
        </div>
        <button className="secondary-button" type="button" onClick={onCancel}>
          取消
        </button>
      </div>
      <div className="builder-input-row">
        <textarea
          value={description}
          onChange={(event) => onDescriptionChange(event.target.value)}
          placeholder="例如：根据学生的课程表现生成一份专业的英文课程评价。"
          rows={4}
          disabled={loading}
        />
        <button
          className="primary-button"
          type="button"
          disabled={loading || !description.trim()}
          onClick={onGenerate}
        >
          {loading ? '生成中…' : '生成 Definition'}
        </button>
      </div>
      {error && <div className="error-banner">{error}</div>}
      {draft && (
        <div className="builder-preview">
          <div className="preview-heading">
            <div>
              <p className="section-kicker">Preview</p>
              <h2>{draft.preview.name}</h2>
              <p>{draft.preview.description}</p>
            </div>
            <button className="primary-button" type="button" onClick={onConfirm}>
              确认并保存
            </button>
          </div>
          <div className="preview-grid">
            <div>
              <h3>输入字段</h3>
              {draft.preview.inputFields.map((field) => (
                <div className="preview-field" key={field.name}>
                  <strong>{field.name}</strong>
                  <span>
                    {field.type}
                    {field.required ? ' · 必填' : ''}
                  </span>
                </div>
              ))}
            </div>
            <div>
              <h3>System Prompt</h3>
              <p className="prompt-summary">{draft.preview.systemPrompt}</p>
              <h3>任务模板</h3>
              <p className="prompt-summary">{draft.preview.taskTemplate}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
