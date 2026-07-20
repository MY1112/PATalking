import {
  AgentBuilderService,
  AgentDefinitionValidator,
  LlmAgentDefinitionGenerator,
  type AgentDefinitionDraftWithPreview,
  type AgentDefinitionStore,
} from '../../../../packages/builder/src/core';
import {
  createAgentDefinition,
  type AgentDefinition,
  type AgentDefinitionInput,
  type JsonValue,
} from '../../../../packages/domain/src';
import {
  DefaultModelResolver,
  LlamaCppProvider,
  OllamaProvider,
  OpenAICompatibleProvider,
  OpenAIProvider,
  ProviderRegistry,
  type ConnectionTestResult,
  type ModelProfile,
  type ModelProfileStore,
  type SecretStore,
} from '../../../../packages/providers/src';
import { AgentRuntime, type AgentResponse } from '../../../../packages/runtime/src';
import { DemoLlmProvider, getBuiltInAgents } from './built-in-agents';
import { DesktopSecretStore, LocalModelProfileStore } from './model-management-service';
export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}
export class MemoryStorageAdapter implements StorageAdapter {
  private readonly values = new Map<string, string>();
  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
  removeItem(key: string): void {
    this.values.delete(key);
  }
}
export class BrowserStorageAdapter implements StorageAdapter {
  getItem(key: string): string | null {
    return window.localStorage.getItem(key);
  }
  setItem(key: string, value: string): void {
    window.localStorage.setItem(key, value);
  }
  removeItem(key: string): void {
    window.localStorage.removeItem(key);
  }
}
class LocalAgentDefinitionStore implements AgentDefinitionStore {
  private readonly key = 'patalking.agent-definitions.v1';
  constructor(private readonly storage: StorageAdapter) {}
  async save(definition: AgentDefinition): Promise<void> {
    const definitions = (await this.list()).filter(
      (item) => item.id !== definition.id || item.version !== definition.version,
    );
    await this.saveAll([...definitions, definition]);
  }
  async saveAll(definitions: readonly AgentDefinition[]): Promise<void> {
    this.storage.setItem(this.key, JSON.stringify(definitions));
  }
  async get(id: string, version: number): Promise<AgentDefinition | undefined> {
    return (await this.list()).find((item) => item.id === id && item.version === version);
  }
  async list(): Promise<readonly AgentDefinition[]> {
    const raw = this.storage.getItem(this.key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AgentDefinition[]) : [];
  }
}
export class AgentPlatformService {
  private agents: AgentDefinition[] = [];
  constructor(
    private readonly store: AgentDefinitionStore,
    private readonly runtime: AgentRuntime,
    private readonly builder: AgentBuilderService,
    private readonly modelProfiles: ModelProfileStore,
    private readonly secrets: SecretStore,
    private readonly providers: ProviderRegistry,
  ) {}
  async initialize(): Promise<readonly AgentDefinition[]> {
    const profiles = await this.modelProfiles.list();
    if (profiles.length === 0) {
      await this.modelProfiles.save({
        id: 'default',
        name: 'Demo fallback (configure a real model)',
        providerType: 'demo',
        model: 'ui',
        enabled: true,
        isDefault: true,
      });
    }
    const saved = await this.store.list();
    const savedIds = new Set(saved.map((agent) => `${agent.id}@${agent.version}`));
    this.agents = [
      ...getBuiltInAgents().filter((agent) => !savedIds.has(`${agent.id}@${agent.version}`)),
      ...saved,
    ];
    return this.agents;
  }
  async refresh(): Promise<readonly AgentDefinition[]> {
    return this.initialize();
  }
  async listAgents(): Promise<readonly AgentDefinition[]> {
    return this.agents;
  }
  async run(agentId: string, input: JsonValue): Promise<AgentResponse> {
    const agent = this.agents.find((candidate) => candidate.id === agentId);
    if (!agent) throw new Error(`Agent not found: ${agentId}`);
    return this.runtime.run(agent, input);
  }
  async generateAgent(description: string): Promise<AgentDefinitionDraftWithPreview> {
    return this.builder.generate(description);
  }
  async confirmAgent(draft: AgentDefinitionDraftWithPreview): Promise<AgentDefinition> {
    const saved = await this.builder.confirmAndSave(draft);
    this.agents = [...this.agents.filter((agent) => agent.id !== saved.id), saved];
    return saved;
  }
  async updateAgent(
    agentId: string,
    changes: Partial<AgentDefinitionInput>,
  ): Promise<AgentDefinition> {
    const current = this.agents.find((agent) => agent.id === agentId);
    if (!current) throw new Error(`Agent not found: ${agentId}`);
    const updated = createAgentDefinition({ ...current, ...changes, version: current.version + 1 });
    await this.store.save(updated);
    this.agents = [...this.agents.filter((agent) => agent.id !== agentId), updated];
    return updated;
  }
  async deleteAgent(agentId: string, version: number): Promise<void> {
    if (getBuiltInAgents().some((agent) => agent.id === agentId))
      throw new Error('Built-in Agents cannot be deleted');
    const remaining = (await this.store.list()).filter(
      (agent) => agent.id !== agentId || agent.version !== version,
    );
    if (this.store instanceof LocalAgentDefinitionStore) await this.store.saveAll(remaining);
    this.agents = this.agents.filter((agent) => agent.id !== agentId || agent.version !== version);
  }
  async listModelProfiles(): Promise<readonly ModelProfile[]> {
    return this.modelProfiles.list();
  }
  async saveModelProfile(profile: ModelProfile, apiKey?: string): Promise<void> {
    if (apiKey && profile.apiKeyRef) await this.secrets.setSecret(profile.apiKeyRef, apiKey);
    await this.modelProfiles.save(profile);
  }
  async deleteModelProfile(profileId: string): Promise<void> {
    const profile = (await this.modelProfiles.list()).find((item) => item.id === profileId);
    if (profile?.apiKeyRef) await this.secrets.deleteSecret(profile.apiKeyRef);
    await this.modelProfiles.delete(profileId);
  }
  async setDefaultModelProfile(profileId: string): Promise<void> {
    await this.modelProfiles.setDefault(profileId);
  }
  async testModelConnection(profile: ModelProfile): Promise<ConnectionTestResult> {
    const provider = this.providers.resolve(profile.providerType, profile.model);
    if (!provider.testConnection)
      return { ok: false, message: 'Provider does not support connection testing' };
    return provider.testConnection(profile);
  }
}
export function createDemoAgentPlatformService(storage?: StorageAdapter): AgentPlatformService {
  const adapter = storage ?? new BrowserStorageAdapter();
  const store = new LocalAgentDefinitionStore(adapter);
  const profileStore = new LocalModelProfileStore(adapter);
  const secrets: SecretStore = new DesktopSecretStore();
  const provider = new DemoLlmProvider();
  const registry = new ProviderRegistry();
  registry.register('demo', 'ui', provider);
  registry.register('demo', 'definition-generator', provider);
  registry.register('openai', new OpenAIProvider(secrets));
  registry.register('openai-compatible', new OpenAICompatibleProvider(secrets));
  registry.register('ollama', new OllamaProvider());
  registry.register('llama-cpp', new LlamaCppProvider());
  const runtime = new AgentRuntime(new DefaultModelResolver(profileStore, registry));
  const builder = new AgentBuilderService(
    new LlmAgentDefinitionGenerator(provider),
    new AgentDefinitionValidator(),
    store,
  );
  return new AgentPlatformService(store, runtime, builder, profileStore, secrets, registry);
}
