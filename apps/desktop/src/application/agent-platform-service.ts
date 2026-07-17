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
import { ProviderRegistry } from '../../../../packages/providers/src';
import { AgentRuntime, type AgentResponse } from '../../../../packages/runtime/src';
import { DemoLlmProvider, getBuiltInAgents } from './built-in-agents';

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
  ) {}
  async initialize(): Promise<readonly AgentDefinition[]> {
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
}
export function createDemoAgentPlatformService(storage?: StorageAdapter): AgentPlatformService {
  const adapter = storage ?? new BrowserStorageAdapter();
  const store = new LocalAgentDefinitionStore(adapter);
  const provider = new DemoLlmProvider();
  const registry = new ProviderRegistry();
  registry.register('demo', 'ui', provider);
  registry.register('demo', 'definition-generator', provider);
  const runtime = new AgentRuntime(registry);
  const builder = new AgentBuilderService(
    new LlmAgentDefinitionGenerator(provider),
    new AgentDefinitionValidator(),
    store,
  );
  return new AgentPlatformService(store, runtime, builder);
}
