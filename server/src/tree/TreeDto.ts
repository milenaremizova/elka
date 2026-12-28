import type { Ball } from '../balls/BallRepository.ts';

export type ResultDto =
  { kind: 'prize'; title: string; secret: string } | { kind: 'wish'; text: string };

export interface TreeDto {
  /** Часы сервера: по ним клиент ведёт таймер, часам на телефоне не верим. */
  now: number;
  lightAt: number;
  prizesCount: number;
  isFull: boolean;
  balls: Ball[];
  mySlot: number | null;
  /** Пожелание из подарка. null, пока человек не повесил шар. */
  gift: string | null;
  /** Стикеры в подарок. null, пока человек не повесил шар. */
  stickersUrl: string | null;
  /** Итог розыгрыша. null, пока он не прошёл. */
  result: ResultDto | null;
}
