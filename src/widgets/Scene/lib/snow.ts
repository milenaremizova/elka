import type { Painter } from './Painter';

const FLAKES = 95;
/** Верх экрана, где стоит заголовок: снег там темнее, чтобы не мешал читать. */
const QUIET_ZONE = 78;

interface Flake {
  x: number;
  y: number;
  speed: number;
  /** Сдвиг фазы: снежинки покачиваются вразнобой. */
  phase: number;
  look: 'far' | 'near' | 'big' | 'star';
}

export interface Area {
  left: number;
  top: number;
  width: number;
  height: number;
}

const LOOKS: Flake['look'][] = ['far', 'near', 'big'];

export function createSnow(area: Area): Flake[] {
  return Array.from({ length: FLAKES }, (_, i) => ({
    x: area.left + Math.random() * area.width,
    y: area.top + Math.random() * area.height,
    speed: 0.12 + (i % 3) * 0.13 + Math.random() * 0.08,
    phase: Math.random() * Math.PI * 2,
    look: i % 19 === 0 ? 'star' : LOOKS[i % 3],
  }));
}

export function drawSnow(painter: Painter, flakes: Flake[], area: Area, tick: number): void {
  flakes.forEach((flake) => {
    flake.y += flake.speed;
    flake.x += Math.sin(tick / 50 + flake.phase) * 0.16;

    if (flake.y > area.top + area.height + 4) {
      flake.y = area.top - 4;
      flake.x = area.left + Math.random() * area.width;
    }

    drawFlake(painter, flake);
  });
}

function drawFlake(painter: Painter, { x, y, look }: Flake): void {
  if (y < QUIET_ZONE) {
    painter.pixel('#5566b0', x, y);
    return;
  }

  if (look === 'star') {
    painter.pixel('#dfe8ff', x - 2, y, 5, 1);
    painter.pixel('#dfe8ff', x, y - 2, 1, 5);
    painter.pixel('#a9bdf0', x - 1, y - 1);
    painter.pixel('#a9bdf0', x + 1, y - 1);
    painter.pixel('#a9bdf0', x - 1, y + 1);
    painter.pixel('#a9bdf0', x + 1, y + 1);
    painter.pixel('#ffffff', x, y);
    return;
  }

  const size = look === 'big' ? 2 : 1;
  painter.pixel(look === 'far' ? '#93a5e0' : '#ffffff', x, y, size, size);
}
