import { useCallback, useEffect, useState } from 'react';
import type { ModelProfile, ModelProviderType } from '../../../../../packages/providers/src';
import type { AgentPlatformService } from '../../application/agent-platform-service';

const providerOptions: readonly ModelProviderType[] = [
  'openai',
  'openai-compatible',
  'ollama',
  'llama-cpp',
];

export function ModelSettingsPanel({
  service,
  onClose,
}: {
  service: AgentPlatformService;
  onClose: () => void;
}): JSX.Element {
  const [profiles, setProfiles] = useState<readonly ModelProfile[]>([]);
  const [editing, setEditing] = useState<ModelProfile | null>(null);
  const [apiKey, setApiKey] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [statusKind, setStatusKind] = useState<'success' | 'error' | 'info'>('info');
  const [loading, setLoading] = useState(true);
  const refresh = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      setProfiles(await service.listModelProfiles());
    } finally {
      setLoading(false);
    }
  }, [service]);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  function startCreate(): void {
    const id = Date.now();
    setEditing({
      id: `profile.${id}`,
      name: '',
      providerType: 'openai',
      model: '',
      baseUrl: '',
      apiKeyRef: `secret.${id}`,
      enabled: true,
    });
    setApiKey('');
    setStatus(null);
  }
  async function save(): Promise<void> {
    if (!editing?.name.trim() || !editing.model.trim()) return;
    try {
      await service.saveModelProfile(editing, apiKey || undefined);
      setEditing(null);
      setApiKey('');
      await refresh();
      setStatus('Profile saved. Set it as default to use it for new Agents.');
      setStatusKind('success');
    } catch (reason) {
      setStatus(reason instanceof Error ? reason.message : 'Unable to save profile');
      setStatusKind('error');
    }
  }
  async function makeDefault(profile: ModelProfile): Promise<void> {
    try {
      await service.setDefaultModelProfile(profile.id);
      await refresh();
      setStatus(`${profile.name} is now the default model.`);
      setStatusKind('success');
    } catch (reason) {
      setStatus(reason instanceof Error ? reason.message : 'Unable to set default model');
      setStatusKind('error');
    }
  }
  async function test(profile: ModelProfile): Promise<void> {
    setStatus(`Testing ${profile.name}...`);
    setStatusKind('info');
    try {
      const result = await service.testModelConnection(profile);
      setStatus(result.message);
      setStatusKind(result.ok ? 'success' : 'error');
    } catch (reason) {
      setStatus(reason instanceof Error ? reason.message : 'Connection test failed');
      setStatusKind('error');
    }
  }
  async function remove(profile: ModelProfile): Promise<void> {
    try {
      await service.deleteModelProfile(profile.id);
      await refresh();
      setStatus('Profile deleted.');
      setStatusKind('success');
    } catch (reason) {
      setStatus(reason instanceof Error ? reason.message : 'Unable to delete profile');
      setStatusKind('error');
    }
  }
  return (
    <section className="model-settings">
      <div className="settings-hero">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-dot" /> MODEL MANAGEMENT
          </div>
          <h1>Model settings</h1>
          <p>
            Connect the models that power your Agents. Choose one default, or keep several profiles
            ready for different tasks.
          </p>
        </div>
        <button className="secondary-button" type="button" onClick={onClose}>
          Back to workspace
        </button>
      </div>
      <div className="settings-toolbar">
        <div>
          <h2>Your model profiles</h2>
          <p>API keys are stored through the operating system secure storage.</p>
        </div>
        <button className="primary-button" type="button" onClick={startCreate}>
          + Add model profile
        </button>
      </div>
      {status && (
        <div className={`settings-status settings-status-${statusKind}`}>
          <span className="status-symbol">
            {statusKind === 'success' ? '✓' : statusKind === 'error' ? '!' : 'i'}
          </span>
          {status}
        </div>
      )}
      {loading ? (
        <div className="settings-loading">
          <span className="spinner" /> Loading profiles...
        </div>
      ) : (
        <div className="profile-list">
          {profiles.length === 0 ? (
            <div className="settings-empty">
              <span className="empty-icon">◈</span>
              <h3>No model profiles yet</h3>
              <p>Add an OpenAI, compatible, or Ollama profile to get started.</p>
            </div>
          ) : (
            profiles.map((profile) => {
              const fallback = profile.providerType === 'demo';
              return (
                <article
                  className={`profile-card ${profile.isDefault ? 'is-default' : ''} ${fallback ? 'is-fallback' : ''}`}
                  key={profile.id}
                >
                  <div className="profile-card-main">
                    <div className="provider-icon">
                      {profile.providerType === 'ollama'
                        ? 'O'
                        : profile.providerType === 'openai'
                          ? 'AI'
                          : profile.providerType === 'demo'
                            ? 'D'
                            : '↗'}
                    </div>
                    <div className="profile-identity">
                      <div className="profile-name-row">
                        <h3>{profile.name}</h3>
                        {profile.isDefault && <span className="default-badge">DEFAULT</span>}
                        {fallback && <span className="fallback-badge">DEVELOPMENT FALLBACK</span>}
                      </div>
                      <p>
                        {profile.providerType} <span>·</span> {profile.model}
                      </p>
                      {profile.baseUrl && <small>{profile.baseUrl}</small>}
                    </div>
                  </div>
                  <div className="profile-card-actions">
                    <button
                      className="secondary-button compact-button"
                      type="button"
                      onClick={() => void test(profile)}
                    >
                      Test connection
                    </button>
                    {!profile.isDefault && (
                      <button
                        className="primary-button compact-button"
                        type="button"
                        onClick={() => void makeDefault(profile)}
                      >
                        Set as default
                      </button>
                    )}
                    <button
                      className="danger-button"
                      type="button"
                      onClick={() => void remove(profile)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}
      {editing && (
        <div className="settings-form">
          <div className="form-heading">
            <div>
              <div className="eyebrow">NEW PROFILE</div>
              <h2>Connect a model</h2>
            </div>
            <button
              className="icon-button"
              type="button"
              aria-label="Close profile form"
              onClick={() => setEditing(null)}
            >
              ×
            </button>
          </div>
          <div className="form-grid">
            <label className="field">
              <span className="field-label">Profile name</span>
              <input
                value={editing.name}
                placeholder="e.g. Work GPT"
                onChange={(event) => setEditing({ ...editing, name: event.target.value })}
              />
            </label>
            <label className="field">
              <span className="field-label">Provider</span>
              <select
                value={editing.providerType}
                onChange={(event) =>
                  setEditing({ ...editing, providerType: event.target.value as ModelProviderType })
                }
              >
                {providerOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">Model name</span>
              <input
                value={editing.model}
                placeholder="e.g. gpt-4o-mini"
                onChange={(event) => setEditing({ ...editing, model: event.target.value })}
              />
            </label>
            <label className="field">
              <span className="field-label">Base URL</span>
              <input
                value={editing.baseUrl ?? ''}
                placeholder={
                  editing.providerType === 'ollama'
                    ? 'http://127.0.0.1:11434'
                    : 'https://api.openai.com/v1'
                }
                onChange={(event) =>
                  setEditing({ ...editing, baseUrl: event.target.value || undefined })
                }
              />
            </label>
          </div>
          {editing.providerType !== 'ollama' && (
            <label className="field">
              <span className="field-label">
                API key <small>Stored securely, never in Profile JSON</small>
              </span>
              <input
                type="password"
                value={apiKey}
                placeholder="Paste your API key"
                onChange={(event) => setApiKey(event.target.value)}
              />
            </label>
          )}
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={editing.enabled}
              onChange={(event) => setEditing({ ...editing, enabled: event.target.checked })}
            />
            Enable this profile
          </label>
          <div className="form-actions">
            <button className="secondary-button" type="button" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button
              className="primary-button"
              type="button"
              disabled={!editing.name.trim() || !editing.model.trim()}
              onClick={() => void save()}
            >
              Save profile
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
