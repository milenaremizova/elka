import type { BallDraft } from '@/entities/ball';
import type { Tree } from '@/entities/tree';

export interface TreeRepository {
  load(): Promise<Tree>;
  /** Вешает мой шар или исправляет уже висящий. Возвращает обновлённую ёлку. */
  saveBall(draft: BallDraft): Promise<Tree>;
}
