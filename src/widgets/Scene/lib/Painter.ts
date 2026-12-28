import { BACKGROUND_LEFT, BACKGROUND_TOP } from '../model/geometry';
import type { SpriteRect } from '../model/sprites';

/** Кисть: рисует на canvas целыми пикселями, без размытых краёв. */
export class Painter {
  private readonly context: CanvasRenderingContext2D;
  private readonly sprites: HTMLImageElement;

  constructor(context: CanvasRenderingContext2D, sprites: HTMLImageElement) {
    this.context = context;
    this.sprites = sprites;
  }

  pixel(color: string, x: number, y: number, width = 1, height = 1): void {
    this.context.fillStyle = color;
    this.context.fillRect(Math.round(x), Math.round(y), width, height);
  }

  background(image: HTMLImageElement): void {
    this.context.drawImage(image, -BACKGROUND_LEFT, -BACKGROUND_TOP);
  }

  sprite([left, top, width, height]: SpriteRect, x: number, y: number): void {
    this.context.drawImage(
      this.sprites,
      left,
      top,
      width,
      height,
      Math.round(x),
      Math.round(y),
      width,
      height,
    );
  }

  /** Спрайт, который висит на петельке: каждый ряд ниже сдвинут чуть сильнее. */
  hangingSprite([left, top, width, height]: SpriteRect, x: number, y: number, lean: number): void {
    for (let row = 0; row < height; row++) {
      const shift = (lean * row) / height;
      this.sprite([left, top + row, width, 1], x + Math.round(shift), y + row);
    }
  }

  /** Всё, что нарисовано внутри draw, будет полупрозрачным. */
  withOpacity(opacity: number, draw: () => void): void {
    this.context.globalAlpha = opacity;
    draw();
    this.context.globalAlpha = 1;
  }
}
