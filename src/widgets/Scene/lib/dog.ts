import { DOG_SPRITES } from '../model/sprites';
import type { Painter } from './Painter';

const DOG_X = 118;
const DOG_Y = 319;
const DOG_WIDTH = 56;
const DOG_HEIGHT = 34;

/** Такса у ёлки: виляет хвостом и иногда жмурится. */
export function drawDog(painter: Painter, tick: number): void {
  painter.withOpacity(0.3, () => painter.pixel('#6b79c2', DOG_X + 6, DOG_Y + 32, 44, 2));

  const isBlinking = tick % 220 > 190;
  const [left, middle, right] = DOG_SPRITES.idle;
  const wag = [left, middle, right, middle][Math.floor(tick / 8) % 4];
  painter.sprite(isBlinking ? DOG_SPRITES.blink[0] : wag, DOG_X, DOG_Y);
}

export function isDog(x: number, y: number): boolean {
  return x >= DOG_X && x <= DOG_X + DOG_WIDTH && y >= DOG_Y && y <= DOG_Y + DOG_HEIGHT;
}
