import { describe, expect, it } from 'vitest';

import { MockLlmProvider, ProviderRegistry } from './index';

describe('LLM Provider abstraction', () => {
  it('returns a configured response without knowing Agent business types', async () => {
    const provider = new MockLlmProvider({
      responses: { 'translation.agent': { translation: '你好' } },
    });

    const response = await provider.generate({
      agentId: 'translation.agent',
      modelRef: 'default',
      instructions: { system: 'Translate.', taskTemplate: '{{input.text}}' },
      input: { text: 'Hello' },
      outputSchema: { type: 'object', properties: { translation: { type: 'string' } } },
    });

    expect(response.output).toEqual({ translation: '你好' });
  });

  it('resolves a provider by provider and model reference', () => {
    const provider = new MockLlmProvider({ responses: {} });
    const registry = new ProviderRegistry();

    registry.register('mock', 'default', provider);

    expect(registry.resolve('mock', 'default')).toBe(provider);
  });
});
