import { describe, expect, it } from 'vitest';

import { AgentDefinitionValidator } from './index';

describe('Agent Builder safety boundary', () => {
  it('rejects generated executable code fields', () => {
    const result = new AgentDefinitionValidator().validate({ code: 'eval("unsafe")' });

    expect(result.valid).toBe(false);
    expect(result.errors.join(' ')).toContain('executable code');
  });
});
