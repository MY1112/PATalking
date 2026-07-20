import { describe, expect, it, vi } from 'vitest';
import { createAgentDefinition } from '../../domain/src';
import {
  DefaultModelResolver,
  InMemoryModelProfileStore,
  InMemorySecretStore,
  LlamaCppProvider,
  OllamaProvider,
  OpenAICompatibleProvider,
  OpenAIProvider,
  ProviderRegistry,
} from './index';
const definition = (profileRef?: string) =>
  createAgentDefinition({
    schemaVersion: '1.1',
    id: 'test.agent',
    version: 1,
    kind: 'task',
    metadata: { name: 'Test' },
    inputSchema: { type: 'object', properties: { text: { type: 'string' } }, required: ['text'] },
    outputSchema: {
      type: 'object',
      properties: { result: { type: 'string' } },
      required: ['result'],
    },
    instructions: { system: 'Do it.', taskTemplate: '{{input.text}}' },
    runtime: { workflowTemplateRef: 'workflow.single-model@1', entrypoint: 'main' },
    modelPolicy: profileRef ? { profileRef } : { providerRef: 'mock', modelRef: 'm' },
  });
const response = (body: unknown) => ({
  ok: true,
  status: 200,
  json: async () => body,
  text: async () => '',
});
describe('model management', () => {
  it('resolves an explicit profile before the default profile', async () => {
    const profiles = new InMemoryModelProfileStore();
    await profiles.save({
      id: 'default',
      name: 'Default',
      providerType: 'openai',
      model: 'gpt',
      enabled: true,
      isDefault: true,
    });
    await profiles.save({
      id: 'bound',
      name: 'Bound',
      providerType: 'ollama',
      model: 'llama',
      enabled: true,
    });
    const registry = new ProviderRegistry();
    const ollama = new OllamaProvider(async () => response({}));
    registry.register('ollama', ollama);
    const resolved = await new DefaultModelResolver(profiles, registry).resolve({
      definition: definition('bound'),
    });
    expect(resolved.profile.id).toBe('bound');
    expect(resolved.provider).toBe(ollama);
  });
  it('supports default profile resolution', async () => {
    const profiles = new InMemoryModelProfileStore();
    await profiles.save({
      id: 'default',
      name: 'Default',
      providerType: 'openai',
      model: 'gpt',
      enabled: true,
      isDefault: true,
    });
    const provider = new OpenAIProvider(undefined, async () =>
      response({ choices: [{ message: { content: '{"result":"ok"}' } }] }),
    );
    const registry = new ProviderRegistry();
    registry.register('openai', provider);
    expect(
      (
        await new DefaultModelResolver(profiles, registry).resolve({
          definition: definition('default'),
        })
      ).profile.id,
    ).toBe('default');
  });
  it('maps OpenAI requests and keeps API key out of the profile', async () => {
    const secrets = new InMemorySecretStore();
    await secrets.setSecret('key-1', 'secret-value');
    const requestFetch = vi.fn(
      async (_url: string, init?: { headers?: Record<string, string>; body?: string }) => {
        expect(init?.headers?.authorization).toBe('Bearer secret-value');
        expect(init?.body).toContain('gpt-4o');
        return response({ choices: [{ message: { content: '{"result":"ok"}' } }] });
      },
    );
    const profile = {
      id: 'p',
      name: 'P',
      providerType: 'openai' as const,
      model: 'gpt-4o',
      apiKeyRef: 'key-1',
      enabled: true,
    };
    await new OpenAIProvider(secrets, requestFetch).generate(
      {
        agentId: 'a',
        modelRef: 'x',
        instructions: { system: 'S', taskTemplate: '{{input.text}}' },
        input: { text: 'hi' },
        outputSchema: { type: 'object' },
      },
      profile,
    );
    expect(JSON.stringify(profile)).not.toContain('secret-value');
  });
  it('maps OpenAI Compatible and Ollama endpoints', async () => {
    const compatibleFetch = vi.fn(async (url: string) => {
      expect(url).toBe('http://localhost:9000/v1/chat/completions');
      return response({ choices: [{ message: { content: '{"result":"ok"}' } }] });
    });
    await new OpenAICompatibleProvider(undefined, compatibleFetch).generate(
      {
        agentId: 'a',
        modelRef: 'x',
        instructions: { system: 'S', taskTemplate: 'T' },
        input: {},
        outputSchema: { type: 'object' },
      },
      {
        id: 'p',
        name: 'p',
        providerType: 'openai-compatible',
        model: 'm',
        baseUrl: 'http://localhost:9000/v1',
        enabled: true,
      },
    );
    const ollamaFetch = vi.fn(async (url: string) => {
      expect(url).toBe('http://127.0.0.1:11434/api/chat');
      return response({ message: { content: '{"result":"ok"}' } });
    });
    await new OllamaProvider(ollamaFetch).generate(
      {
        agentId: 'a',
        modelRef: 'x',
        instructions: { system: 'S', taskTemplate: 'T' },
        input: {},
        outputSchema: { type: 'object' },
      },
      { id: 'p', name: 'p', providerType: 'ollama', model: 'm', enabled: true },
    );
  });
  it('reserves llama.cpp without pretending it is available', async () => {
    const result = await new LlamaCppProvider().testConnection!();
    expect(result.ok).toBe(false);
  });
});
