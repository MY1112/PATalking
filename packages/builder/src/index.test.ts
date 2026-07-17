import { describe, expect, it } from 'vitest';

import { createAgentDefinition, type AgentDefinitionInput, type JsonValue } from '../../domain/src';
import { MockLlmProvider } from '../../providers/src';
import {
  AgentBuilderService,
  AgentDefinitionValidator,
  InMemoryAgentDefinitionStore,
  LlmAgentDefinitionGenerator,
} from './index';

function generatedDefinition(overrides: Record<string, unknown> = {}): JsonValue {
  return {
    schemaVersion: '1.1',
    id: 'generated.agent',
    version: 1,
    kind: 'task',
    metadata: { name: 'Generated Agent', description: 'Generated for a test.' },
    inputSchema: {
      type: 'object',
      properties: { text: { type: 'string', description: 'Source text' } },
      required: ['text'],
    },
    outputSchema: {
      type: 'object',
      properties: { result: { type: 'string' } },
      required: ['result'],
    },
    instructions: { system: 'Complete the requested task.', taskTemplate: '{{input.text}}' },
    runtime: { workflowTemplateRef: 'workflow.single-model@1', entrypoint: 'main' },
    modelPolicy: { providerRef: 'mock', modelRef: 'default' },
    ...overrides,
  } as JsonValue;
}

async function generateFrom(description: string, definition: JsonValue) {
  const provider = new MockLlmProvider({ responses: { 'agent-builder': definition } });
  return new LlmAgentDefinitionGenerator(provider).generate({ description });
}

describe('Agent Definition Generator', () => {
  it('creates a translation AgentDefinition from a natural-language request', async () => {
    const result = await generateFrom(
      'Create a Chinese-English translation agent.',
      generatedDefinition({
        id: 'translation.agent',
        metadata: { name: 'Translation Agent' },
        inputSchema: {
          type: 'object',
          properties: { text: { type: 'string' } },
          required: ['text'],
        },
        outputSchema: {
          type: 'object',
          properties: { translation: { type: 'string' } },
          required: ['translation'],
        },
      }),
    );
    expect(result.definition.id).toBe('translation.agent');
    expect(result.definition.outputSchema.properties?.translation?.type).toBe('string');
    expect(result.sourceDescription).toContain('translation');
  });

  it('creates a course review AgentDefinition with all requested fields', async () => {
    const result = await generateFrom(
      'Generate a professional English course review.',
      generatedDefinition({
        id: 'course-review.agent',
        metadata: { name: 'Course Review Agent' },
        inputSchema: {
          type: 'object',
          properties: {
            studentName: { type: 'string' },
            courseContent: { type: 'string' },
            performance: { type: 'string' },
            strengths: { type: 'string' },
            improvements: { type: 'string' },
          },
          required: ['studentName', 'courseContent', 'performance', 'strengths', 'improvements'],
        },
        outputSchema: {
          type: 'object',
          properties: { review: { type: 'string' } },
          required: ['review'],
        },
        instructions: {
          system: 'Write a professional English course review.',
          taskTemplate: '{{input.studentName}}',
        },
      }),
    );
    expect(Object.keys(result.definition.inputSchema.properties ?? {})).toHaveLength(5);
    expect(result.definition.instructions.system).toContain('English');
  });

  it('creates a text summary AgentDefinition', async () => {
    const result = await generateFrom(
      'Summarize the provided document.',
      generatedDefinition({
        id: 'summary.agent',
        metadata: { name: 'Text Summary Agent' },
        outputSchema: {
          type: 'object',
          properties: { summary: { type: 'string' } },
          required: ['summary'],
        },
      }),
    );
    expect(result.definition.id).toBe('summary.agent');
    expect(result.definition.outputSchema.properties?.summary?.type).toBe('string');
  });
});

describe('AgentDefinitionValidator', () => {
  it('rejects an illegal Definition', () => {
    const result = new AgentDefinitionValidator().validate(generatedDefinition({ id: '' }));
    expect(result.valid).toBe(false);
    expect(result.errors.join(' ')).toContain('id');
  });

  it('reports required input fields that are not declared as properties', () => {
    const result = new AgentDefinitionValidator().validate(
      generatedDefinition({
        inputSchema: { type: 'object', properties: {}, required: ['studentName'] },
      }),
    );
    expect(result.valid).toBe(false);
    expect(result.errors.join(' ')).toContain('studentName');
  });
});

describe('Agent Builder preview and persistence', () => {
  it('previews a Definition and saves it only after confirmation', async () => {
    const store = new InMemoryAgentDefinitionStore();
    const service = new AgentBuilderService(
      {
        async generate() {
          return {
            definition: createAgentDefinition(
              generatedDefinition({ id: 'preview.agent' }) as unknown as AgentDefinitionInput,
            ),
            sourceDescription: 'Create a preview agent.',
            assumptions: [],
            questions: [],
            validationWarnings: [],
          };
        },
      },
      new AgentDefinitionValidator(),
      store,
    );
    const draft = await service.generate('Create a preview agent.');
    expect(draft.preview.inputFields[0]?.name).toBe('text');
    expect(await store.get('preview.agent', 1)).toBeUndefined();
    await service.confirmAndSave(draft);
    expect((await store.get('preview.agent', 1))?.id).toBe('preview.agent');
  });
});
