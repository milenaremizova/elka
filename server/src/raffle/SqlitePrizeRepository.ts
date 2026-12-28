import type { DatabaseSync } from 'node:sqlite';

import type { Prize, PrizeRepository } from './PrizeRepository.ts';

export class SqlitePrizeRepository implements PrizeRepository {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  load(prizes: Prize[]): void {
    const save = this.db.prepare(
      `INSERT INTO prizes (id, title, secret) VALUES (?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET title = excluded.title, secret = excluded.secret`,
    );
    prizes.forEach((prize, index) => save.run(index + 1, prize.title, prize.secret));

    this.db.prepare('DELETE FROM prizes WHERE id > ? AND winner_id IS NULL').run(prizes.length);
  }

  count(): number {
    return Number(this.db.prepare('SELECT COUNT(*) AS total FROM prizes').get()?.total);
  }

  isDrawn(): boolean {
    return this.db.prepare('SELECT id FROM draw').get() !== undefined;
  }

  award(winnerIds: number[]): void {
    // транзакция: либо записались все победители и отметка о розыгрыше, либо ничего
    this.db.exec('BEGIN IMMEDIATE');
    try {
      this.db.prepare('INSERT INTO draw (id, done_at) VALUES (1, ?)').run(new Date().toISOString());

      const give = this.db.prepare('UPDATE prizes SET winner_id = ? WHERE id = ?');
      winnerIds.forEach((userId, index) => give.run(userId, index + 1));
      this.db.exec('COMMIT');
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }

  findFor(userId: number): Prize | null {
    const row = this.db.prepare('SELECT title, secret FROM prizes WHERE winner_id = ?').get(userId);
    return row ? { title: String(row.title), secret: String(row.secret) } : null;
  }
}
