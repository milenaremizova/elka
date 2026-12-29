import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';

import type { Ball } from '@/entities/ball';

import { loadSceneImages } from '../lib/images';
import { SceneAnimation } from '../lib/SceneAnimation';
import type { SceneMode } from '../model/types';
import styles from './Scene.module.scss';

const DOG_FIREWORKS = 3;
const NO_BALLS: Ball[] = [];

interface Props {
  mode: SceneMode;
  /** Для mode="lit": ёлка уже горит, зажжение и салют не показываем. */
  isAlreadyLit?: boolean;
  balls?: Ball[];
  mySlot?: number | null;
  onBallClick?: (slot: number) => void;
  onDogClick?: () => void;
}

/** Живая картинка на весь экран: ёлка, такса, снег. Содержимое страницы лежит поверх неё. */
export function Scene({
  mode,
  isAlreadyLit = false,
  balls = NO_BALLS,
  mySlot = null,
  onBallClick,
  onDogClick,
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [scene, setScene] = useState<SceneAnimation | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    const box = canvas?.parentElement;
    if (!canvas || !box) return;

    let animation: SceneAnimation | null = null;
    let cancelled = false;
    const observer = new ResizeObserver(() => {
      animation?.resize(box.clientWidth, box.clientHeight);
    });

    loadSceneImages()
      .then((images) => {
        if (cancelled) return;
        animation = new SceneAnimation(canvas, images, mode, isAlreadyLit);
        observer.observe(box);
        animation.start();
        setScene(animation);
      })
      .catch((error) => console.error(error));

    return () => {
      cancelled = true;
      observer.disconnect();
      animation?.stop();
    };
  }, [mode, isAlreadyLit]);

  useEffect(() => {
    scene?.setBalls(balls, mySlot);
  }, [scene, balls, mySlot]);

  function handlePointerMove(e: PointerEvent) {
    scene?.push(e.clientX, e.clientY, e.movementX < 0 ? -1 : 1);
  }

  function handleClick(e: MouseEvent) {
    const target = scene?.findTarget(e.clientX, e.clientY) ?? null;
    if (target === 'dog') {
      scene?.launchFireworks(DOG_FIREWORKS);
      onDogClick?.();
    } else if (target !== null) {
      onBallClick?.(target);
    }
  }

  return (
    <div className={styles.scene} aria-hidden="true">
      <canvas
        ref={ref}
        className={styles.canvas}
        onPointerMove={handlePointerMove}
        onClick={handleClick}
      />
    </div>
  );
}
