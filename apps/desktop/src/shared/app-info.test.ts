import { describe, expect, it } from 'vitest';

import { APP_NAME, APP_TAGLINE } from './app-info';

describe('application metadata', () => {
  it('exposes the platform name and a non-empty tagline', () => {
    expect(APP_NAME).toBe('PATalking');
    expect(APP_TAGLINE.length).toBeGreaterThan(0);
  });
});
