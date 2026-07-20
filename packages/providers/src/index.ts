import type { AgentDefinition, InputSchema, JsonValue } from '../../domain/src';

export type ModelProviderType =
  'openai' | 'openai-compatible' | 'ollama' | 'llama-cpp' | 'mock' | 'demo';

export interface ModelProfile {
  readonly id: string;
  readonly name: string;
  readonly providerType: ModelProviderType;
  readonly model: string;
  readonly baseUrl?: string;
  readonly apiKeyRef?: string;
  readonly enabled: boolean;
  readonly isDefault?: boolean;
}

export interface ModelProfileStore {
  list(): Promise<readonly ModelProfile[]>;
  save(profile: ModelProfile): Promise<void>;
  delete(profileId: string): Promise<void>;
  getDefault(): Promise<ModelProfile | undefined>;
  setDefault(profileId: string): Promise<void>;
}

export interface SecretStore {
  setSecret(ref: string, value: string): Promise<void>;
  getSecret(ref: string): Promise<string | undefined>;
  deleteSecret(ref: string): Promise<void>;
}

export class InMemorySecretStore implements SecretStore {
  private readonly values = new Map<string, string>();
  async setSecret(ref: string, value: string): Promise<void> {
    this.values.set(ref, value);
  }
  async getSecret(ref: string): Promise<string | undefined> {
    return this.values.get(ref);
  }
  async deleteSecret(ref: string): Promise<void> {
    this.values.delete(ref);
  }
}

export class InMemoryModelProfileStore implements ModelProfileStore {
  private readonly profiles = new Map<string, ModelProfile>();
  async list(): Promise<readonly ModelProfile[]> {
    return [...this.profiles.values()];
  }
  async save(profile: ModelProfile): Promise<void> {
    if (profile.isDefault) {
      for (const current of this.profiles.values())
        this.profiles.set(current.id, { ...current, isDefault: false });
    }
    this.profiles.set(profile.id, { ...profile });
  }
  async delete(profileId: string): Promise<void> {
    this.profiles.delete(profileId);
  }
  async getDefault(): Promise<ModelProfile | undefined> {
    return [...this.profiles.values()].find((profile) => profile.isDefault && profile.enabled);
  }
  async setDefault(profileId: string): Promise<void> {
    const selected = this.profiles.get(profileId);
    if (!selected) throw new Error(`Model profile not found: ${profileId}`);
    if (!selected.enabled) throw new Error('Cannot set a disabled model profile as default');
    for (const current of this.profiles.values())
      this.profiles.set(current.id, { ...current, isDefault: current.id === profileId });
  }
}

export interface LlmRequest {
  readonly agentId: string;
  readonly modelRef: string;
  readonly instructions: { readonly system: string; readonly taskTemplate: string };
  readonly input: JsonValue;
  readonly outputSchema: InputSchema;
}

export interface LlmGenerationResult {
  readonly output: JsonValue;
}
export interface ConnectionTestResult {
  readonly ok: boolean;
  readonly message: string;
}

export interface LlmProvider {
  generate(request: LlmRequest, profile?: ModelProfile): Promise<LlmGenerationResult>;
  testConnection?(profile: ModelProfile): Promise<ConnectionTestResult>;
}

export interface ResolvedModel {
  readonly profile: ModelProfile;
  readonly provider: LlmProvider;
}

export interface ModelResolveRequest {
  readonly definition: AgentDefinition;
}

export interface ModelResolver {
  resolve(request: ModelResolveRequest): Promise<ResolvedModel>;
}

export class ProviderNotFoundError extends Error {
  readonly code = 'PROVIDER_NOT_FOUND';
  constructor(providerRef: string, modelRef?: string) {
    super(`No LLM Provider registered for ${providerRef}${modelRef ? `/${modelRef}` : ''}`);
    this.name = 'ProviderNotFoundError';
  }
}

export class ModelProfileNotFoundError extends Error {
  readonly code = 'MODEL_PROFILE_NOT_FOUND';
  constructor(message = 'No enabled model profile is available') {
    super(message);
    this.name = 'ModelProfileNotFoundError';
  }
}

export class ProviderRegistry {
  private readonly providers = new Map<string, LlmProvider>();
  register(providerType: string, provider: LlmProvider): void;
  /** @deprecated Use register(providerType, provider). */
  register(providerRef: string, modelRef: string, provider: LlmProvider): void;
  register(
    providerType: string,
    modelOrProvider: string | LlmProvider,
    maybeProvider?: LlmProvider,
  ): void {
    this.providers.set(
      providerType,
      typeof modelOrProvider === 'string' ? maybeProvider! : modelOrProvider,
    );
    if (typeof modelOrProvider === 'string')
      this.providers.set(`${providerType}:${modelOrProvider}`, maybeProvider!);
  }
  resolve(providerType: string, modelRef?: string): LlmProvider {
    const provider =
      this.providers.get(modelRef ? `${providerType}:${modelRef}` : providerType) ??
      this.providers.get(providerType);
    if (!provider) throw new ProviderNotFoundError(providerType, modelRef);
    return provider;
  }
}

export class DefaultModelResolver implements ModelResolver {
  constructor(
    private readonly profiles: ModelProfileStore,
    private readonly registry: ProviderRegistry,
  ) {}
  async resolve({ definition }: ModelResolveRequest): Promise<ResolvedModel> {
    const policy = definition.modelPolicy;
    let profile: ModelProfile | undefined;
    if (policy.profileRef)
      profile = (await this.profiles.list()).find((item) => item.id === policy.profileRef);
    if (!profile && policy.providerRef && policy.modelRef) {
      profile = (await this.profiles.list()).find(
        (item) => item.providerType === policy.providerRef && item.model === policy.modelRef,
      );
      if (!profile)
        profile = {
          id: `${policy.providerRef}:${policy.modelRef}`,
          name: 'Legacy model',
          providerType: policy.providerRef as ModelProviderType,
          model: policy.modelRef,
          enabled: true,
        };
    }
    if (!profile) profile = await this.profiles.getDefault();
    if (!profile || !profile.enabled) throw new ModelProfileNotFoundError();
    return { profile, provider: this.registry.resolve(profile.providerType, profile.model) };
  }
}

export interface FetchLike {
  (
    input: string,
    init?: {
      readonly method?: string;
      readonly headers?: Record<string, string>;
      readonly body?: string;
    },
  ): Promise<{
    readonly ok: boolean;
    readonly status: number;
    json(): Promise<unknown>;
    text(): Promise<string>;
  }>;
}

const defaultFetch: FetchLike = (input, init) =>
  fetch(input, init as RequestInit) as unknown as ReturnType<FetchLike>;
function objectInput(input: JsonValue): Record<string, JsonValue> {
  return typeof input === 'object' && input !== null && !Array.isArray(input) ? input : {};
}
function messages(
  request: LlmRequest,
): readonly { readonly role: string; readonly content: string }[] {
  const input = objectInput(request.input);
  return [
    { role: 'system', content: request.instructions.system },
    {
      role: 'user',
      content: request.instructions.taskTemplate.replace(
        /\{\{input\.([^}]+)\}\}/g,
        (_, key: string) => String(input[key] ?? ''),
      ),
    },
  ];
}
function parsedOutput(content: unknown): JsonValue {
  if (typeof content !== 'string') return (content ?? null) as JsonValue;
  try {
    return JSON.parse(content) as JsonValue;
  } catch {
    return { text: content };
  }
}
async function apiKey(profile: ModelProfile, secrets?: SecretStore): Promise<string | undefined> {
  return profile.apiKeyRef && secrets ? secrets.getSecret(profile.apiKeyRef) : undefined;
}

export class OpenAIProvider implements LlmProvider {
  constructor(
    private readonly secrets?: SecretStore,
    private readonly requestFetch: FetchLike = defaultFetch,
  ) {}
  async generate(request: LlmRequest, profile: ModelProfile): Promise<LlmGenerationResult> {
    const key = await apiKey(profile, this.secrets);
    const response = await this.requestFetch(
      `${(profile.baseUrl ?? 'https://api.openai.com/v1').replace(/\/$/, '')}/chat/completions`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          ...(key ? { authorization: `Bearer ${key}` } : {}),
        },
        body: JSON.stringify({
          model: profile.model,
          messages: messages(request),
          response_format: { type: 'json_object' },
        }),
      },
    );
    if (!response.ok) throw new Error(`OpenAI request failed with status ${response.status}`);
    const body = (await response.json()) as {
      choices?: readonly { message?: { content?: unknown } }[];
    };
    return { output: parsedOutput(body.choices?.[0]?.message?.content) };
  }
  async testConnection(profile: ModelProfile): Promise<ConnectionTestResult> {
    return testModelsEndpoint(profile, this.secrets, this.requestFetch, 'OpenAI');
  }
}

export class OpenAICompatibleProvider extends OpenAIProvider {}

export class OllamaProvider implements LlmProvider {
  constructor(private readonly requestFetch: FetchLike = defaultFetch) {}
  async generate(request: LlmRequest, profile: ModelProfile): Promise<LlmGenerationResult> {
    const response = await this.requestFetch(
      `${(profile.baseUrl ?? 'http://127.0.0.1:11434').replace(/\/$/, '')}/api/chat`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          model: profile.model,
          messages: messages(request),
          stream: false,
          format: 'json',
        }),
      },
    );
    if (!response.ok) throw new Error(`Ollama request failed with status ${response.status}`);
    const body = (await response.json()) as { message?: { content?: unknown } };
    return { output: parsedOutput(body.message?.content) };
  }
  async testConnection(profile: ModelProfile): Promise<ConnectionTestResult> {
    const response = await this.requestFetch(
      `${(profile.baseUrl ?? 'http://127.0.0.1:11434').replace(/\/$/, '')}/api/tags`,
    );
    return {
      ok: response.ok,
      message: response.ok
        ? 'Ollama connection succeeded'
        : `Ollama returned status ${response.status}`,
    };
  }
}

export class LlamaCppProvider implements LlmProvider {
  async generate(): Promise<LlmGenerationResult> {
    throw new Error('llama.cpp provider is reserved but not implemented yet');
  }
  async testConnection(): Promise<ConnectionTestResult> {
    return { ok: false, message: 'llama.cpp provider is reserved but not implemented yet' };
  }
}

async function testModelsEndpoint(
  profile: ModelProfile,
  secrets: SecretStore | undefined,
  requestFetch: FetchLike,
  label: string,
): Promise<ConnectionTestResult> {
  const key = await apiKey(profile, secrets);
  const response = await requestFetch(
    `${(profile.baseUrl ?? 'https://api.openai.com/v1').replace(/\/$/, '')}/models`,
    { headers: key ? { authorization: `Bearer ${key}` } : undefined },
  );
  return {
    ok: response.ok,
    message: response.ok
      ? `${label} connection succeeded`
      : `${label} returned status ${response.status}`,
  };
}

export class MockLlmProvider implements LlmProvider {
  constructor(
    private readonly configuration: { readonly responses: Readonly<Record<string, JsonValue>> },
  ) {}
  async generate(request: LlmRequest): Promise<LlmGenerationResult> {
    const output = this.configuration.responses[request.agentId];
    if (output === undefined)
      throw new Error(`Mock response not configured for ${request.agentId}`);
    return { output };
  }
  async testConnection(): Promise<ConnectionTestResult> {
    return { ok: true, message: 'Mock connection succeeded' };
  }
}
