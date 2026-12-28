import { describe, expect, it } from 'vitest';

import { getLayout } from './geometry';

describe('getLayout', () => {
  it.each([
    ['большой телефон', 430, 850, 3],
    ['обычный телефон', 390, 700, 3],
    ['маленький телефон', 360, 560, 2],
    ['окно на компьютере', 480, 900, 1],
  ])('%s: пиксель рисунка занимает целое число пикселей экрана', (_, width, height, ratio) => {
    const { scale } = getLayout(width, height, ratio);

    expect(Number.isInteger(Math.round(scale * ratio * 1000) / 1000)).toBe(true);
  });

  it('ёлка помещается между заголовком и кнопками', () => {
    const { scale, top } = getLayout(390, 700, 3);

    const star = (80 - top) * scale;
    const gifts = (354 - top) * scale;

    expect(star).toBeGreaterThanOrEqual(158);
    expect(gifts).toBeLessThanOrEqual(700 - 138);
  });
});
