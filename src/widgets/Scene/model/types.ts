/** tree - ёлка ждёт, lit - зажжённая, dig - такса копает, sky - просто ночь. */
export type SceneMode = 'tree' | 'lit' | 'dig' | 'sky';

/** Шар на сцене: место и состояние качания. */
export interface SceneBall {
  slot: number;
  kind: number;
  x: number;
  y: number;
  /** Кадр, в котором шар толкнули. */
  pushedAt: number;
  /** Куда толкнули: -1 влево, 1 вправо. */
  direction: number;
}
