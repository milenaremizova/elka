import { formatLightDate } from '@/entities/tree';
import { plural } from '@/shared/lib';
import { openLink } from '@/shared/lib/telegram';
import { Button } from '@/shared/ui/Button';
import { Panel } from '@/shared/ui/Panel';
import { ScreenTitle } from '@/shared/ui/ScreenTitle';
import { Scene } from '@/widgets/Scene';

import love from './assets/pusha-love.webp';
import snowman from './assets/pusha-snowman.webp';
import sparkler from './assets/pusha-sparkler.webp';
import styles from './GiftPage.module.scss';
import taksa from './taksa.png';

interface Props {
  /** Пожелание из подарка. */
  gift: string;
  /** null - набор стикеров ещё не готов. */
  stickersUrl: string | null;
  lightAt: number;
  prizesCount: number;
  isLit: boolean;
  onClose: () => void;
}

export function GiftPage({ gift, stickersUrl, lightAt, prizesCount, isLit, onClose }: Props) {
  const balls = `${prizesCount} ${plural(prizesCount, ['шар', 'шара', 'шаров'])}`;

  return (
    <main className={styles.page}>
      <Scene mode="sky" />
      <ScreenTitle title="Твой подарок" />
      <Panel className={styles.gift}>
        {stickersUrl ? <Stickers /> : <Taksa />}
        <p className={styles.wish}>{gift}</p>
        <p className={styles.sign}>code coded ★ с наступающим!</p>
      </Panel>
      {!isLit && (
        <p className={styles.raffle}>
          <b className={styles.accent}>твой шар участвует в розыгрыше!</b>
          <br />
          {formatLightDate(lightAt)} по Москве такса случайно выберет {balls} и подарит им призы
        </p>
      )}
      <div className={styles.actions}>
        {stickersUrl && (
          <Button icon="gift" snowy onClick={() => openLink(stickersUrl)}>
            Забрать стикеры
          </Button>
        )}
        <Button
          variant={stickersUrl ? 'secondary' : 'primary'}
          icon="mitten"
          snowy={!stickersUrl}
          onClick={onClose}
        >
          Спрятать в варежку
        </Button>
      </div>
    </main>
  );
}

/** Главный подарок: набор стикеров получает каждый, кто повесил шар. */
function Stickers() {
  return (
    <>
      <div className={styles.stickers}>
        <img className={styles.side} src={love} alt="" />
        <img className={styles.main} src={sparkler} alt="Такса Пуша с бенгальским огнём" />
        <img className={styles.side} src={snowman} alt="" />
      </div>
      <h2 className={styles.title}>стикеры с новогодней Пушей</h2>
    </>
  );
}

/** Пока набора нет, в подарке только пожелание и довольная такса. */
function Taksa() {
  return (
    <img
      className={styles.taksa}
      src={taksa}
      width={232}
      height={136}
      alt="Довольная такса в красном шарфе"
    />
  );
}
