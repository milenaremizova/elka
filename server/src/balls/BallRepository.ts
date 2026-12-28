export interface BallDraft {
  kind: number;
  wish: string;
  author: string;
}

export interface Ball extends BallDraft {
  slot: number;
}

export interface BallRepository {
  /** Шары, которые видит этот человек: все нескрытые и его собственный. */
  listFor(userId: number): Ball[];
  findSlot(userId: number): number | null;
  /** Вешает шар или исправляет уже висящий. null - на ёлке нет места. */
  save(userId: number, draft: BallDraft): number | null;
  /** Все, кто повесил шар: участники розыгрыша. */
  userIds(): number[];
  isFull(): boolean;
}
