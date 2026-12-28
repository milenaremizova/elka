import { describe, expect, it } from 'vitest';

import { formatLightDate } from './formatLightDate';

describe('formatLightDate', () => {
  it('показывает московское время, в каком бы поясе ни был человек', () => {
    expect(formatLightDate(Date.parse('2026-12-31T15:00:00Z'))).toBe('31 декабря в 18:00');
  });
});
