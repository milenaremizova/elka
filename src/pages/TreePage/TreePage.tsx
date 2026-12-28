import { useEffect, useState } from 'react';

import type { Tree } from '@/entities/tree';
import { plural } from '@/shared/lib';
import { Button } from '@/shared/ui/Button';
import { Countdown } from '@/shared/ui/Countdown';
import { ScreenTitle } from '@/shared/ui/ScreenTitle';
import { Toast } from '@/shared/ui/Toast';
import { Scene } from '@/widgets/Scene';

import styles from './TreePage.module.scss';

const TOAST_MS = 4000;

interface Props {
  tree: Tree;
  /** Сколько миллисекунд до зажжения. */
  left: number;
  onHang: () => void;
  onOpenGift: () => void;
  /** Без места - читать по порядку. */
  onRead: (slot?: number) => void;
}

export function TreePage({ tree, left, onHang, onOpenGift, onRead }: Props) {
  const { balls, mySlot, isFull } = tree;
  const [isToastShown, setIsToastShown] = useState(false);

  const count = balls.length;
  const isEmpty = count === 0;
  const hasMyBall = mySlot !== null;

  useEffect(() => {
    if (!isToastShown) return;
    const timer = setTimeout(() => setIsToastShown(false), TOAST_MS);
    return () => clearTimeout(timer);
  }, [isToastShown]);

  function renderHeader() {
    const balloons = `${count} ${plural(count, ['шар', 'шара', 'шаров'])}`;

    if (hasMyBall) {
      return (
        <>
          <ScreenTitle title="Твой шар на ёлке!" />
          <Countdown left={left} />
          <p className={styles.hint}>он в жёлтой рамке и участвует в розыгрыше</p>
        </>
      );
    }
    if (isFull) {
      return (
        <>
          <ScreenTitle title="Ёлка полная!" />
          <Countdown left={left} />
          <p className={styles.hint}>
            свободных веточек не осталось, но читать пожелания всё ещё можно
          </p>
        </>
      );
    }
    if (isEmpty) {
      return (
        <ScreenTitle
          title="Нарядим ёлку?"
          lead="Повесь первый шар с пожеланием, а такса откопает тебе подарок"
        />
      );
    }
    return (
      <>
        <ScreenTitle title={`На ёлке ${balloons}`} />
        <Countdown left={left} />
        <p className={styles.hint}>проведи по шарам, и они качнутся</p>
      </>
    );
  }

  function renderActions() {
    if (hasMyBall) {
      return (
        <>
          <div className={styles.row}>
            <Button variant="secondary" icon="pencil" onClick={onHang}>
              Исправить
            </Button>
            <Button variant="secondary" icon="gift" onClick={onOpenGift}>
              Мой подарок
            </Button>
          </div>
          <Button icon="letter" snowy onClick={() => onRead()}>
            Читать пожелания
          </Button>
        </>
      );
    }
    if (isFull) {
      return (
        <Button icon="letter" snowy onClick={() => onRead()}>
          Читать по порядку
        </Button>
      );
    }
    if (isEmpty) {
      return (
        <>
          <Countdown left={left} view="cells" />
          <Button icon="ball" snowy onClick={onHang}>
            Повесить первый шар
          </Button>
        </>
      );
    }
    return (
      <>
        <Button variant="secondary" icon="letter" onClick={() => onRead()}>
          Читать пожелания
        </Button>
        <Button icon="ball" snowy onClick={onHang}>
          Повесить свой шар
        </Button>
      </>
    );
  }

  return (
    <main className={styles.page}>
      <Scene
        mode="tree"
        balls={balls}
        mySlot={mySlot}
        onBallClick={onRead}
        onDogClick={() => setIsToastShown(true)}
      />
      <div className={styles.header}>{renderHeader()}</div>
      <div className={styles.actions}>
        {isToastShown && (
          <Toast className={styles.toast}>такса не ошибается: у тебя всё получится</Toast>
        )}
        {renderActions()}
      </div>
    </main>
  );
}
