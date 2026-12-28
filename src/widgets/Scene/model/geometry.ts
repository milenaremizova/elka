// Сцена нарисована в своих пикселях: ёлка с подарками занимает квадрат примерно 195 × 270.
// Координаты в slots.ts, lights.ts и ниже отсчитываются от левого верхнего угла макета.

/** Ширина макета: уже экран сцену не показывает. */
export const SCENE_WIDTH = 195;
export const CENTER_X = 97;

/** Фон нарисован с запасом: на столько пикселей он выходит за левый и верхний край макета. */
export const BACKGROUND_LEFT = 142;
export const BACKGROUND_TOP = 90;

/** Линия, где небо сменяется снегом. */
export const GROUND_Y = 321;

/** Верх звезды и низ подарков: эта часть всегда видна между заголовком и кнопками. */
const CONTENT_TOP = 80;
const CONTENT_BOTTOM = 354;

/** Сколько места на экране занимают заголовок и кнопки, в обычных пикселях. */
const HEADER = 160;
const FOOTER = 140;

export interface Layout {
  /** Во сколько раз увеличен один пиксель рисунка. */
  scale: number;
  columns: number;
  rows: number;
  /** Точка макета, которая попадает в левый верхний угол экрана. */
  left: number;
  top: number;
}

/**
 * Подбирает масштаб под экран. Он округлён так, чтобы пиксель рисунка занимал
 * целое число пикселей экрана: иначе квадратики получились бы разного размера.
 */
export function getLayout(width: number, height: number, pixelRatio: number): Layout {
  const contentHeight = CONTENT_BOTTOM - CONTENT_TOP;
  const fit = Math.min(width / SCENE_WIDTH, (height - HEADER - FOOTER) / contentHeight);
  const scale = Math.max(1, Math.floor(fit * pixelRatio) / pixelRatio);

  const columns = Math.ceil(width / scale);
  const rows = Math.ceil(height / scale);

  // на высоком экране остаётся лишнее место: делим его поровну сверху и снизу
  const spare = Math.max(0, height - HEADER - FOOTER - contentHeight * scale);
  return {
    scale,
    columns,
    rows,
    left: Math.round(CENTER_X - columns / 2),
    top: Math.round(CONTENT_TOP - (HEADER + spare / 2) / scale),
  };
}
