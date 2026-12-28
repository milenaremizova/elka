/** То, что человек заполняет в форме. */
export interface BallDraft {
  /** Номер игрушки в списке TOYS. */
  kind: number;
  wish: string;
  author: string;
}

export interface Ball extends BallDraft {
  /** Место на ёлке. Оно у каждого шара своё, поэтому заменяет id. */
  slot: number;
}
