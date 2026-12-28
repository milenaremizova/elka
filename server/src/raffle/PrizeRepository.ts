export interface Prize {
  title: string;
  /** Код или ссылка. Наружу отдаём только победителю. */
  secret: string;
}

export interface PrizeRepository {
  /** Записывает призы из файла. Уже вручённые остаются у победителей. */
  load(prizes: Prize[]): void;
  count(): number;
  isDrawn(): boolean;
  /** Раздаёт призы по порядку и отмечает, что розыгрыш прошёл. */
  award(winnerIds: number[]): void;
  findFor(userId: number): Prize | null;
}
