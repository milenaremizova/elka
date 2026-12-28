import { describe, expect, it } from 'vitest';

import { plural } from './plural';

describe('plural', () => {
  it.each([
    [1, 'шар'],
    [2, 'шара'],
    [5, 'шаров'],
    [11, 'шаров'],
    [12, 'шаров'],
    [21, 'шар'],
    [22, 'шара'],
    [100, 'шаров'],
  ])('%i → %s', (n, expected) => {
    expect(plural(n, ['шар', 'шара', 'шаров'])).toBe(expected);
  });
});
