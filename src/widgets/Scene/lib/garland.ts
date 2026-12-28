import { LIGHTS } from '../model/lights';
import type { Painter } from './Painter';

interface BulbColor {
  dark: string;
  main: string;
  light: string;
}

const YELLOW: BulbColor = { dark: '#e08a1e', main: '#ffc640', light: '#fff6c8' };
const COLORS: BulbColor[] = [
  YELLOW,
  { dark: '#b01c4c', main: '#ff5f78', light: '#ffd3dc' },
  { dark: '#2a72c8', main: '#6cc4ff', light: '#e4f8ff' },
  { dark: '#1f9a5c', main: '#7af0a0', light: '#e8ffe8' },
];
const OFF: BulbColor = { dark: '#2f4d48', main: '#4d6f66', light: '#7f9f92' };

const TREE_BOTTOM = 321;

/** До зажжения тихо мерцает каждая третья лампочка. */
export function drawQuietGarland(painter: Painter, tick: number): void {
  LIGHTS.flat().forEach(([x, y], index) => {
    const isOn = (index + Math.floor(tick / 64)) % 3 === 0;
    drawBulb(painter, x, y + 1, isOn ? YELLOW : OFF, isOn);
  });
}

/** Огоньки загораются снизу вверх, а потом переливаются. */
export function drawLitGarland(painter: Painter, tick: number): void {
  LIGHTS.flat().forEach(([x, y], index) => {
    const litAt = 14 + (TREE_BOTTOM - y) * 0.34 + (index % 3) * 3;
    const isJustLit = tick < litAt + 40;
    const isTwinkling = Math.floor((tick + index * 13) / 16) % 4 !== 0;
    const isOn = tick > litAt && (isJustLit || isTwinkling);
    drawBulb(painter, x, y + 1, isOn ? COLORS[index % COLORS.length] : OFF, isOn);
  });
}

function drawBulb(painter: Painter, x: number, y: number, color: BulbColor, isOn: boolean): void {
  if (isOn) {
    painter.withOpacity(0.22, () => {
      painter.pixel(color.main, x - 3, y - 1, 8, 6);
      painter.pixel(color.main, x - 2, y - 2, 6, 8);
    });
    painter.withOpacity(0.4, () => painter.pixel(color.main, x - 1, y - 1, 4, 6));
  }

  painter.pixel('#06201c', x, y - 1, 2, 1);
  painter.pixel(color.main, x, y, 2, 3);
  painter.pixel(color.light, x, y, 1, 2);
  painter.pixel(color.dark, x + 1, y + 2);
}
