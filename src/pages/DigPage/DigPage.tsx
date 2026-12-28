import { useEffect, useState } from 'react';

import { isReducedMotion } from '@/shared/lib';
import { Button } from '@/shared/ui/Button';
import { ScreenTitle } from '@/shared/ui/ScreenTitle';
import { GIFT_READY_MS, Scene } from '@/widgets/Scene';

import styles from './DigPage.module.scss';

interface Props {
  onOpen: () => void;
}

export function DigPage({ onOpen }: Props) {
  const [isFound, setIsFound] = useState(isReducedMotion);

  useEffect(() => {
    const timer = setTimeout(() => setIsFound(true), GIFT_READY_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <main className={styles.page}>
      <Scene mode="dig" />
      <div aria-live="polite">
        <ScreenTitle
          title="Повесили!"
          lead={isFound ? 'такса откопала тебе подарок' : 'такса уже копает тебе подарок'}
        />
      </div>
      {isFound && (
        <Button icon="gift" snowy className={styles.open} onClick={onOpen}>
          Открыть подарок
        </Button>
      )}
    </main>
  );
}
