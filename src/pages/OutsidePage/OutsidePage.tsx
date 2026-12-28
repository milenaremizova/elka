import { openLink } from '@/shared/lib/telegram';
import { Button } from '@/shared/ui/Button';
import { ScreenTitle } from '@/shared/ui/ScreenTitle';
import { Scene } from '@/widgets/Scene';

import styles from './OutsidePage.module.scss';

const APP_URL = import.meta.env.VITE_APP_URL ?? 'https://t.me';

/** Ёлку открыли обычной ссылкой в браузере: там мы не знаем, кто пришёл. */
export function OutsidePage() {
  return (
    <main className={styles.page}>
      <Scene mode="tree" />
      <ScreenTitle
        title="Ёлка живёт в Telegram"
        lead="открой её через бота, чтобы повесить свой шар"
      />
      <Button icon="plane" snowy className={styles.open} onClick={() => openLink(APP_URL)}>
        Открыть в Telegram
      </Button>
    </main>
  );
}
