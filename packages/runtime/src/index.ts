import { type AgentDefinition, type JsonValue, validateValueAgainstSchema } from '../../domain/src';
import {
  type LlmProvider,
  type ModelResolver,
  type ModelProfile,
  ModelProfileNotFoundError,
  ProviderNotFoundError,
  type ResolvedModel,
} from '../../providers/src';
export interface AgentResponse {
  readonly agentId: string;
  readonly definitionVersion: number;
  readonly output: JsonValue;
}
interface LegacyProviderLookup {
  resolve(providerRef: string, modelRef: string): LlmProvider;
}
type RuntimeModelResolver = ModelResolver | LegacyProviderLookup;
export class RuntimeError extends Error {
  constructor(
    readonly code:
      | 'INPUT_VALIDATION_FAILED'
      | 'OUTPUT_VALIDATION_FAILED'
      | 'PROVIDER_NOT_FOUND'
      | 'MODEL_PROFILE_NOT_FOUND'
      | 'PROVIDER_FAILED',
    message: string,
    readonly details?: readonly { path: string; message: string }[],
  ) {
    super(message);
    this.name = 'RuntimeError';
  }
}
function isLegacyResolver(value: RuntimeModelResolver): value is LegacyProviderLookup {
  return value.resolve.length >= 2;
}
export class AgentRuntime {
  constructor(private readonly modelResolver: RuntimeModelResolver) {}
  async run(definition: AgentDefinition, input: JsonValue): Promise<AgentResponse> {
    const inputValidation = validateValueAgainstSchema(input, definition.inputSchema);
    if (!inputValidation.valid)
      throw new RuntimeError(
        'INPUT_VALIDATION_FAILED',
        'Agent input does not match its InputSchema',
        inputValidation.errors,
      );
    let resolved: ResolvedModel;
    try {
      if (isLegacyResolver(this.modelResolver)) {
        const policy = definition.modelPolicy;
        if (!policy.providerRef || !policy.modelRef) throw new ModelProfileNotFoundError();
        resolved = {
          profile: {
            id: `${policy.providerRef}:${policy.modelRef}`,
            name: 'Legacy model',
            providerType: policy.providerRef as ModelProfile['providerType'],
            model: policy.modelRef,
            enabled: true,
          },
          provider: this.modelResolver.resolve(policy.providerRef, policy.modelRef),
        };
      } else resolved = await this.modelResolver.resolve({ definition });
    } catch (error) {
      if (
        error instanceof ProviderNotFoundError ||
        (error instanceof Error && 'code' in error && error.code === 'PROVIDER_NOT_FOUND')
      )
        throw new RuntimeError('PROVIDER_NOT_FOUND', error.message);
      if (
        error instanceof ModelProfileNotFoundError ||
        (error instanceof Error && 'code' in error && error.code === 'MODEL_PROFILE_NOT_FOUND')
      )
        throw new RuntimeError('MODEL_PROFILE_NOT_FOUND', error.message);
      throw error;
    }
    let result;
    try {
      const request = {
        agentId: definition.id,
        modelRef: resolved.profile.model,
        instructions: definition.instructions,
        input,
        outputSchema: definition.outputSchema,
      };
      result = isLegacyResolver(this.modelResolver)
        ? await resolved.provider.generate(request)
        : await resolved.provider.generate(request, resolved.profile);
    } catch (error) {
      throw new RuntimeError(
        'PROVIDER_FAILED',
        error instanceof Error ? error.message : 'LLM Provider failed',
      );
    }
    const outputValidation = validateValueAgainstSchema(result.output, definition.outputSchema);
    if (!outputValidation.valid)
      throw new RuntimeError(
        'OUTPUT_VALIDATION_FAILED',
        'LLM Provider output does not match the Agent OutputSchema',
        outputValidation.errors,
      );
    return { agentId: definition.id, definitionVersion: definition.version, output: result.output };
  }
}
