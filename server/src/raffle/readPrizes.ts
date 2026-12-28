import { existsSync, readFileSync } from 'node:fs';

import type { Prize } from './PrizeRepository.ts';

/** Читает prizes.json. Первые в списке достанутся первыми, если участников меньше, чем призов. */
export function readPrizes(file: string): Prize[] {
  if (!existsSync(file)) throw new Error(`Нет файла с призами: ${file}`);

  const parsed: unknown = JSON.parse(readFileSync(file, 'utf8'));
  if (!Array.isArray(parsed) || parsed.length === 0 || !parsed.every(isPrize)) {
    throw new Error(`${file}: нужен список вида [{ "title": "...", "secret": "..." }]`);
  }
  return parsed;
}

function isPrize(value: unknown): value is Prize {
  if (typeof value !== 'object' || value === null) return false;
  const prize = value as Record<string, unknown>;
  return typeof prize.title === 'string' && typeof prize.secret === 'string';
}
