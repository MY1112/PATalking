import { type AgentDefinition, type JsonValue, validateValueAgainstSchema } from '../../domain/src';
import { type LlmProvider, ProviderRegistry } from '../../providers/src';

export interface AgentResponse {
  readonly agentId: string;
  readonly definitionVersion: number;
  readonly output: JsonValue;
}

export class RuntimeError extends Error {
  constructor(
    readonly code:
      | 'INPUT_VALIDATION_FAILED'
      | 'OUTPUT_VALIDATION_FAILED'
      | 'PROVIDER_NOT_FOUND'
      | 'PROVIDER_FAILED',
    message: string,
    readonly details?: readonly { path: string; message: string }[],
  ) {
    super(message);
    this.name = 'RuntimeError';
  }
}

export class AgentRuntime {
  constructor(private readonly providers: ProviderRegistry) {}

  async run(definition: AgentDefinition, input: JsonValue): Promise<AgentResponse> {
    const inputValidation = validateValueAgainstSchema(input, definition.inputSchema);
    if (!inputValidation.valid) {
      throw new RuntimeError(
        'INPUT_VALIDATION_FAILED',
        'Agent input does not match its InputSchema',
        inputValidation.errors,
      );
    }

    let provider: LlmProvider;
    try {
      provider = this.providers.resolve(
        definition.modelPolicy.providerRef,
        definition.modelPolicy.modelRef,
      );
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'PROVIDER_NOT_FOUND') {
        throw new RuntimeError('PROVIDER_NOT_FOUND', error.message);
      }
      throw error;
    }

    let result;
    try {
      result = await provider.generate({
        agentId: definition.id,
        modelRef: definition.modelPolicy.modelRef,
        instructions: definition.instructions,
        input,
        outputSchema: definition.outputSchema,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'LLM Provider failed';
      throw new RuntimeError('PROVIDER_FAILED', message);
    }

    const outputValidation = validateValueAgainstSchema(result.output, definition.outputSchema);
    if (!outputValidation.valid) {
      throw new RuntimeError(
        'OUTPUT_VALIDATION_FAILED',
        'LLM Provider output does not match the Agent OutputSchema',
        outputValidation.errors,
      );
    }

    return {
      agentId: definition.id,
      definitionVersion: definition.version,
      output: result.output,
    };
  }
}
