import { randomInt } from 'node:crypto';

export type ShuffleFn = <T>(items: readonly T[]) => T[];

/** Тасование Фишера-Йетса. randomInt вместо Math.random: результат нельзя предсказать. */
export const shuffle: ShuffleFn = (items) => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
};
