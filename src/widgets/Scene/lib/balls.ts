import type { Ball } from '@/entities/ball';

import { SLOTS } from '../model/slots';
import { TOY_SPRITES, type ToySize } from '../model/sprites';
import type { SceneBall } from '../model/types';
import type { Painter } from './Painter';

/** Сколько кадров шар качается после толчка. */
const SWING_TICKS = 130;
const SWING_POWER = 6;

/** Чем теснее на ёлке, тем мельче шары. Места при этом не меняются. */
export function getToySize(count: number): ToySize {
  if (count <= 12) return 9;
  if (count <= 26) return 7;
  if (count <= 46) return 6;
  return 5;
}

/** Обновляет шары на сцене. Те, что уже висели, продолжают качаться. */
export function updateBalls(current: SceneBall[], balls: Ball[]): SceneBall[] {
  return (
    balls
      .filter(({ slot }) => slot < SLOTS.length)
      .map(({ slot, kind }) => {
        const old = current.find((ball) => ball.slot === slot);
        const [x, y] = SLOTS[slot];
        return {
          slot,
          kind,
          x,
          y,
          pushedAt: old?.pushedAt ?? -SWING_TICKS,
          direction: old?.direction ?? 1,
        };
      })
      // нижние рисуем последними: их петелька ложится поверх верхних
      .sort((a, b) => a.y - b.y)
  );
}

export function pushBall(ball: SceneBall, direction: number, tick: number): void {
  if (tick - ball.pushedAt < SWING_TICKS) return;
  ball.pushedAt = tick;
  ball.direction = direction;
}

/** Ближайший к точке шар, но не дальше reach. */
export function findBall(
  balls: SceneBall[],
  x: number,
  y: number,
  reach: number,
): SceneBall | null {
  let closest: SceneBall | null = null;
  let distance = reach;

  balls.forEach((ball) => {
    const next = Math.hypot(ball.x - x, ball.y - y);
    if (next < distance) {
      closest = ball;
      distance = next;
    }
  });

  return closest;
}

export function drawBall(painter: Painter, ball: SceneBall, size: ToySize, tick: number): void {
  const sprite = TOY_SPRITES[size][ball.kind];
  const [, , width, height] = sprite;
  const x = ball.x - Math.floor(width / 2);
  const y = ball.y - size - 1;

  // тень на ветках
  painter.withOpacity(0.35, () => {
    painter.pixel('#04140f', x + 3, y + height - 1, width - 5, 2);
    painter.pixel('#04140f', x + width - 1, y + size + 2, 1, height - size - 5);
  });

  const lean = getLean(ball, tick);
  if (Math.round(lean) === 0) painter.sprite(sprite, x, y);
  else painter.hangingSprite(sprite, x, y, lean);
}

/** Качание: туда-обратно, с каждым разом слабее. */
function getLean({ pushedAt, direction }: SceneBall, tick: number): number {
  const age = tick - pushedAt;
  if (age >= SWING_TICKS) return 0;
  return direction * SWING_POWER * Math.exp(-age / 45) * Math.sin(age / 9);
}

/** Жёлтая рамка вокруг моего шара. */
export function drawMyBallFrame(painter: Painter, { x, y }: SceneBall, tick: number): void {
  const blink = Math.floor(tick / 16) % 2;

  painter.withOpacity(blink ? 0.38 : 0.22, () => {
    painter.pixel('#ffe066', x - 13, y - 6, 27, 17);
    painter.pixel('#ffe066', x - 9, y - 11, 19, 27);
    painter.pixel('#ffe066', x - 11, y - 9, 23, 23);
  });

  const reach = 15 + blink;
  for (const sideX of [-1, 1]) {
    for (const sideY of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        painter.pixel('#ffe066', x + sideX * (reach - i), y + 2 + sideY * reach);
        painter.pixel('#ffe066', x + sideX * reach, y + 2 + sideY * (reach - i));
      }
    }
  }
}
