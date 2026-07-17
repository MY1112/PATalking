import type { InputSchema, JsonValue } from '../../domain/src';

export interface LlmRequest {
  readonly agentId: string;
  readonly modelRef: string;
  readonly instructions: {
    readonly system: string;
    readonly taskTemplate: string;
  };
  readonly input: JsonValue;
  readonly outputSchema: InputSchema;
}

export interface LlmGenerationResult {
  readonly output: JsonValue;
}

export interface LlmProvider {
  generate(request: LlmRequest): Promise<LlmGenerationResult>;
}

export class ProviderNotFoundError extends Error {
  readonly code = 'PROVIDER_NOT_FOUND';

  constructor(providerRef: string, modelRef: string) {
    super(`No LLM Provider registered for ${providerRef}/${modelRef}`);
    this.name = 'ProviderNotFoundError';
  }
}

export class ProviderRegistry {
  private readonly providers = new Map<string, LlmProvider>();

  register(providerRef: string, modelRef: string, provider: LlmProvider): void {
    this.providers.set(this.key(providerRef, modelRef), provider);
  }

  resolve(providerRef: string, modelRef: string): LlmProvider {
    const provider = this.providers.get(this.key(providerRef, modelRef));
    if (!provider) throw new ProviderNotFoundError(providerRef, modelRef);
    return provider;
  }

  private key(providerRef: string, modelRef: string): string {
    return `${providerRef}:${modelRef}`;
  }
}

export class MockLlmProvider implements LlmProvider {
  constructor(
    private readonly configuration: { readonly responses: Readonly<Record<string, JsonValue>> },
  ) {}

  async generate(request: LlmRequest): Promise<LlmGenerationResult> {
    const output = this.configuration.responses[request.agentId];
    if (output === undefined) {
      throw new Error(`Mock response not configured for ${request.agentId}`);
    }
    return { output };
  }
}
