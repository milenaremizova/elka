import { Button } from '@/shared/ui/Button';
import { ScreenTitle } from '@/shared/ui/ScreenTitle';
import { Scene } from '@/widgets/Scene';

import styles from './ErrorPage.module.scss';

interface Props {
  message: string;
  onRetry: () => void;
}

export function ErrorPage({ message, onRetry }: Props) {
  return (
    <main className={styles.page}>
      <Scene mode="sky" />
      <ScreenTitle title="Ёлка не открылась" lead={message} />
      <Button className={styles.retry} onClick={onRetry}>
        Попробовать ещё раз
      </Button>
    </main>
  );
}
