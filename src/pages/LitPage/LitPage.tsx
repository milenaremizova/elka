import { useEffect, useState } from 'react';

import { rememberIgnition, wasIgnitionSeen, type Tree } from '@/entities/tree';
import { Button } from '@/shared/ui/Button';
import { Panel } from '@/shared/ui/Panel';
import { ScreenTitle } from '@/shared/ui/ScreenTitle';
import { Spinner } from '@/shared/ui/Spinner';
import { ResultCard } from '@/widgets/ResultCard';
import { Scene } from '@/widgets/Scene';

import styles from './LitPage.module.scss';

interface Props {
  tree: Tree;
  onOpenGift: () => void;
  /** Без места - читать по порядку. */
  onRead: (slot?: number) => void;
}

export function LitPage({ tree, onOpenGift, onRead }: Props) {
  const { balls, mySlot, result, stickersUrl, lightAt } = tree;
  const [isAlreadyLit] = useState(() => wasIgnitionSeen(lightAt));
  /** auto - карточка появилась сама, при первом зажжении она ждёт салют. */
  const [card, setCard] = useState<'auto' | 'open' | 'closed'>('auto');

  useEffect(() => rememberIgnition(lightAt), [lightAt]);

  function handleReadAll() {
    setCard('closed');
    onRead();
  }

  function renderActions() {
    if (mySlot !== null && result === null) {
      return (
        <Panel className={styles.waiting}>
          <Spinner label="Идёт розыгрыш" className={styles.spinner} />
          <p>такса выбирает, кому какой подарок</p>
        </Panel>
      );
    }
    if (result && card !== 'closed') {
      return (
        <ResultCard
          result={result}
          isDelayed={card === 'auto' && !isAlreadyLit}
          onRead={handleReadAll}
          onClose={() => setCard('closed')}
        />
      );
    }
    return (
      <>
        {result && (
          <div className={styles.row}>
            <Button
              variant="secondary"
              icon={result.kind === 'prize' ? 'gift' : 'letter'}
              onClick={() => setCard('open')}
            >
              {result.kind === 'prize' ? 'Мой приз' : 'От таксы'}
            </Button>
            <Button variant="secondary" icon="mitten" onClick={onOpenGift}>
              {stickersUrl ? 'Стикеры' : 'Подарок'}
            </Button>
          </div>
        )}
        {balls.length > 0 && (
          <Button icon="letter" snowy onClick={handleReadAll}>
            Читать пожелания
          </Button>
        )}
      </>
    );
  }

  return (
    <main className={styles.page}>
      <Scene
        mode="lit"
        isAlreadyLit={isAlreadyLit}
        balls={balls}
        mySlot={mySlot}
        onBallClick={onRead}
      />
      <ScreenTitle title="Мы зажгли ёлку!" lead="с Новым годом ★" tone="gold" />
      <div className={styles.actions}>{renderActions()}</div>
    </main>
  );
}
