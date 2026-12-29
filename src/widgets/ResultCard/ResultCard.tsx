import { useState } from 'react';

import type { RaffleResult } from '@/entities/tree';
import { openLink } from '@/shared/lib/telegram';
import { Button } from '@/shared/ui/Button';
import { Panel } from '@/shared/ui/Panel';
import { TextButton } from '@/shared/ui/TextButton';

import styles from './ResultCard.module.scss';

interface Props {
  result: RaffleResult;
  /** Сначала дать посмотреть, как зажигается ёлка. */
  isDelayed: boolean;
  onRead: () => void;
  onClose: () => void;
}

/** Итог розыгрыша: приз или новогоднее пожелание. */
export function ResultCard({ result, isDelayed, onRead, onClose }: Props) {
  const delayed = isDelayed ? styles.delayed : '';

  return (
    <>
      {/* клик мимо карточки закрывает её; для клавиатуры есть крестик */}
      <div className={`${styles.outside} ${delayed}`} onClick={onClose} />
      <Panel className={`${styles.card} ${delayed}`}>
        <button type="button" className={styles.close} aria-label="Закрыть" onClick={onClose}>
          ×
        </button>
        {result.kind === 'prize' ? (
          <>
            <h2 className={styles.title}>тебе выпал приз!</h2>
            <p className={styles.prize}>{result.title}</p>
            <Secret secret={result.secret} />
            <TextButton onClick={onRead}>читать пожелания</TextButton>
          </>
        ) : (
          <>
            <h2 className={styles.title}>тебе пожелание!</h2>
            <p className={styles.wish}>{result.text}</p>
            <p className={styles.note}>призы разлетелись, а это только для тебя</p>
            <Button icon="letter" onClick={onRead}>
              Читать пожелания
            </Button>
          </>
        )}
      </Panel>
    </>
  );
}

/** Приз бывает кодом, его копируем, или ссылкой, её открываем. */
function Secret({ secret }: { secret: string }) {
  const [copied, setCopied] = useState<boolean | null>(null);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(secret);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  if (secret.startsWith('https://')) {
    return (
      <>
        <Button icon="gift" onClick={() => openLink(secret)}>
          Забрать приз
        </Button>
        <p className={styles.note}>ссылку видишь только ты</p>
      </>
    );
  }

  return (
    <>
      <p className={styles.code}>{secret}</p>
      <Button icon="copy" onClick={() => void handleCopy()}>
        {copied ? 'Скопировано' : 'Скопировать код'}
      </Button>
      <p className={styles.note} role="status">
        {copied === false
          ? 'не получилось скопировать: выдели код пальцем'
          : 'код видишь только ты'}
      </p>
    </>
  );
}
