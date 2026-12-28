import type { Ball } from '@/entities/ball/@x/tree';

/** Итог розыгрыша для этого человека: приз или пожелание. */
export type RaffleResult =
  { kind: 'prize'; title: string; secret: string } | { kind: 'wish'; text: string };

export interface Tree {
  /** Часы сервера в момент ответа. */
  now: number;
  /** Когда ёлка зажигается. */
  lightAt: number;
  prizesCount: number;
  isFull: boolean;
  balls: Ball[];
  /** Место моего шара. null - шара ещё нет. */
  mySlot: number | null;
  /** Пожелание из подарка. */
  gift: string | null;
  /** Стикеры, которые получает каждый участник. null - шара ещё нет или набор не готов. */
  stickersUrl: string | null;
  /** null, пока розыгрыш не прошёл. */
  result: RaffleResult | null;
}
