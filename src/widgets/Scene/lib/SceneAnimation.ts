import type { Ball } from '@/entities/ball';
import { isReducedMotion } from '@/shared/lib';

import { getLayout, GROUND_Y, type Layout } from '../model/geometry';
import type { SceneBall, SceneMode } from '../model/types';
import { drawBall, drawMyBallFrame, findBall, getToySize, pushBall, updateBalls } from './balls';
import { Digging } from './digging';
import { drawDog, isDog } from './dog';
import { Fireworks } from './Fireworks';
import { drawLitGarland, drawQuietGarland } from './garland';
import type { SceneImages } from './images';
import { Painter } from './Painter';
import { createSnow, drawSnow, type Area } from './snow';
import { drawTreeStar } from './star';
import { createStars, drawStars } from './stars';

/** Сцена считается в кадрах: 60 в секунду на любом экране. */
const TICK_MS = 1000 / 60;
/** Кадр, где ёлка уже горит: его показываем, если анимации отключены или зажжение уже видели. */
const STILL_TICK = 400;

// зажжение: сначала снизу вверх бегут огоньки, потом вспыхивает звезда и начинается салют
const STAR_LIT_AT = 96;
const FIREWORKS_AT = 110;
const FIREWORKS_BURSTS = 27;

/** Ветер раз в несколько секунд сам качает случайный шар. */
const WIND_EVERY = 160;

// если экран больше фона, края продолжаем тем же цветом
const SKY_COLOR = '#0d1236';
const SNOW_COLOR = '#aebaea';

export class SceneAnimation {
  private readonly canvas: HTMLCanvasElement;
  private readonly context: CanvasRenderingContext2D;
  private readonly images: SceneImages;
  private readonly mode: SceneMode;
  private readonly painter: Painter;
  private readonly isStill = isReducedMotion();
  private readonly fireworks = new Fireworks();
  private readonly digging = new Digging();
  private readonly stars;

  private layout: Layout = getLayout(390, 844, 1);
  private area: Area = { left: 0, top: 0, width: 0, height: 0 };
  private snow = createSnow(this.area);
  private balls: SceneBall[] = [];
  private mySlot: number | null = null;
  private tick = 0;
  private lastTime = 0;
  private frameId = 0;

  constructor(
    canvas: HTMLCanvasElement,
    images: SceneImages,
    mode: SceneMode,
    isAlreadyLit = false,
  ) {
    const context = canvas.getContext('2d');
    if (context === null) throw new Error('Браузер не умеет рисовать на canvas');

    this.canvas = canvas;
    this.context = context;
    this.images = images;
    this.mode = mode;
    this.painter = new Painter(context, images.sprites);
    this.stars = createStars(mode);
    if (this.isStill || isAlreadyLit) this.tick = STILL_TICK;
  }

  setBalls(balls: Ball[], mySlot: number | null): void {
    this.balls = updateBalls(this.balls, balls);
    this.mySlot = mySlot;
    if (this.isStill) this.draw();
  }

  /** Подгоняет сцену под размер экрана. */
  resize(width: number, height: number): void {
    this.layout = getLayout(width, height, window.devicePixelRatio);
    const { columns, rows, scale, left, top } = this.layout;

    this.canvas.width = columns;
    this.canvas.height = rows;
    this.canvas.style.width = `${columns * scale}px`;
    this.canvas.style.height = `${rows * scale}px`;

    this.area = { left, top, width: columns, height: rows };
    this.snow = createSnow(this.area);
    this.draw();
  }

  start(): void {
    if (this.isStill) return;
    this.lastTime = performance.now();
    this.frameId = requestAnimationFrame(this.handleFrame);
  }

  stop(): void {
    cancelAnimationFrame(this.frameId);
  }

  /** Палец или мышка провели по ёлке: ближайший шар качнулся в ту же сторону. */
  push(clientX: number, clientY: number, direction: number): void {
    const { x, y } = this.toScene(clientX, clientY);
    const ball = findBall(this.balls, x, y, getToySize(this.balls.length) + 5);
    if (ball) pushBall(ball, direction, this.tick);
  }

  /** На что нажали: место шара, такса или ничего. */
  findTarget(clientX: number, clientY: number): number | 'dog' | null {
    const { x, y } = this.toScene(clientX, clientY);
    if (isDog(x, y)) return 'dog';
    return findBall(this.balls, x, y, 14)?.slot ?? null;
  }

  launchFireworks(bursts: number): void {
    if (!this.isStill) this.fireworks.launch(bursts);
  }

  private toScene(clientX: number, clientY: number): { x: number; y: number } {
    const box = this.canvas.getBoundingClientRect();
    const { scale, left, top } = this.layout;
    return {
      x: (clientX - box.left) / scale + left,
      y: (clientY - box.top) / scale + top,
    };
  }

  private readonly handleFrame = (time: number): void => {
    // после свёрнутой вкладки не догоняем пропущенное
    const passed = Math.min(5, Math.floor((time - this.lastTime) / TICK_MS + 0.1));
    if (passed > 0) {
      this.lastTime = time;
      for (let i = 0; i < passed; i++) this.nextTick();
      this.draw();
    }
    this.frameId = requestAnimationFrame(this.handleFrame);
  };

  private nextTick(): void {
    this.tick++;

    if (this.mode === 'lit' && this.tick === FIREWORKS_AT) {
      this.launchFireworks(FIREWORKS_BURSTS);
    }
    if (this.tick % WIND_EVERY === 30 && this.balls.length > 0) {
      const ball = this.balls[Math.floor(Math.random() * this.balls.length)];
      pushBall(ball, Math.random() < 0.5 ? -1 : 1, this.tick);
    }
  }

  private draw(): void {
    const { columns, rows, left, top } = this.layout;
    this.context.imageSmoothingEnabled = false;
    this.context.setTransform(1, 0, 0, 1, 0, 0);
    // дальше рисуем в координатах макета
    this.context.translate(-left, -top);
    this.painter.pixel(SKY_COLOR, left, top, columns, rows);
    this.painter.pixel(SNOW_COLOR, left, GROUND_Y, columns, rows);

    if (this.mode === 'sky') this.painter.background(this.images.sky);
    if (this.mode === 'dig') this.painter.background(this.images.dig);
    if (this.mode === 'tree' || this.mode === 'lit') this.drawTreeBackground();

    drawStars(this.painter, this.stars, this.tick);

    if (this.mode === 'dig') this.digging.draw(this.painter, this.tick);
    if (this.mode === 'tree' || this.mode === 'lit') this.drawTree();

    this.fireworks.draw(this.painter);
    drawSnow(this.painter, this.snow, this.area, this.tick);
  }

  private drawTreeBackground(): void {
    this.painter.background(this.images.tree);
    if (this.mode === 'tree' || this.tick < STAR_LIT_AT) return;

    const opacity = Math.min(1, (this.tick - STAR_LIT_AT) / 30);
    this.painter.withOpacity(opacity, () => this.painter.background(this.images.treeLit));
  }

  private drawTree(): void {
    const isLit = this.mode === 'lit';
    if (isLit) drawLitGarland(this.painter, this.tick);
    else drawQuietGarland(this.painter, this.tick);
    drawTreeStar(this.painter, isLit && this.tick >= STAR_LIT_AT, this.tick);

    const size = getToySize(this.balls.length);
    this.balls.forEach((ball) => {
      if (!isLit && ball.slot === this.mySlot) drawMyBallFrame(this.painter, ball, this.tick);
      drawBall(this.painter, ball, size, this.tick);
    });

    drawDog(this.painter, this.tick);
  }
}
