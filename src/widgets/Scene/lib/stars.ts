import { CENTER_X } from '../model/geometry';
import type { SceneMode } from '../model/types';
import type { Painter } from './Painter';

const STARS = 130;

interface Star {
  x: number;
  y: number;
  phase: number;
  isBig: boolean;
}

export function createStars(mode: SceneMode): Star[] {
  return Array.from({ length: STARS }, (_, i) => ({
    x: Math.floor(Math.random() * 480) - 142,
    y: Math.floor(78 + Math.random() * 130),
    phase: Math.random() * Math.PI * 2,
    isBig: i % 9 === 0,
  })).filter((star) => !isBehind(star, mode));
}

/** Звёзды не должны просвечивать сквозь ёлку, луну и созвездие таксы. */
function isBehind({ x, y }: Star, mode: SceneMode): boolean {
  if (mode === 'dig') {
    const isMoon = Math.hypot(x - 150, y - 128) < 26;
    const isConstellation = x > 14 && x < 126 && y > 88 && y < 142;
    return isMoon || isConstellation || y > 170;
  }
  if (mode === 'sky') return false;

  const isTree = Math.abs(x - CENTER_X) < 14 + Math.max(0, y - 82) * 0.6;
  const isMoon = Math.hypot(x - 27, y - 112) < 20;
  return isTree || isMoon;
}

export function drawStars(painter: Painter, stars: Star[], tick: number): void {
  stars.forEach(({ x, y, phase, isBig }) => {
    const glow = Math.sin(tick / 34 + phase);

    if (isBig && glow > -0.2) {
      painter.pixel('#8f9be2', x - 1, y, 3, 1);
      painter.pixel('#8f9be2', x, y - 1, 1, 3);
      painter.pixel('#ffffff', x, y);
      return;
    }

    painter.pixel(glow > 0.3 ? '#ffffff' : glow > -0.5 ? '#a9b4ee' : '#5b69b4', x, y);
  });
}
