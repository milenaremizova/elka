import { useState } from 'react';

import { ToyImage, type Ball } from '@/entities/ball';
import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';

import styles from './WishDialog.module.scss';

interface Props {
  balls: Ball[];
  /** С какого шара начать. null - с первого. */
  startSlot: number | null;
  mySlot: number | null;
  onClose: () => void;
}

export function WishDialog({ balls, startSlot, mySlot, onClose }: Props) {
  // список запоминаем при открытии: если на ёлке появится новый шар, счёт не собьётся
  const [list] = useState(balls);
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      balls.findIndex((ball) => ball.slot === startSlot),
    ),
  );
  const ball = list[index];

  function handleStep(step: number) {
    setIndex((current) => (current + step + list.length) % list.length);
  }

  return (
    <Dialog label="Пожелание на шаре" onClose={onClose}>
      <div className={styles.content}>
        <ToyImage kind={ball.kind} size="lg" className={styles.toy} />
        <div className={styles.text} aria-live="polite">
          <p className={styles.wish}>{ball.wish}</p>
          <p className={styles.author}>
            {ball.author}
            {ball.slot === mySlot && ' ★ это твой шар'}
          </p>
        </div>
        {list.length > 1 && (
          <div className={styles.pager}>
            <Button
              variant="secondary"
              className={styles.arrow}
              aria-label="Предыдущее пожелание"
              onClick={() => handleStep(-1)}
            >
              ‹
            </Button>
            <span className={styles.count}>
              {index + 1} из {list.length}
            </span>
            <Button
              variant="secondary"
              className={styles.arrow}
              aria-label="Следующее пожелание"
              onClick={() => handleStep(1)}
            >
              ›
            </Button>
          </div>
        )}
      </div>
    </Dialog>
  );
}
