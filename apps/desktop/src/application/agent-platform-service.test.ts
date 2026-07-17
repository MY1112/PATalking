import { describe, expect, it } from 'vitest';

import { createDemoAgentPlatformService, MemoryStorageAdapter } from './agent-platform-service';

describe('AgentPlatformService', () => {
  it('loads and runs the built-in translation and course review Agents', async () => {
    const service = createDemoAgentPlatformService(new MemoryStorageAdapter());
    const agents = await service.initialize();

    expect(agents.map((agent) => agent.id)).toEqual([
      'builtin.translation',
      'builtin.course-review',
    ]);

    const translation = await service.run('builtin.translation', {
      text: 'Hello world',
      targetLanguage: 'Chinese',
    });
    const review = await service.run('builtin.course-review', {
      studentName: 'Alex',
      courseContent: 'TypeScript fundamentals',
      performance: 'Consistent participation',
      strengths: 'Curious and prepared',
      improvements: 'More practice with generics',
    });

    expect(translation.output).toHaveProperty('translation');
    expect(review.output).toHaveProperty('review');
  });

  it('generates, confirms, and reloads a custom AgentDefinition', async () => {
    const storage = new MemoryStorageAdapter();
    const service = createDemoAgentPlatformService(storage);
    await service.initialize();

    const draft = await service.generateAgent(
      '根据学生姓名、课程内容、课堂表现、优点和需要改进的地方，生成一份专业的英文课程评价。',
    );

    expect(draft.preview.inputFields.map((field) => field.name)).toEqual([
      'studentName',
      'courseContent',
      'performance',
      'strengths',
      'improvements',
    ]);

    const saved = await service.confirmAgent(draft);
    expect(saved.metadata.name).toContain('Course Review');

    const reloaded = createDemoAgentPlatformService(storage);
    const agentsAfterRestart = await reloaded.initialize();
    expect(agentsAfterRestart.some((agent) => agent.id === saved.id)).toBe(true);
  });

  it('deletes a user Agent without deleting built-in Agents', async () => {
    const storage = new MemoryStorageAdapter();
    const service = createDemoAgentPlatformService(storage);
    await service.initialize();
    const draft = await service.generateAgent('Create a text summary Agent.');
    const saved = await service.confirmAgent(draft);

    await service.deleteAgent(saved.id, saved.version);
    const agents = await service.listAgents();

    expect(agents.some((agent) => agent.id === saved.id)).toBe(false);
    expect(agents.some((agent) => agent.id === 'builtin.translation')).toBe(true);
  });
});
