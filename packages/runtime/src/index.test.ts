import { describe, expect, it, vi } from 'vitest';

import { createAgentDefinition } from '../../domain/src';
import { MockLlmProvider, ProviderRegistry } from '../../providers/src';
import { AgentRuntime } from './index';

const translationDefinition = createAgentDefinition({
  schemaVersion: '1.1',
  id: 'translation.agent',
  version: 1,
  kind: 'task',
  metadata: { name: 'Translation' },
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
  instructions: { system: 'Translate accurately.', taskTemplate: 'Translate {{input.text}}.' },
  runtime: { workflowTemplateRef: 'workflow.single-model@1', entrypoint: 'main' },
  modelPolicy: { providerRef: 'mock', modelRef: 'default' },
});

const courseReviewDefinition = createAgentDefinition({
  schemaVersion: '1.1',
  id: 'course-review.agent',
  version: 1,
  kind: 'task',
  metadata: { name: 'Course Review' },
  inputSchema: {
    type: 'object',
    properties: { course: { type: 'string' }, notes: { type: 'string' } },
    required: ['course', 'notes'],
  },
  outputSchema: {
    type: 'object',
    properties: { review: { type: 'string' }, score: { type: 'number' } },
    required: ['review', 'score'],
  },
  instructions: {
    system: 'Write a concise English course review.',
    taskTemplate: 'Review {{input.course}} using {{input.notes}}.',
  },
  runtime: { workflowTemplateRef: 'workflow.single-model@1', entrypoint: 'main' },
  modelPolicy: { providerRef: 'mock', modelRef: 'default' },
});

describe('AgentRuntime', () => {
  it('passes Definition instructions and input to the abstract Provider', async () => {
    const provider = new MockLlmProvider({
      responses: { [translationDefinition.id]: { translation: '你好' } },
    });
    const generate = vi.spyOn(provider, 'generate');
    const registry = new ProviderRegistry();
    registry.register('mock', 'default', provider);

    const response = await new AgentRuntime(registry).run(translationDefinition, { text: 'Hello' });

    expect(response.output).toEqual({ translation: '你好' });
    expect(generate).toHaveBeenCalledWith(
      expect.objectContaining({
        agentId: 'translation.agent',
        input: { text: 'Hello' },
        instructions: translationDefinition.instructions,
      }),
    );
  });

  it('does not call the Provider when input validation fails', async () => {
    const provider = new MockLlmProvider({ responses: {} });
    const generate = vi.spyOn(provider, 'generate');
    const registry = new ProviderRegistry();
    registry.register('mock', 'default', provider);

    await expect(new AgentRuntime(registry).run(translationDefinition, {})).rejects.toMatchObject({
      code: 'INPUT_VALIDATION_FAILED',
    });
    expect(generate).not.toHaveBeenCalled();
  });

  it('runs two different Definitions through the same Runtime without business branches', async () => {
    const provider = new MockLlmProvider({
      responses: {
        [translationDefinition.id]: { translation: '你好' },
        [courseReviewDefinition.id]: { review: 'Clear and useful.', score: 4.5 },
      },
    });
    const registry = new ProviderRegistry();
    registry.register('mock', 'default', provider);
    const runtime = new AgentRuntime(registry);

    const translation = await runtime.run(translationDefinition, { text: 'Hello' });
    const review = await runtime.run(courseReviewDefinition, {
      course: 'TypeScript',
      notes: 'The examples were practical.',
    });

    expect(translation.output).toEqual({ translation: '你好' });
    expect(review.output).toEqual({ review: 'Clear and useful.', score: 4.5 });
  });
});
