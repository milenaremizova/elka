import type { Tree } from '@/entities/tree';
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
  const { balls, mySlot, result } = tree;

  function renderResult() {
    if (result) {
      return <ResultCard result={result} onRead={() => onRead()} onOpenGift={onOpenGift} />;
    }
    if (mySlot !== null) {
      return (
        <Panel className={styles.waiting}>
          <Spinner label="Идёт розыгрыш" className={styles.spinner} />
          <p>такса выбирает, кому какой подарок</p>
        </Panel>
      );
    }
    return (
      balls.length > 0 && (
        <Button icon="letter" snowy onClick={() => onRead()}>
          Читать пожелания
        </Button>
      )
    );
  }

  return (
    <main className={styles.page}>
      <Scene mode="lit" balls={balls} mySlot={mySlot} onBallClick={onRead} />
      <ScreenTitle title="Мы зажгли ёлку!" lead="с Новым годом ★" tone="gold" />
      <div className={styles.result}>{renderResult()}</div>
    </main>
  );
}
