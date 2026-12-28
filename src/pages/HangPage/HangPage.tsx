import type { Ball, BallDraft } from '@/entities/ball';
import { HangForm } from '@/features/hangBall';
import { plural } from '@/shared/lib';
import { ScreenTitle } from '@/shared/ui/ScreenTitle';
import { TextButton } from '@/shared/ui/TextButton';
import { Scene } from '@/widgets/Scene';

import styles from './HangPage.module.scss';

interface Props {
  /** Мой шар, если он уже висит: тогда исправляем его. */
  myBall?: Ball;
  prizesCount: number;
  isSaving: boolean;
  error: string | null;
  onSubmit: (draft: BallDraft) => void;
  onBack: () => void;
}

export function HangPage({ myBall, prizesCount, isSaving, error, onSubmit, onBack }: Props) {
  const prizes = `${prizesCount} ${plural(prizesCount, ['приза', 'призов', 'призов'])}`;

  return (
    <main className={styles.page}>
      <Scene mode="sky" />
      <TextButton className={styles.back} onClick={onBack}>
        ← к ёлке
      </TextButton>
      <ScreenTitle title={myBall ? 'Исправь свой шар' : 'Подпиши свой шар'} />
      <HangForm
        initial={myBall}
        submitLabel={myBall ? 'Сохранить' : 'Повесить на ёлку'}
        hint={
          myBall
            ? 'шар останется на своей веточке, и в розыгрыше тоже'
            : `за шар такса подарит тебе новогодние стикеры, а сам он будет участвовать в розыгрыше ${prizes}. пожелание и подпись увидят все, кто откроет ёлку`
        }
        isSaving={isSaving}
        error={error}
        onSubmit={onSubmit}
      />
    </main>
  );
}
