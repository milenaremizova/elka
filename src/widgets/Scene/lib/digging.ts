import { DOG_SPRITES, GIFT } from '../model/sprites';
import type { Painter } from './Painter';

/** Сколько кадров такса копает и сколько подарок взлетает. */
const DIG_TICKS = 150;
const RISE_TICKS = 34;
/** Когда подарок уже наверху. 60 кадров в секунду. */
export const GIFT_READY_MS = ((DIG_TICKS + RISE_TICKS) / 60) * 1000;

const HOLE_X = 113;
const HOLE_Y = 312;
const DOG_Y = 268;
const GRAVITY = 0.13;

interface Clod {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
}

export class Digging {
  private clods: Clod[] = [];

  draw(painter: Painter, tick: number): void {
    const isDigging = tick < DIG_TICKS;
    drawHole(painter, Math.min(1, tick / 120));

    if (isDigging) {
      const step = Math.floor(tick / 4) % 2;
      painter.sprite(DOG_SPRITES.dig[step], 0, DOG_Y - step);
      if (tick % 2 === 0) this.clods.push(createClod(), createClod());
    } else {
      painter.sprite(DOG_SPRITES.happy[Math.floor(tick / 8) % 2], 0, DOG_Y);
    }

    this.drawClods(painter);
    if (!isDigging) drawGift(painter, tick - DIG_TICKS);
  }

  private drawClods(painter: Painter): void {
    this.clods.forEach((clod) => {
      clod.x += clod.vx;
      clod.y += clod.vy;
      clod.vy += GRAVITY;
      painter.pixel('#b9c8f2', clod.x, clod.y + 1, clod.size, clod.size);
      painter.pixel('#ffffff', clod.x, clod.y, clod.size, clod.size);
    });
    this.clods = this.clods.filter((clod) => clod.y < 334);
  }
}

function createClod(): Clod {
  return {
    x: HOLE_X - 5,
    y: HOLE_Y,
    vx: -(0.4 + Math.random() * 2.2),
    vy: -(1.4 + Math.random() * 2.2),
    size: 1 + Math.floor(Math.random() * 3),
  };
}

/** progress от 0 до 1: яма растёт, пока такса копает. */
function drawHole(painter: Painter, progress: number): void {
  const halfWidth = Math.round(3 + progress * 9);
  const halfHeight = Math.round(2 + progress * 7);

  for (let row = -halfHeight; row <= halfHeight; row++) {
    const part = Math.sqrt(1 - (row * row) / (halfHeight * halfHeight + 0.01));
    const half = Math.round(halfWidth * part);
    const color =
      row < -halfHeight * 0.3 ? '#4a5aa6' : row < halfHeight * 0.4 ? '#6b7cc6' : '#93a5e0';
    painter.pixel(color, HOLE_X - half, HOLE_Y + row, half * 2, 1);
  }
}

function drawGift(painter: Painter, tick: number): void {
  const progress = Math.min(1, tick / RISE_TICKS);
  // в начале быстро, к концу плавно
  const eased = 1 - Math.pow(1 - progress, 3);
  const x = HOLE_X - 8 * eased;
  const y = HOLE_Y - 4 - 92 * eased;

  for (let i = 0; i < 16; i++) {
    const angle = (i * Math.PI) / 8 + tick / 90;
    const length = (i % 2 ? 9 : 17) * eased;
    for (let r = 26; r < 26 + length; r += 2) {
      const color = r < 32 ? '#fff3b8' : r < 38 ? '#ffc640' : '#a8763a';
      painter.pixel(color, x + Math.cos(angle) * r, y + Math.sin(angle) * r, 2, 2);
    }
  }

  painter.sprite(GIFT, x - 19, y - 20 + Math.round(Math.sin(tick / 12)));
}
