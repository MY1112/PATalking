import {
  createAgentDefinition,
  type AgentDefinition,
  type AgentDefinitionInput,
  type InputSchema,
  type JsonValue,
} from '../../domain/src';
import type { LlmProvider } from '../../providers/src';

export interface AgentBuilderRequest {
  readonly description: string;
}
export interface AgentDefinitionDraft {
  readonly definition: AgentDefinition;
  readonly sourceDescription: string;
  readonly assumptions: readonly string[];
  readonly questions: readonly string[];
  readonly validationWarnings: readonly string[];
}
export interface AgentDefinitionGenerator {
  generate(request: AgentBuilderRequest): Promise<AgentDefinitionDraft>;
}
export interface DefinitionValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
}
export interface AgentDefinitionPreview {
  readonly name: string;
  readonly description: string;
  readonly systemPrompt: string;
  readonly taskTemplate: string;
  readonly inputFields: readonly {
    readonly name: string;
    readonly type: string;
    readonly required: boolean;
    readonly description?: string;
  }[];
  readonly outputFields: readonly {
    readonly name: string;
    readonly type: string;
    readonly required: boolean;
    readonly description?: string;
  }[];
  readonly definitionJson: string;
}
export interface AgentDefinitionDraftWithPreview extends AgentDefinitionDraft {
  readonly preview: AgentDefinitionPreview;
}
export interface AgentDefinitionStore {
  save(definition: AgentDefinition): Promise<void>;
  get(id: string, version: number): Promise<AgentDefinition | undefined>;
  list(): Promise<readonly AgentDefinition[]>;
}
export class AgentBuilderGenerationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AgentBuilderGenerationError';
  }
}
export class AgentDefinitionValidationError extends Error {
  constructor(readonly errors: readonly string[]) {
    super(`AgentDefinition validation failed: ${errors.join('; ')}`);
    this.name = 'AgentDefinitionValidationError';
  }
}

const BUILDER_SYSTEM_PROMPT =
  'You are an Agent Definition Builder. Return only a structured JSON AgentDefinition draft, never source code. Extract input fields from the user request and mark every necessary field as required. Generate instructions, InputSchema, OutputSchema, and a complete versioned Definition. Do not invent high-risk tools, secrets, memory, or executable scripts.';
const BUILDER_OUTPUT_SCHEMA: InputSchema = {
  type: 'object',
  properties: {
    schemaVersion: { type: 'string' },
    id: { type: 'string' },
    version: { type: 'number' },
    kind: { type: 'string' },
    metadata: { type: 'object' },
    inputSchema: { type: 'object' },
    outputSchema: { type: 'object' },
    instructions: { type: 'object' },
    runtime: { type: 'object' },
    modelPolicy: { type: 'object' },
  },
  required: [
    'schemaVersion',
    'id',
    'version',
    'kind',
    'metadata',
    'inputSchema',
    'outputSchema',
    'instructions',
    'runtime',
    'modelPolicy',
  ],
};
function isRecord(value: JsonValue): value is { [key: string]: JsonValue } {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export class LlmAgentDefinitionGenerator implements AgentDefinitionGenerator {
  constructor(
    private readonly provider: LlmProvider,
    private readonly modelRef = 'definition-generator',
  ) {}
  async generate(request: AgentBuilderRequest): Promise<AgentDefinitionDraft> {
    if (!request.description.trim())
      throw new AgentBuilderGenerationError('Agent description must not be empty');
    const result = await this.provider.generate({
      agentId: 'agent-builder',
      modelRef: this.modelRef,
      instructions: { system: BUILDER_SYSTEM_PROMPT, taskTemplate: '{{input.description}}' },
      input: { description: request.description },
      outputSchema: BUILDER_OUTPUT_SCHEMA,
    });
    if (!isRecord(result.output))
      throw new AgentBuilderGenerationError('Provider returned a non-object AgentDefinition draft');
    try {
      return {
        definition: createAgentDefinition(result.output as unknown as AgentDefinitionInput),
        sourceDescription: request.description,
        assumptions: [],
        questions: [],
        validationWarnings: [],
      };
    } catch (error) {
      throw new AgentBuilderGenerationError(
        error instanceof Error ? error.message : 'Invalid generated AgentDefinition',
      );
    }
  }
}

export class AgentDefinitionValidator {
  validate(candidate: unknown): DefinitionValidationResult {
    const errors: string[] = [];
    if (!candidate || typeof candidate !== 'object')
      return { valid: false, errors: ['Definition must be an object'] };
    const value = candidate as AgentDefinitionInput & { code?: unknown };
    if ('code' in value) errors.push('Definition must not contain executable code');
    try {
      createAgentDefinition(value);
    } catch (error) {
      if (error instanceof Error && 'issues' in error && Array.isArray(error.issues))
        errors.push(...error.issues);
      else errors.push(error instanceof Error ? error.message : 'Definition is invalid');
    }
    errors.push(...this.validateRequiredProperties('inputSchema', value.inputSchema));
    errors.push(...this.validateRequiredProperties('outputSchema', value.outputSchema));
    return { valid: errors.length === 0, errors };
  }
  private validateRequiredProperties(prefix: string, schema: InputSchema | undefined): string[] {
    if (!schema || schema.type !== 'object') return [];
    const properties = schema.properties ?? {};
    return (schema.required ?? [])
      .filter((field) => !(field in properties))
      .map((field) => `${prefix}.${field} is required but not declared in properties`);
  }
}

function previewFields(schema: InputSchema): AgentDefinitionPreview['inputFields'] {
  return Object.entries(schema.properties ?? {}).map(([name, field]) => ({
    name,
    type: field.type,
    required: schema.required?.includes(name) ?? false,
    description: field.description,
  }));
}
export function previewAgentDefinition(definition: AgentDefinition): AgentDefinitionPreview {
  return {
    name: definition.metadata.name,
    description: definition.metadata.description ?? '',
    systemPrompt: definition.instructions.system,
    taskTemplate: definition.instructions.taskTemplate,
    inputFields: previewFields(definition.inputSchema),
    outputFields: previewFields(definition.outputSchema),
    definitionJson: JSON.stringify(definition, null, 2),
  };
}

export class AgentBuilderService {
  constructor(
    private readonly generator: AgentDefinitionGenerator,
    private readonly validator: AgentDefinitionValidator,
    private readonly store: AgentDefinitionStore,
  ) {}
  async generate(description: string): Promise<AgentDefinitionDraftWithPreview> {
    const draft = await this.generator.generate({ description });
    this.assertValid(draft.definition);
    return { ...draft, preview: previewAgentDefinition(draft.definition) };
  }
  async update(
    draft: AgentDefinitionDraft,
    changes: Partial<AgentDefinitionInput>,
  ): Promise<AgentDefinitionDraftWithPreview> {
    const updated = { ...draft.definition, ...changes } as AgentDefinitionInput;
    this.assertValid(updated);
    const nextDraft = { ...draft, definition: createAgentDefinition(updated) };
    return { ...nextDraft, preview: previewAgentDefinition(nextDraft.definition) };
  }
  async confirmAndSave(draft: AgentDefinitionDraftWithPreview): Promise<AgentDefinition> {
    this.assertValid(draft.definition);
    await this.store.save(draft.definition);
    return draft.definition;
  }
  private assertValid(definition: unknown): asserts definition is AgentDefinition {
    const result = this.validator.validate(definition);
    if (!result.valid) throw new AgentDefinitionValidationError(result.errors);
  }
}
