import { CENTER_X } from '../model/geometry';
import { STAR_OFF, STAR_ON } from '../model/sprites';
import type { Painter } from './Painter';

const STAR_Y = 95;
const RAYS = 12;

export function drawTreeStar(painter: Painter, isOn: boolean, tick: number): void {
  if (isOn) drawRays(painter, tick);
  painter.sprite(isOn ? STAR_ON : STAR_OFF, CENTER_X - 13, STAR_Y - 14);
}

/** Каждый третий луч длинный, остальные короткие и пунктирные. */
function drawRays(painter: Painter, tick: number): void {
  const wave = Math.floor(tick / 9) % 4;

  for (let i = 0; i < RAYS; i++) {
    const angle = (i * Math.PI * 2) / RAYS;
    const isLong = i % 3 === 0;
    const start = isLong ? 19 : 17;
    const end = start + (isLong ? 9 : 4) + ((i + wave) % 3);

    for (let r = start; r < end; r++) {
      if (!isLong && r % 2 === 0) continue;
      const color = r < start + 3 ? '#fff3b8' : r < start + 7 ? '#ffc640' : '#a8763a';
      painter.pixel(color, CENTER_X + Math.cos(angle) * r, STAR_Y + Math.sin(angle) * r);
    }
  }
}
