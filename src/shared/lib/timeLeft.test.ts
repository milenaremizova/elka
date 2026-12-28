import { describe, expect, it } from 'vitest';

import { timeLeft } from './timeLeft';

describe('timeLeft', () => {
  it('раскладывает время на дни, часы, минуты и секунды', () => {
    const ms = ((3 * 24 + 4) * 60 * 60 + 12 * 60 + 48) * 1000 + 500;

    expect(timeLeft(ms)).toEqual({ days: 3, hours: 4, minutes: 12, seconds: 48 });
  });

  it('после зажжения показывает нули, а не минус', () => {
    expect(timeLeft(-5000)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
});
