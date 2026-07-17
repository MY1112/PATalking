import { describe, expect, it } from 'vitest';

import { createAgentDefinition } from '../../domain/src';
import { MockLlmProvider, ProviderRegistry } from '../../providers/src';
import { AgentRuntime } from './index';

const definition = createAgentDefinition({
  schemaVersion: '1.1',
  id: 'output-validation.agent',
  version: 1,
  kind: 'task',
  metadata: { name: 'Output validation' },
  inputSchema: { type: 'object', properties: { text: { type: 'string' } }, required: ['text'] },
  outputSchema: {
    type: 'object',
    properties: { result: { type: 'string' } },
    required: ['result'],
  },
  instructions: { system: 'Return a result.', taskTemplate: '{{input.text}}' },
  runtime: { workflowTemplateRef: 'workflow.single-model@1', entrypoint: 'main' },
  modelPolicy: { providerRef: 'mock', modelRef: 'default' },
});

describe('AgentRuntime errors', () => {
  it('rejects Provider output that violates OutputSchema', async () => {
    const providers = new ProviderRegistry();
    providers.register(
      'mock',
      'default',
      new MockLlmProvider({ responses: { [definition.id]: { result: 42 } } }),
    );

    await expect(
      new AgentRuntime(providers).run(definition, { text: 'input' }),
    ).rejects.toMatchObject({
      code: 'OUTPUT_VALIDATION_FAILED',
    });
  });

  it('returns a stable error when the configured Provider is missing', async () => {
    await expect(
      new AgentRuntime(new ProviderRegistry()).run(definition, { text: 'input' }),
    ).rejects.toMatchObject({
      code: 'PROVIDER_NOT_FOUND',
    });
  });
});
