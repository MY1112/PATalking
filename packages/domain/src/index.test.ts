import { describe, expect, it } from 'vitest';

import {
  DefinitionValidationError,
  createAgentDefinition,
  validateValueAgainstSchema,
} from './index';

describe('AgentDefinition and schemas', () => {
  it('accepts valid input and output schema values', () => {
    const inputResult = validateValueAgainstSchema(
      { text: 'Hello' },
      { type: 'object', properties: { text: { type: 'string' } }, required: ['text'] },
    );
    const outputResult = validateValueAgainstSchema(
      { translation: '你好' },
      {
        type: 'object',
        properties: { translation: { type: 'string' } },
        required: ['translation'],
      },
    );

    expect(inputResult.valid).toBe(true);
    expect(outputResult.valid).toBe(true);
  });

  it('rejects missing required input fields', () => {
    const result = validateValueAgainstSchema(
      {},
      { type: 'object', properties: { text: { type: 'string' } }, required: ['text'] },
    );

    expect(result.valid).toBe(false);
    expect(result.errors[0]?.path).toBe('text');
  });

  it('rejects an AgentDefinition without executable instructions', () => {
    expect(() =>
      createAgentDefinition({
        schemaVersion: '1.1',
        id: 'invalid.agent',
        version: 1,
        kind: 'task',
        metadata: { name: 'Invalid' },
        inputSchema: { type: 'object', properties: {} },
        outputSchema: { type: 'object', properties: {} },
        runtime: { workflowTemplateRef: 'workflow.single-model@1', entrypoint: 'main' },
        modelPolicy: { providerRef: 'mock', modelRef: 'default' },
        instructions: { system: '', taskTemplate: '' },
      }),
    ).toThrow(DefinitionValidationError);
  });
});
