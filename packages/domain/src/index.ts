export type JsonPrimitive = string | number | boolean | null;

export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };

export type SchemaType = 'object' | 'string' | 'number' | 'boolean' | 'array';

export interface InputSchema {
  readonly type: SchemaType;
  readonly properties?: Readonly<Record<string, InputSchema>>;
  readonly items?: InputSchema;
  readonly required?: readonly string[];
  readonly enum?: readonly JsonValue[];
  readonly description?: string;
  readonly format?: string;
}

export type OutputSchema = InputSchema;

export interface SchemaValidationError {
  readonly path: string;
  readonly message: string;
}

export interface SchemaValidationResult {
  readonly valid: boolean;
  readonly errors: readonly SchemaValidationError[];
}

export interface AgentDefinitionInput {
  readonly schemaVersion: string;
  readonly id: string;
  readonly version: number;
  readonly kind: string;
  readonly metadata: {
    readonly name: string;
    readonly description?: string;
    readonly tags?: readonly string[];
  };
  readonly inputSchema: InputSchema;
  readonly outputSchema: OutputSchema;
  readonly instructions: {
    readonly system: string;
    readonly taskTemplate: string;
  };
  readonly runtime: {
    readonly workflowTemplateRef: string;
    readonly entrypoint: string;
  };
  readonly modelPolicy: {
    readonly providerRef: string;
    readonly modelRef: string;
  };
  readonly tools?: readonly unknown[];
  readonly memoryPolicy?: Readonly<Record<string, JsonValue>>;
  readonly ui?: Readonly<Record<string, JsonValue>>;
  readonly security?: Readonly<Record<string, JsonValue>>;
}

export interface AgentDefinition extends AgentDefinitionInput {
  readonly id: string;
}

export class DefinitionValidationError extends Error {
  readonly issues: readonly string[];

  constructor(issues: readonly string[]) {
    super(`Invalid AgentDefinition: ${issues.join('; ')}`);
    this.name = 'DefinitionValidationError';
    this.issues = issues;
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function pathFor(parent: string, key: string): string {
  return parent ? `${parent}.${key}` : key;
}

export function validateValueAgainstSchema(
  value: unknown,
  schema: InputSchema,
  path = '',
): SchemaValidationResult {
  const errors: SchemaValidationError[] = [];

  if (schema.enum && !schema.enum.some((candidate) => Object.is(candidate, value))) {
    errors.push({ path, message: 'value is not one of the allowed enum values' });
  }

  if (schema.type === 'object') {
    if (!isObject(value)) {
      errors.push({ path, message: 'expected an object' });
      return { valid: false, errors };
    }

    for (const requiredKey of schema.required ?? []) {
      if (!(requiredKey in value)) {
        errors.push({ path: pathFor(path, requiredKey), message: 'is required' });
      }
    }

    for (const [key, childSchema] of Object.entries(schema.properties ?? {})) {
      if (key in value) {
        errors.push(
          ...validateValueAgainstSchema(value[key], childSchema, pathFor(path, key)).errors,
        );
      }
    }
  } else if (schema.type === 'array') {
    if (!Array.isArray(value)) {
      errors.push({ path, message: 'expected an array' });
    } else if (schema.items) {
      value.forEach((item, index) => {
        errors.push(...validateValueAgainstSchema(item, schema.items!, `${path}[${index}]`).errors);
      });
    }
  } else {
    const expected = schema.type;
    const actual = typeof value;
    if (actual !== expected || (expected === 'number' && !Number.isFinite(value as number))) {
      errors.push({ path, message: `expected ${expected}` });
    }
  }

  return { valid: errors.length === 0, errors };
}

export function createAgentDefinition(input: AgentDefinitionInput): AgentDefinition {
  const issues: string[] = [];
  if (!input.schemaVersion) issues.push('schemaVersion is required');
  if (!input.id) issues.push('id is required');
  if (!Number.isInteger(input.version) || input.version < 1)
    issues.push('version must be a positive integer');
  if (!input.kind) issues.push('kind is required');
  if (!input.metadata?.name) issues.push('metadata.name is required');
  if (!input.instructions?.system.trim()) issues.push('instructions.system must not be empty');
  if (!input.instructions?.taskTemplate.trim())
    issues.push('instructions.taskTemplate must not be empty');
  if (!input.runtime?.workflowTemplateRef) issues.push('runtime.workflowTemplateRef is required');
  if (!input.runtime?.entrypoint) issues.push('runtime.entrypoint is required');
  if (!input.modelPolicy?.providerRef) issues.push('modelPolicy.providerRef is required');
  if (!input.modelPolicy?.modelRef) issues.push('modelPolicy.modelRef is required');
  if (input.inputSchema.type !== 'object') issues.push('inputSchema root type must be object');
  if (input.outputSchema.type !== 'object') issues.push('outputSchema root type must be object');

  if (issues.length > 0) throw new DefinitionValidationError(issues);
  return Object.freeze({ ...input });
}
