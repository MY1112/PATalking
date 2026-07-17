import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { createAgentDefinition } from '../../domain/src';
import { JsonFileAgentDefinitionStore } from './index';

const definition = createAgentDefinition({
  schemaVersion: '1.1',
  id: 'persisted.agent',
  version: 1,
  kind: 'task',
  metadata: { name: 'Persisted Agent' },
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

describe('JsonFileAgentDefinitionStore', () => {
  it('saves and reloads a confirmed Definition', async () => {
    const directory = await mkdtemp(path.join(os.tmpdir(), 'patalking-builder-'));
    const filePath = path.join(directory, 'definitions.json');

    try {
      const store = new JsonFileAgentDefinitionStore(filePath);
      await store.save(definition);

      expect((await store.get('persisted.agent', 1))?.metadata.name).toBe('Persisted Agent');
      expect(JSON.parse(await readFile(filePath, 'utf8'))).toHaveLength(1);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});
