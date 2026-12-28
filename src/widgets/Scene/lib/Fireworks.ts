import type { Painter } from './Painter';

const SPARKS = 26; // искр в одном кольце залпа
const GRAVITY = 0.016; // насколько искру тянет вниз за кадр
const DRAG = 0.95;
const FADE = 0.014; // сколько жизни искра теряет за кадр
const PAUSE = 34; // кадров между залпами

// искра светлая, пока живая, и темнеет, когда гаснет
type SparkColors = [string, string, string];

const GOLD: SparkColors = ['#fff6c8', '#ffc640', '#a8602a'];
const COLORS: SparkColors[] = [
  GOLD,
  ['#ffe0e6', '#ff5f78', '#8c1f5a'],
  ['#ffffff', '#8fd0ff', '#3f5ccb'],
  ['#efffe8', '#7af0a0', '#1f7a6a'],
];

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  colors: SparkColors;
}

export class Fireworks {
  private sparks: Spark[] = [];
  private burstsLeft = 0;
  private ticksToBurst = 0;

  launch(bursts: number): void {
    this.burstsLeft += bursts;
  }

  draw(painter: Painter): void {
    this.burstIfTime();

    this.sparks.forEach((spark) => {
      spark.vx *= DRAG;
      spark.vy = spark.vy * DRAG + GRAVITY;
      spark.x += spark.vx;
      spark.y += spark.vy;
      spark.life -= FADE;
      drawSpark(painter, spark);
    });
    this.sparks = this.sparks.filter((spark) => spark.life > 0);
  }

  private burstIfTime(): void {
    if (this.ticksToBurst > 0) this.ticksToBurst--;
    if (this.burstsLeft === 0 || this.ticksToBurst > 0) return;

    this.burstsLeft--;
    this.ticksToBurst = PAUSE;

    // залпы слева и справа от ёлки, чтобы её не закрывать
    const x = Math.random() < 0.5 ? 18 + Math.random() * 40 : 137 + Math.random() * 40;
    const y = 86 + Math.random() * 70;
    const colors = COLORS[Math.floor(Math.random() * COLORS.length)];
    for (let i = 0; i < SPARKS; i++) {
      this.sparks.push(createSpark(x, y, i, 1.9, colors), createSpark(x, y, i, 1, GOLD));
    }
  }
}

function createSpark(
  x: number,
  y: number,
  index: number,
  speed: number,
  colors: SparkColors,
): Spark {
  const angle = (index / SPARKS) * Math.PI * 2;
  const power = speed + Math.random() * 0.25;
  return { x, y, vx: Math.cos(angle) * power, vy: Math.sin(angle) * power, life: 1, colors };
}

function drawSpark(painter: Painter, { x, y, vx, vy, life, colors }: Spark): void {
  const [light, main, dark] = colors;
  const isYoung = life > 0.66;
  const color = isYoung ? light : life > 0.33 ? main : dark;
  const size = isYoung ? 2 : 1;

  painter.pixel(isYoung ? main : dark, x - vx * 2.5, y - vy * 2.5);
  painter.pixel(color, x, y, size, size);
}
