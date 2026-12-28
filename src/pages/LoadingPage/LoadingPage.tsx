import { Spinner } from '@/shared/ui/Spinner';

import styles from './LoadingPage.module.scss';

export function LoadingPage() {
  return (
    <main className={styles.page}>
      <Spinner label="Ёлка загружается" />
    </main>
  );
}
