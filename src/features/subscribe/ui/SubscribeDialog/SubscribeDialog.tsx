import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';

import styles from './SubscribeDialog.module.scss';

interface Props {
  isChecking: boolean;
  /** Уже нажимали «Проверить», но подписки всё ещё нет. */
  isStillMissing: boolean;
  onOpenChannel: () => void;
  onCheck: () => void;
  onClose: () => void;
}

export function SubscribeDialog({
  isChecking,
  isStillMissing,
  onOpenChannel,
  onCheck,
  onClose,
}: Props) {
  return (
    <Dialog label="Подписка на канал" onClose={onClose}>
      <div className={styles.content}>
        <h2 className={styles.title}>Остался один шаг</h2>
        <p>
          ёлка живёт в канале <b>code coded</b>. подпишись на него, и шар сразу повиснет, а такса
          запишет тебя в розыгрыш
        </p>
        <p className={styles.note} role="status">
          {isStillMissing
            ? 'пока не вижу подписки. подпишись и нажми ещё раз'
            : 'пожелание никуда не денется, оно уже ждёт на веточке'}
        </p>
        <Button icon="plane" onClick={onOpenChannel}>
          Открыть канал
        </Button>
        <Button variant="secondary" disabled={isChecking} onClick={onCheck}>
          {isChecking ? 'Проверяем…' : 'Готово, проверить'}
        </Button>
      </div>
    </Dialog>
  );
}
